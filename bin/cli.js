#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { DEFAULT_APP_PATH, DEFAULT_RUNTIME_DIR } = require('../src/constants');
const {
  install,
  uninstall,
  buildPatchedAsar,
  syncRuntimeFiles,
  setLanguage,
  updateUiSettings,
  listAvailableLocales,
  listAvailableThemes,
  getStatus,
} = require('../src/injector');
const {
  launchWithRuntimeInjection,
  createMacLauncherApp,
} = require('../src/launcher');
const { extractUiStrings } = require('../src/extractor');
const { writeShowcaseFile } = require('../src/ui/showcase');

const VALUE_FLAGS = new Set([
  'app',
  'lang',
  'theme',
  'font-scale',
  'runtime-dir',
  'locale-file',
  'out',
]);

function parseArgs(argv) {
  const args = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const cur = argv[i];
    if (cur.startsWith('--')) {
      const eq = cur.indexOf('=');
      if (eq !== -1) {
        flags[cur.slice(2, eq)] = cur.slice(eq + 1);
      } else {
        const key = cur.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith('--') && VALUE_FLAGS.has(key)) {
          flags[key] = next;
          i++;
        } else {
          flags[key] = true;
        }
      }
    } else {
      args.push(cur);
    }
  }
  return { command: args[0] || 'help', positionals: args.slice(1), flags };
}

function buildUiPatchFromFlags(flags) {
  const patch = {};
  if (flags.theme) patch.theme = flags.theme;
  if (flags['font-scale'] !== undefined) patch.fontScale = Number(flags['font-scale']);
  if (flags.fx !== undefined) patch.fxEnabled = Boolean(flags.fx);
  if (flags['no-fx']) patch.fxEnabled = false;
  if (flags.zen !== undefined) patch.zenMode = Boolean(flags.zen);
  if (flags['no-zen']) patch.zenMode = false;
  if (flags['no-launchpad']) patch.homeLaunchpad = false;
  return Object.keys(patch).length > 0 ? patch : undefined;
}

function printHelp() {
  console.log(`antigravity-language (Theme Universe v4.0 & i18n) — Independent Bespoke Themes, Live Motion FX & Localization

Usage:
  node bin/cli.js <command> [options]

Commands:
  launch                 Launch Antigravity with zero-modification Theme Universe v4.0 & i18n injection
  create-launcher        Create ~/Applications/Antigravity (i18n).app for one-click launch
  status                 Inspect Antigravity installation, active bespoke theme & i18n status
  list-themes            List all 7 bespoke independent theme universes (+ native-original)
  set-theme <theme-id>   Switch active bespoke theme universe
  build-preview          Generate standalone interactive HTML showcase with live particle FX
  set-lang <locale>      Set active locale (zh-CN, zh-TW, ja, en)
  list-langs             List available language packs
  sync                   Sync ~/.antigravity-i18n runtime scripts, themes, and locales
  extract                Extract candidate UI strings from Antigravity and check locale coverage
  install                [Optional static patch] Inject bootloader into app.asar
  build-asar             [Optional static patch] Build patched app.asar externally
  uninstall              [Optional static patch] Restore original app.asar from backup

Bespoke Themes (--theme):
  obsidian-gold          黑金奢华 · Top champagne gold ribbon dock, serif display & drifting gold dust
  prism-crystal          幻彩水晶 · Floating bottom crystal dock, rainbow aurora & drifting facets
  imperial-crimson       大红大金 · Left vermilion lacquer pillar, double gold frames & rising sparks
  matrix-hacker          矩阵黑客 · Zero-radius CRT cyberdeck, live Matrix rain & bottom tmux bar
  cyberpunk-neon         赛博霓虹 · Chamfered polygon cyber-rail, magenta/cyan plasma & synthwave grid
  velvet-nebula          深空星海 · Zero-gravity floating islands, bottom orbital dock & starfield
  sakura-glass           樱落浮世 · Left moonlit blossom rail, drifting sakura petals & zen ribbon
  native-original        原版纯净 · Stock Antigravity UI with i18n only

Options:
  --app <path>             Path to Antigravity.app (default: ${DEFAULT_APP_PATH})
  --runtime-dir <path>     Runtime directory (default: ${DEFAULT_RUNTIME_DIR})
  --lang <locale>          Target locale (zh-CN, zh-TW, ja, en)
  --theme <theme-id>       Target bespoke theme universe
  --no-fx                  Disable live ambient particle FX
  --font-scale <0.9..1.15> Interface font scale factor
  --zen / --no-zen         Enable or disable Zen Focus Mode
  --restart                Quit a running Antigravity instance before relaunching (for launch)
  --wait                   Keep CLI attached until Antigravity exits (for launch)
  --out <path>             Output path (for extract / build-asar / create-launcher / build-preview)
  --json                   Output machine-readable JSON
`);
}

