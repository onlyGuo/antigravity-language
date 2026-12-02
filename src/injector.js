'use strict';

const fs = require('fs');
const path = require('path');
const {
  DEFAULT_APP_PATH,
  DEFAULT_RUNTIME_DIR,
  BACKUP_SUFFIX,
  MAIN_HOOK_START,
  MAIN_HOOK_END,
  PRELOAD_HOOK_START,
  PRELOAD_HOOK_END,
  DEFAULT_CONFIG,
} = require('./constants');
const { readFileFromAsar, rewriteAsarWithPatches, readAsarHeader, findAsarEntry } = require('./asar');
const { buildPreloadSnippet } = require('./runtime/preload-snippet');
const { THEMES, DEFAULT_UI_CONFIG, normalizeUiConfig } = require('./ui/themes');

const PACKAGE_ROOT = path.resolve(__dirname, '..');

function resolveAppPaths(appPath = DEFAULT_APP_PATH) {
  const resolved = path.resolve(appPath);
  let resourcesDir;
  if (resolved.endsWith('.app')) {
    resourcesDir = path.join(resolved, 'Contents', 'Resources');
  } else if (fs.existsSync(path.join(resolved, 'Contents', 'Resources'))) {
    resourcesDir = path.join(resolved, 'Contents', 'Resources');
  } else {
    resourcesDir = resolved;
  }
  const asarPath = path.join(resourcesDir, 'app.asar');
  const backupPath = `${asarPath}${BACKUP_SUFFIX}`;
  const infoPlistPath = path.join(path.dirname(resourcesDir), 'Info.plist');
  return { appPath: resolved, resourcesDir, asarPath, backupPath, infoPlistPath };
}

function stripInjectedBlock(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker);
  if (start === -1 || end === -1 || end < start) {
    return source;
  }
  const before = source.slice(0, start);
  const after = source.slice(end + endMarker.length);
  return (before + after).replace(/^\n+/, '').replace(/\n+$/, '\n');
}

function isAsarPatched(asarPath) {
  if (!fs.existsSync(asarPath)) return false;
  try {
    const { header } = readAsarHeader(asarPath);
    if (!findAsarEntry(header, 'dist/main.js') || !findAsarEntry(header, 'dist/preload.js')) {
      return false;
    }
    const mainJs = readFileFromAsar(asarPath, 'dist/main.js').toString('utf8');
    const preloadJs = readFileFromAsar(asarPath, 'dist/preload.js').toString('utf8');
    return mainJs.includes(MAIN_HOOK_START) && preloadJs.includes(PRELOAD_HOOK_START);
  } catch {
    return false;
  }
}

function buildMainBootloader(runtimeDir) {
  const hookPath = JSON.stringify(path.join(runtimeDir, 'main-hook.js'));
  return [
    MAIN_HOOK_START,
    `try { require(${hookPath}); } catch (err) { console.error('[agy-i18n] Failed to load main hook:', err); }`,
    MAIN_HOOK_END,
    '',
  ].join('\n');
}

/**
 * Syncs runtime hook scripts, translator, config (if missing), and locale JSON packs
 * into `runtimeDir` (~/.antigravity-i18n).
 */
function syncRuntimeFiles({ runtimeDir = DEFAULT_RUNTIME_DIR, locale, uiPatch, overwriteLocales = true } = {}) {
  const localesDest = path.join(runtimeDir, 'locales');
  const uiDest = path.join(runtimeDir, 'ui');
  fs.mkdirSync(localesDest, { recursive: true });
  fs.mkdirSync(uiDest, { recursive: true });

  fs.copyFileSync(
    path.join(PACKAGE_ROOT, 'src', 'translator.js'),
    path.join(runtimeDir, 'translator.js'),
  );
  fs.copyFileSync(
    path.join(PACKAGE_ROOT, 'src', 'ui', 'themes.js'),
    path.join(uiDest, 'themes.js'),
  );
  fs.copyFileSync(
    path.join(PACKAGE_ROOT, 'src', 'ui', 'styles.js'),
    path.join(uiDest, 'styles.js'),
  );
  fs.copyFileSync(
    path.join(PACKAGE_ROOT, 'src', 'runtime', 'main-hook.js'),
    path.join(runtimeDir, 'main-hook.js'),
  );
  fs.copyFileSync(
    path.join(PACKAGE_ROOT, 'src', 'runtime', 'preload-hook.js'),
    path.join(runtimeDir, 'preload-hook.js'),
  );

  // Sync bespoke theme wallpaper images into runtimeDir/wallpapers
  const srcWallpapersDir = path.join(PACKAGE_ROOT, 'assets', 'wallpapers');
  const dstWallpapersDir = path.join(runtimeDir, 'wallpapers');
  if (fs.existsSync(srcWallpapersDir)) {
    fs.mkdirSync(dstWallpapersDir, { recursive: true });
    for (const file of fs.readdirSync(srcWallpapersDir)) {
      if (/\.(jpg|jpeg|png|webp)$/i.test(file)) {
        fs.copyFileSync(path.join(srcWallpapersDir, file), path.join(dstWallpapersDir, file));
      }
    }
  }

  const srcLocalesDir = path.join(PACKAGE_ROOT, 'locales');
  const copiedLocales = [];
  if (fs.existsSync(srcLocalesDir)) {
    for (const file of fs.readdirSync(srcLocalesDir)) {
      if (!file.endsWith('.json')) continue;
      const srcFile = path.join(srcLocalesDir, file);
      const dstFile = path.join(localesDest, file);
      if (overwriteLocales || !fs.existsSync(dstFile)) {
        fs.copyFileSync(srcFile, dstFile);
        copiedLocales.push(file.slice(0, -5));
      }
    }
  }

  const configPath = path.join(runtimeDir, 'config.json');
  let config = { ...DEFAULT_CONFIG, ui: { ...DEFAULT_UI_CONFIG } };
  if (fs.existsSync(configPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      config = {
        ...DEFAULT_CONFIG,
        ...parsed,
        ui: normalizeUiConfig({ ...DEFAULT_UI_CONFIG, ...(parsed && parsed.ui ? parsed.ui : {}) }),
      };
    } catch {
      config = { ...DEFAULT_CONFIG, ui: { ...DEFAULT_UI_CONFIG } };
    }
  }
  if (locale) {
    config.locale = locale;
    config.autoDetect = false;
  }
  if (uiPatch && typeof uiPatch === 'object') {
    config.ui = normalizeUiConfig({ ...config.ui, ...uiPatch });
  } else {
    config.ui = normalizeUiConfig(config.ui);
  }
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n', 'utf8');

  return { runtimeDir, configPath, localesDest, copiedLocales, config };
}

/**
 * Builds a patched `app.asar` outside the `.app` bundle (read-only on source app.asar),
 * useful when macOS App Management TCC blocks terminal writes inside `/Applications/*.app`.
 */
function buildPatchedAsar({
  appPath = DEFAULT_APP_PATH,
  runtimeDir = DEFAULT_RUNTIME_DIR,
  locale,
  outAsarPath,
} = {}) {
  const paths = resolveAppPaths(appPath);
  if (!fs.existsSync(paths.asarPath)) {
    throw new Error(`Could not find app.asar at ${paths.asarPath}`);
  }

  const outFile = path.resolve(
    outAsarPath || path.join(runtimeDir, 'build', 'app.asar'),
  );
  const backupOut = path.join(path.dirname(outFile), 'app.asar.original.bak');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  const runtimeResult = syncRuntimeFiles({ runtimeDir, locale, overwriteLocales: true });

  const rawMain = readFileFromAsar(paths.asarPath, 'dist/main.js').toString('utf8');
  const rawPreload = readFileFromAsar(paths.asarPath, 'dist/preload.js').toString('utf8');
  const cleanMain = stripInjectedBlock(rawMain, MAIN_HOOK_START, MAIN_HOOK_END);
  const cleanPreload = stripInjectedBlock(rawPreload, PRELOAD_HOOK_START, PRELOAD_HOOK_END);

  if (!isAsarPatched(paths.asarPath) && !fs.existsSync(backupOut)) {
    fs.copyFileSync(paths.asarPath, backupOut);
  }

  const nextMain = `${buildMainBootloader(runtimeDir)}${cleanMain}`;
  const nextPreload = `${cleanPreload.trimEnd()}\n${buildPreloadSnippet()}`;

  rewriteAsarWithPatches(paths.asarPath, outFile, new Map([
    ['dist/main.js', nextMain],
    ['dist/preload.js', nextPreload],
  ]));

  return {
    sourceAsar: paths.asarPath,
    outAsarPath: outFile,
    backupOriginalPath: backupOut,
    ...runtimeResult,
  };
}