async function main() {
  const { command, positionals, flags } = parseArgs(process.argv.slice(2));
  const appPath = flags.app || DEFAULT_APP_PATH;
  const runtimeDir = flags['runtime-dir'] || DEFAULT_RUNTIME_DIR;
  const uiPatch = buildUiPatchFromFlags(flags);

  if (command === 'help' || flags.help) {
    printHelp();
    return;
  }

  if (command === 'launch') {
    const res = await launchWithRuntimeInjection({
      appPath,
      runtimeDir,
      locale: flags.lang,
      uiPatch,
      restart: Boolean(flags.restart),
      wait: Boolean(flags.wait),
    });
    if (flags.json) {
      console.log(JSON.stringify({
        pid: res.pid,
        executablePath: res.executablePath,
        wsUrl: res.wsUrl,
        mainHookPath: res.mainHookPath,
        locale: res.locale,
        theme: res.theme,
        runtimeDir: res.runtimeDir,
      }, null, 2));
    } else {
      console.log(`Launched Antigravity (PID ${res.pid}) with Theme Universe v4.0 & i18n injected`);
      console.log(`Locale:   ${res.locale}`);
      console.log(`Theme:    ${res.theme}`);
      console.log(`Runtime:  ${res.runtimeDir}`);
      console.log('Tip: Press Cmd+Opt+U inside Antigravity to switch between all 7 bespoke theme universes.');
    }
    if (res.child) {
      await new Promise((resolve) => res.child.on('exit', resolve));
    }
    return;
  }

  if (command === 'create-launcher') {
    syncRuntimeFiles({ runtimeDir, locale: flags.lang, uiPatch, overwriteLocales: true });
    const res = createMacLauncherApp({
      appPath,
      runtimeDir,
      launcherAppPath: flags.out,
    });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    console.log(`Created macOS launcher app: ${res.launcherAppPath}`);
    console.log('You can open it from Finder / Spotlight / Dock without modifying /Applications/Antigravity.app.');
    return;
  }

  if (command === 'status') {
    const res = getStatus({ appPath, runtimeDir });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    const ui = (res.config && res.config.ui) || {};
    console.log(`Antigravity App:   ${res.appPath} (${res.appExists ? `v${res.appVersion || 'unknown'}` : 'NOT FOUND'})`);
    console.log(`ASAR Path:         ${res.asarPath}`);
    console.log(`Static Patch:      ${res.patched ? 'YES' : 'NO (Zero-modification mode)'}`);
    console.log(`Runtime Dir:       ${res.runtimeDir} (${res.runtimeInstalled ? 'synced' : 'not synced'})`);
    console.log(`Active Locale:     ${res.config ? res.config.locale : '(not configured)'}`);
    console.log(`Active Universe:   ${ui.theme || 'obsidian-gold'} (Ambient FX: ${ui.fxEnabled !== false ? 'ON' : 'OFF'})`);
    console.log(`Available Locales: ${res.locales.map((l) => l.code).join(', ')}`);
    return;
  }

  if (command === 'list-themes') {
    const themes = listAvailableThemes();
    if (flags.json) {
      console.log(JSON.stringify(themes, null, 2));
      return;
    }
    for (const t of themes) {
      console.log(`- ${t.id.padEnd(18)} ${t.nameZh} (${t.name}) [${t.fxTag}]`);
    }
    return;
  }

  if (command === 'set-theme') {
    const themeId = positionals[0] || flags.theme;
    const mergedPatch = { ...(uiPatch || {}), ...(themeId ? { theme: themeId } : {}) };
    if (Object.keys(mergedPatch).length === 0) {
      console.error('Error: specify a <theme-id> (e.g. `set-theme imperial-crimson`)');
      process.exit(1);
    }
    const res = updateUiSettings(mergedPatch, { runtimeDir });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    console.log(`Updated Theme Universe in ${res.configPath}:`);
    console.log(`  Theme: ${res.config.ui.theme} | Ambient FX: ${res.config.ui.fxEnabled !== false ? 'ON' : 'OFF'}`);
    return;
  }

  if (command === 'build-preview') {
    const out = flags.out ? path.resolve(flags.out) : undefined;
    const res = writeShowcaseFile(out);
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    console.log(`Generated interactive Theme Universe v4.0 showcase (${Math.round(res.bytes / 1024)} KB): ${res.outPath}`);
    return;
  }

  if (command === 'install') {
    const res = install({
      appPath,
      runtimeDir,
      locale: flags.lang,
      dryRun: Boolean(flags['dry-run']),
    });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    if (res.dryRun) {
      console.log('[dry-run] Would patch:', res.asarPath);
      return;
    }
    console.log(`Successfully injected Theme Universe v4.0 & i18n into ${res.asarPath}`);
    return;
  }

  if (command === 'build-asar') {
    const res = buildPatchedAsar({
      appPath,
      runtimeDir,
      locale: flags.lang,
      outAsarPath: flags.out,
    });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    console.log(`Built patched app.asar: ${res.outAsarPath}`);
    return;
  }

  if (command === 'uninstall') {
    const res = uninstall({
      appPath,
      runtimeDir,
      purge: Boolean(flags.purge),
    });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    console.log(`Uninstalled (${res.method}) on ${res.asarPath}`);
    return;
  }

  if (command === 'sync') {
    const res = syncRuntimeFiles({
      runtimeDir,
      locale: flags.lang,
      uiPatch,
      overwriteLocales: true,
    });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    console.log(`Synced Theme Universe v4.0 & locales (${res.copiedLocales.join(', ')}) to ${res.runtimeDir}`);
    console.log(`Active Theme: ${res.config.ui.theme} | Ambient FX: ${res.config.ui.fxEnabled !== false ? 'ON' : 'OFF'} | Locale: ${res.config.locale}`);
    return;
  }

  if (command === 'set-lang') {
    const locale = positionals[0] || flags.lang;
    if (!locale) {
      console.error('Error: missing <locale>, e.g. `set-lang zh-CN`');
      process.exit(1);
    }
    const res = setLanguage(locale, { runtimeDir });
    if (flags.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    console.log(`Updated locale to "${res.config.locale}" in ${res.configPath}`);
    return;
  }

  if (command === 'list-langs') {
    const locales = listAvailableLocales({ runtimeDir });
    if (flags.json) {
      console.log(JSON.stringify(locales, null, 2));
      return;
    }
    for (const l of locales) {
      const countInfo = l.code === 'en' ? 'built-in original' : `${l.keysCount} strings, ${l.patternsCount} patterns`;
      console.log(`- ${l.code.padEnd(8)} ${l.nativeName} (${l.name}) [${countInfo}]`);
    }
    return;
  }

  if (command === 'extract') {
    const localeFile = flags['locale-file'] || path.join(__dirname, '..', 'locales', `${flags.lang || 'zh-CN'}.json`);
    const res = extractUiStrings({ appPath, localeFile });
    if (flags.out) {
      const outObj = {};
      for (const s of res.candidates) outObj[s] = '';
      fs.writeFileSync(flags.out, JSON.stringify(outObj, null, 2) + '\n', 'utf8');
    }
    if (flags.json) {
      console.log(JSON.stringify({
        totalCandidates: res.totalCandidates,
        translatedCount: res.translatedCount,
        untranslatedCount: res.untranslated.length,
        sampleUntranslated: res.untranslated.slice(0, 50),
      }, null, 2));
      return;
    }
    console.log(`Extracted ${res.totalCandidates} candidate UI strings from ${appPath}`);
    console.log(`Translated in ${path.basename(localeFile)}: ${res.translatedCount} / ${res.totalCandidates}`);
    return;
  }

  console.error(`Unknown command: ${command}`);
  printHelp();
  process.exit(1);
}

main().catch((err) => {
  console.error(`Error: ${err.message}`);
  if (err && (err.code === 'EPERM' || String(err.message).includes('EPERM')) && process.platform === 'darwin') {
    console.error('');
    console.error('macOS TCC "App Management" (App 管理) blocked modifying /Applications/Antigravity.app.');
    console.error('Recommended: use zero-modification runtime injection instead:');
    console.error('  node bin/cli.js launch --lang zh-CN --theme obsidian-gold --restart');
  }
  process.exit(1);
});