/**
 * Installs i18n injection into Antigravity's `app.asar` and syncs `~/.antigravity-i18n`.
 */
function install({ appPath = DEFAULT_APP_PATH, runtimeDir = DEFAULT_RUNTIME_DIR, locale, dryRun = false } = {}) {
  const paths = resolveAppPaths(appPath);
  if (!fs.existsSync(paths.asarPath)) {
    throw new Error(`Could not find app.asar at ${paths.asarPath}`);
  }

  const alreadyPatched = isAsarPatched(paths.asarPath);
  const rawMain = readFileFromAsar(paths.asarPath, 'dist/main.js').toString('utf8');
  const rawPreload = readFileFromAsar(paths.asarPath, 'dist/preload.js').toString('utf8');

  const cleanMain = stripInjectedBlock(rawMain, MAIN_HOOK_START, MAIN_HOOK_END);
  const cleanPreload = stripInjectedBlock(rawPreload, PRELOAD_HOOK_START, PRELOAD_HOOK_END);

  const nextMain = `${buildMainBootloader(runtimeDir)}${cleanMain}`;
  const nextPreload = `${cleanPreload.trimEnd()}\n${buildPreloadSnippet()}`;

  if (dryRun) {
    return {
      dryRun: true,
      asarPath: paths.asarPath,
      backupPath: paths.backupPath,
      alreadyPatched,
      runtimeDir,
      locale: locale || DEFAULT_CONFIG.locale,
    };
  }

  const runtimeResult = syncRuntimeFiles({ runtimeDir, locale, overwriteLocales: true });

  // Also save a backup copy inside runtimeDir before touching the .app bundle.
  const externalBackupDir = path.join(runtimeDir, 'backups');
  const externalBackupPath = path.join(externalBackupDir, 'app.asar.original.bak');
  if (!alreadyPatched && !fs.existsSync(externalBackupPath)) {
    fs.mkdirSync(externalBackupDir, { recursive: true });
    fs.copyFileSync(paths.asarPath, externalBackupPath);
  }

  // Save pristine backup inside Resources once before patching.
  if (!alreadyPatched && !fs.existsSync(paths.backupPath)) {
    fs.copyFileSync(paths.asarPath, paths.backupPath);
  }

  const sourceAsar = fs.existsSync(paths.backupPath) ? paths.backupPath : paths.asarPath;
  rewriteAsarWithPatches(sourceAsar, paths.asarPath, new Map([
    ['dist/main.js', nextMain],
    ['dist/preload.js', nextPreload],
  ]));

  return {
    dryRun: false,
    asarPath: paths.asarPath,
    backupPath: paths.backupPath,
    externalBackupPath,
    backupCreated: fs.existsSync(paths.backupPath),
    alreadyPatched,
    ...runtimeResult,
  };
}

/**
 * Restores original `app.asar` from backup (or strips injected markers if backup is absent).
 */
function uninstall({ appPath = DEFAULT_APP_PATH, runtimeDir = DEFAULT_RUNTIME_DIR, purge = false } = {}) {
  const paths = resolveAppPaths(appPath);
  if (!fs.existsSync(paths.asarPath)) {
    throw new Error(`Could not find app.asar at ${paths.asarPath}`);
  }

  let method = 'none';
  if (fs.existsSync(paths.backupPath)) {
    fs.copyFileSync(paths.backupPath, paths.asarPath);
    fs.unlinkSync(paths.backupPath);
    method = 'restored-backup';
  } else if (isAsarPatched(paths.asarPath)) {
    const mainJs = stripInjectedBlock(
      readFileFromAsar(paths.asarPath, 'dist/main.js').toString('utf8'),
      MAIN_HOOK_START,
      MAIN_HOOK_END,
    );
    const preloadJs = stripInjectedBlock(
      readFileFromAsar(paths.asarPath, 'dist/preload.js').toString('utf8'),
      PRELOAD_HOOK_START,
      PRELOAD_HOOK_END,
    );
    rewriteAsarWithPatches(paths.asarPath, paths.asarPath, new Map([
      ['dist/main.js', mainJs],
      ['dist/preload.js', preloadJs],
    ]));
    method = 'stripped-hooks';
  }

  let purged = false;
  if (purge && fs.existsSync(runtimeDir)) {
    fs.rmSync(runtimeDir, { recursive: true, force: true });
    purged = true;
  }

  return {
    asarPath: paths.asarPath,
    method,
    purged,
    runtimeDir,
  };
}

function setLanguage(locale, { runtimeDir = DEFAULT_RUNTIME_DIR } = {}) {
  const configPath = path.join(runtimeDir, 'config.json');
  let config = { ...DEFAULT_CONFIG };
  if (fs.existsSync(configPath)) {
    try {
      config = { ...DEFAULT_CONFIG, ...JSON.parse(fs.readFileSync(configPath, 'utf8')) };
    } catch {}
  }
  config.locale = locale;
  config.autoDetect = false;
  fs.mkdirSync(runtimeDir, { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n', 'utf8');
  return { configPath, config };
}

function listAvailableLocales({ runtimeDir = DEFAULT_RUNTIME_DIR } = {}) {
  const dir = fs.existsSync(path.join(runtimeDir, 'locales'))
    ? path.join(runtimeDir, 'locales')
    : path.join(PACKAGE_ROOT, 'locales');

  const out = [{ code: 'en', name: 'English', nativeName: 'English', source: 'builtin' }];
  if (fs.existsSync(dir)) {
    for (const file of fs.readdirSync(dir).sort()) {
      if (!file.endsWith('.json')) continue;
      const code = file.slice(0, -5);
      try {
        const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
        const meta = data.meta || {};
        out.push({
          code,
          name: meta.name || code,
          nativeName: meta.nativeName || meta.name || code,
          keysCount: Object.keys(data.strings || {}).length,
          patternsCount: Array.isArray(data.patterns) ? data.patterns.length : 0,
          source: dir,
        });
      } catch {
        out.push({ code, name: code, nativeName: code, keysCount: 0, patternsCount: 0, source: dir });
      }
    }
  }
  return out;
}

function getStatus({ appPath = DEFAULT_APP_PATH, runtimeDir = DEFAULT_RUNTIME_DIR } = {}) {
  const paths = resolveAppPaths(appPath);
  const appExists = fs.existsSync(paths.asarPath);
  const patched = appExists ? isAsarPatched(paths.asarPath) : false;
  const backupExists = fs.existsSync(paths.backupPath);

  let appVersion = null;
  if (appExists) {
    try {
      const pkg = JSON.parse(readFileFromAsar(paths.asarPath, 'package.json').toString('utf8'));
      appVersion = pkg.version || null;
    } catch {}
  }

  const configPath = path.join(runtimeDir, 'config.json');
  let config = null;
  if (fs.existsSync(configPath)) {
    try {
      config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    } catch {}
  }

  return {
    appPath: paths.appPath,
    asarPath: paths.asarPath,
    appExists,
    appVersion,
    patched,
    backupExists,
    runtimeDir,
    runtimeInstalled: fs.existsSync(path.join(runtimeDir, 'main-hook.js')),
    config,
    locales: listAvailableLocales({ runtimeDir }),
  };
}

function updateUiSettings(uiPatch, { runtimeDir = DEFAULT_RUNTIME_DIR } = {}) {
  const configPath = path.join(runtimeDir, 'config.json');
  let config = { ...DEFAULT_CONFIG, ui: { ...DEFAULT_UI_CONFIG } };
  if (fs.existsSync(configPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      config = {
        ...DEFAULT_CONFIG,
        ...parsed,
        ui: normalizeUiConfig({ ...DEFAULT_UI_CONFIG, ...(parsed && parsed.ui ? parsed.ui : {}) }),
      };
    } catch {}
  }
  config.ui = normalizeUiConfig({ ...config.ui, ...(uiPatch || {}) });
  fs.mkdirSync(runtimeDir, { recursive: true });
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n', 'utf8');
  return { configPath, config };
}

function listAvailableThemes() {
  return THEMES.map((t) => ({
    id: t.id,
    name: t.name,
    nameZh: t.nameZh,
    badge: t.badge,
    fxTag: t.fxTag,
    dockStyle: t.dockStyle,
    fxType: t.fxType,
    baseMode: t.baseMode,
    description: t.description,
    descriptionZh: t.descriptionZh,
  }));
}

module.exports = {
  resolveAppPaths,
  stripInjectedBlock,
  isAsarPatched,
  syncRuntimeFiles,
  buildPatchedAsar,
  install,
  uninstall,
  setLanguage,
  updateUiSettings,
  listAvailableLocales,
  listAvailableThemes,
  getStatus,
};
