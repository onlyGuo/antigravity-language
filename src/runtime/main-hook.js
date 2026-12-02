'use strict';

/**
 * Antigravity Internationalization (i18n) & UI Studio Main Process Hook.
 * Loaded dynamically via V8 Inspector (zero-modification mode) or thin ASAR bootloader.
 */

if (!globalThis.__AGY_I18N_MAIN_INSTALLED__) {
  globalThis.__AGY_I18N_MAIN_INSTALLED__ = true;

  const fs = require('fs');
  const path = require('path');
  const os = require('os');
  let electron;
  try {
    electron = require('electron');
  } catch {
    return;
  }
  if (!electron || !electron.app) return;

  const RUNTIME_DIR = path.join(os.homedir(), '.antigravity-i18n');
  const CONFIG_PATH = path.join(RUNTIME_DIR, 'config.json');
  const LOCALES_DIR = path.join(RUNTIME_DIR, 'locales');
  const WALLPAPERS_DIR = path.join(RUNTIME_DIR, 'wallpapers');

  function loadThemeWallpaperDataUri(themeId) {
    if (!themeId || themeId === 'native-original') return null;
    for (const [ext, mime] of [['jpg', 'image/jpeg'], ['webp', 'image/webp'], ['png', 'image/png']]) {
      const p = path.join(WALLPAPERS_DIR, `${themeId}.${ext}`);
      if (fs.existsSync(p)) {
        try {
          const b64 = fs.readFileSync(p).toString('base64');
          return `data:${mime};base64,${b64}`;
        } catch {}
      }
    }
    return null;
  }

  let themesMod;
  let stylesMod;
  try {
    themesMod = require('./ui/themes.js');
    stylesMod = require('./ui/styles.js');
  } catch {
    themesMod = {
      DEFAULT_UI_CONFIG: { enabled: true, theme: 'aurora-obsidian', colorMode: 'auto' },
      THEMES: [],
      ACCENT_PRESETS: [],
      normalizeUiConfig: (x) => ({ ...(x || {}) }),
    };
    stylesMod = {
      buildStudioCss: () => '',
    };
  }

  const DEFAULT_CONFIG = {
    locale: 'zh-CN',
    fallbackLocale: 'en',
    autoDetect: false,
    translateMenus: true,
    translateTray: true,
    translateDialogs: true,
    translateRenderer: true,
    injectSettingsUi: true,
    ui: { ...themesMod.DEFAULT_UI_CONFIG },
  };

  let translator;
  try {
    translator = require('./translator.js');
  } catch {
    translator = {
      compilePatterns(list) {
        if (!Array.isArray(list)) return [];
        return list.map((it) => {
          try {
            return { regex: new RegExp(it.match, it.flags || ''), replace: it.replace };
          } catch {
            return null;
          }
        }).filter(Boolean);
      },
      translateText(input, dict, patterns) {
        if (typeof input !== 'string' || !input) return input;
        if (dict && Object.prototype.hasOwnProperty.call(dict, input) && dict[input]) return dict[input];
        const trimmed = input.trim();
        if (!trimmed) return input;
        const lead = input.slice(0, input.indexOf(trimmed));
        const tail = input.slice(lead.length + trimmed.length);
        if (dict && Object.prototype.hasOwnProperty.call(dict, trimmed) && dict[trimmed]) {
          return `${lead}${dict[trimmed]}${tail}`;
        }
        if (dict && trimmed.endsWith(':') && trimmed.length > 1) {
          const base = trimmed.slice(0, -1).trim();
          if (Object.prototype.hasOwnProperty.call(dict, base) && dict[base]) {
            return `${lead}${dict[base]}:${tail}`;
          }
        }
        if (Array.isArray(patterns)) {
          for (const p of patterns) {
            if (p.regex.test(trimmed)) {
              const out = trimmed.replace(p.regex, p.replace);
              if (out !== trimmed) return `${lead}${out}${tail}`;
            }
          }
        }
        return input;
      },
      resolveEffectiveLocale(cfg, sysLocale, avail) {
        const set = new Set(avail || []);
        const raw = (cfg && cfg.autoDetect ? sysLocale : cfg && cfg.locale) || 'en';
        const norm = String(raw).replace(/_/g, '-');
        if (norm === 'en' || norm.toLowerCase().startsWith('en-')) return 'en';
        if (set.has(norm)) return norm;
        const lower = norm.toLowerCase();
        if (lower.startsWith('zh')) {
          if (lower.includes('hant') || lower.includes('tw') || lower.includes('hk')) {
            if (set.has('zh-TW')) return 'zh-TW';
          }
          if (set.has('zh-CN')) return 'zh-CN';
        }
        const base = lower.split('-')[0];
        for (const c of set) {
          if (c.toLowerCase().split('-')[0] === base) return c;
        }
        return 'en';
      },
    };
  }

  function readConfig() {
    try {
      const raw = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
      return {
        ...DEFAULT_CONFIG,
        ...raw,
        ui: themesMod.normalizeUiConfig({ ...themesMod.DEFAULT_UI_CONFIG, ...(raw && raw.ui ? raw.ui : {}) }),
      };
    } catch {
      return { ...DEFAULT_CONFIG, ui: themesMod.normalizeUiConfig(themesMod.DEFAULT_UI_CONFIG) };
    }
  }

  function writeConfig(nextConfig) {
    try {
      fs.mkdirSync(RUNTIME_DIR, { recursive: true });
      fs.writeFileSync(CONFIG_PATH, JSON.stringify(nextConfig, null, 2) + '\n', 'utf8');
    } catch (err) {
      console.error('[agy-i18n] Failed to persist config:', err);
    }
  }

  function loadAllLocales() {
    const packs = new Map();
    packs.set('en', {
      meta: { code: 'en', name: 'English', nativeName: 'English' },
      strings: {},
      patterns: [],
    });

    if (!fs.existsSync(LOCALES_DIR)) {
      return packs;
    }

    for (const file of fs.readdirSync(LOCALES_DIR)) {
      if (!file.endsWith('.json')) continue;
      const code = file.slice(0, -5);
      try {
        const parsed = JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, file), 'utf8'));
        const meta = parsed.meta || { code, name: code, nativeName: code };
        packs.set(code, {
          meta: { code, name: meta.name || code, nativeName: meta.nativeName || meta.name || code },
          strings: parsed.strings || {},
          patterns: Array.isArray(parsed.patterns) ? parsed.patterns : [],
        });
      } catch (err) {
        console.error(`[agy-i18n] Failed to load locale ${file}:`, err);
      }
    }
    return packs;
  }

  let config = readConfig();
  let localePacks = loadAllLocales();
  let activeLocale = 'en';
  let activeStrings = {};
  let activeRawPatterns = [];
  let activeCompiledPatterns = [];
  let activeMeta = { code: 'en', name: 'English', nativeName: 'English' };

  function refreshState() {
    config = readConfig();
    localePacks = loadAllLocales();
    let systemLocale = 'en';
    try {
      systemLocale = electron.app.getLocale ? electron.app.getLocale() : 'en';
    } catch {
      systemLocale = 'en';
    }
    activeLocale = translator.resolveEffectiveLocale(config, systemLocale, [...localePacks.keys()]);
    const pack = localePacks.get(activeLocale) || localePacks.get('en');
    activeStrings = pack.strings || {};
    activeRawPatterns = pack.patterns || [];
    activeCompiledPatterns = translator.compilePatterns(activeRawPatterns);
    activeMeta = pack.meta;
  }

  refreshState();

  function tr(text) {
    if (activeLocale === 'en' || typeof text !== 'string' || !text) {
      return text;
    }
    return translator.translateText(text, activeStrings, activeCompiledPatterns);
  }

  function isZhLocale() {
    return activeLocale.startsWith('zh');
  }

  function getLocaleList() {
    return [...localePacks.values()].map((p) => ({
      code: p.meta.code,
      name: p.meta.name,
      nativeName: p.meta.nativeName,
    }));
  }

  function getThemeSummaryList() {
    return (themesMod.THEMES || []).map((t) => ({
      id: t.id,
      name: t.name,
      nameZh: t.nameZh,
      badge: t.badge,
      fxTag: t.fxTag,
      fxTagEn: t.fxTagEn,
      description: t.description,
      descriptionZh: t.descriptionZh,
      baseMode: t.baseMode || 'dark',
      dockStyle: t.dockStyle || 'left-blossom',
      fxType: t.fxType || 'none',
      preview: t.preview,
    }));
  }

  function getBundleForRenderer() {
    const ui = themesMod.normalizeUiConfig(config.ui);
    const activeThemeObj = typeof themesMod.getThemeById === 'function'
      ? themesMod.getThemeById(ui.theme)
      : null;
    const builtCss = stylesMod.buildStudioCss(ui);
    return {
      locale: activeLocale,
      config,
      ui,
      activeTheme: activeThemeObj
        ? {
            id: activeThemeObj.id,
            name: activeThemeObj.name,
            nameZh: activeThemeObj.nameZh,
            baseMode: activeThemeObj.baseMode || 'dark',
            dockStyle: activeThemeObj.dockStyle || 'hidden',
            fxType: activeThemeObj.fxType || 'none',
          }
        : { id: ui.theme, baseMode: 'dark', dockStyle: 'hidden', fxType: 'none' },
      themes: getThemeSummaryList(),
      css: builtCss,
      bgImageDataUri: loadThemeWallpaperDataUri(ui.theme),
      locales: getLocaleList(),
      strings: config.translateRenderer === false ? {} : activeStrings,
      patterns: config.translateRenderer === false ? [] : activeRawPatterns,
      meta: activeMeta,
    };
  }

  function sendToHubRenderers(channel, payload) {
    try {
      for (const wc of electron.webContents.getAllWebContents()) {
        if (!wc.isDestroyed()) {
          wc.send(channel, payload);
        }
      }
    } catch {}
  }

  const rawLabelMap = new WeakMap();
  const wrappedClickSet = new WeakSet();
  let isApplyingInternalLabel = false;

  try {
    const desc = Object.getOwnPropertyDescriptor(electron.MenuItem.prototype, 'label');
    if (desc && typeof desc.get === 'function' && typeof desc.set === 'function' && desc.configurable) {
      Object.defineProperty(electron.MenuItem.prototype, 'label', {
        configurable: true,
        enumerable: desc.enumerable,
        get() {
          return desc.get.call(this);
        },
        set(val) {
          if (isApplyingInternalLabel) {
            return desc.set.call(this, val);
          }
          if (typeof val === 'string') {
            rawLabelMap.set(this, val);
          }
          const translated = config.translateMenus !== false ? tr(val) : val;
          return desc.set.call(this, translated);
        },
      });
    }
  } catch {}

  function translateMenuInstance(menu) {
    if (!menu || !Array.isArray(menu.items)) return;
    for (const item of menu.items) {
      if (!item || item.id === 'agy-i18n-language-menu') continue;

      if (!rawLabelMap.has(item) && typeof item.label === 'string') {
        rawLabelMap.set(item, item.label);
      }

      if (typeof item.click === 'function' && !wrappedClickSet.has(item)) {
        const origClick = item.click;
        wrappedClickSet.add(item);
        item.click = function (menuItem, browserWindow, event) {
          const orig = rawLabelMap.get(item);
          if (typeof orig === 'string' && menuItem && typeof menuItem.label === 'string') {
            const proxy = Object.create(menuItem);
            Object.defineProperty(proxy, 'label', {
              get: () => orig,
              enumerable: true,
              configurable: true,
            });
            return origClick.call(this, proxy, browserWindow, event);
          }
          return origClick.call(this, menuItem, browserWindow, event);
        };
      }

      const raw = rawLabelMap.get(item);
      if (typeof raw === 'string' && raw.length > 0) {
        const nextLabel = config.translateMenus !== false ? tr(raw) : raw;
        if (item.label !== nextLabel) {
          isApplyingInternalLabel = true;
          try {
            item.label = nextLabel;
          } finally {
            isApplyingInternalLabel = false;
          }
        }
      }

      if (item.submenu) {
        translateMenuInstance(item.submenu);
      }
    }
  }

  function buildStudioSubmenuTemplate() {
    const zh = isZhLocale();
    const ui = themesMod.normalizeUiConfig(config.ui);
    const locales = getLocaleList();
    const themes = getThemeSummaryList();

    const themeItems = themes.map((t) => ({
      label: zh ? `${t.nameZh} · ${t.badge}` : `${t.name} (${t.id})`,
      type: 'radio',
      checked: ui.theme === t.id,
      click: () => updateUi({ theme: t.id }),
    }));

    const langItems = locales.map((loc) => ({
      label: loc.code === loc.nativeName ? loc.nativeName : `${loc.nativeName} (${loc.code})`,
      type: 'radio',
      checked: loc.code === activeLocale,
      click: () => setLocale(loc.code),
    }));
    langItems.push({ type: 'separator' });
    langItems.push({
      label: zh ? '打开语言包目录...' : 'Open Locales Folder...',
      click: () => {
        fs.mkdirSync(LOCALES_DIR, { recursive: true });
        void electron.shell.openPath(LOCALES_DIR);
      },
    });

    return [
      {
        label: zh ? '✦ 打开主题宇宙画廊...' : '✦ Open Theme Universe Gallery...',
        accelerator: 'CommandOrControl+Alt+U',
        click: () => sendToHubRenderers('agy-i18n:toggle-studio', {}),
      },
      {
        label: zh ? '动态粒子与光效 (Ambient FX)' : 'Live Ambient Motion FX',
        type: 'checkbox',
        checked: ui.fxEnabled !== false,
        click: () => updateUi({ fxEnabled: !(ui.fxEnabled !== false) }),
      },
      {
        label: zh ? '禅意专注模式 (Zen Mode)' : 'Zen Focus Mode',
        type: 'checkbox',
        checked: Boolean(ui.zenMode),
        accelerator: 'CommandOrControl+Alt+Z',
        click: () => updateUi({ zenMode: !ui.zenMode }),
      },
      { type: 'separator' },
      {
        label: zh ? '切换独立主题宇宙 (Themes)' : 'Bespoke Theme Worlds',
        submenu: themeItems,
      },
      {
        label: zh ? '界面语言 (Language)' : 'Display Language',
        submenu: langItems,
      },
      { type: 'separator' },
      {
        label: zh ? '恢复默认黑金主题' : 'Reset Default Theme',
        click: () => updateUi({ ...themesMod.DEFAULT_UI_CONFIG }),
      },
    ];
  }

  let latestBaseMenuItems = null;

  function rebuildAndApplyAppMenu(sourceMenu) {
    if (!sourceMenu || !Array.isArray(sourceMenu.items)) return;
    // Keep non-studio items and re-translate them cleanly, then insert a fresh Studio menu item.
    const baseItems = sourceMenu.items.filter((it) => it && it.id !== 'agy-i18n-language-menu');
    latestBaseMenuItems = baseItems;

    const rebuilt = new electron.Menu();
    for (const item of baseItems) {
      rebuilt.append(item);
    }
    translateMenuInstance(rebuilt);

    const menuTitle = isZhLocale() ? '✦ 外观与语言' : '✦ Studio';
    const studioItem = new electron.MenuItem({
      id: 'agy-i18n-language-menu',
      label: menuTitle,
      submenu: electron.Menu.buildFromTemplate(buildStudioSubmenuTemplate()),
    });

    const helpIdx = rebuilt.items.findIndex((it) => rawLabelMap.get(it) === 'Help' || it.label === 'Help');
    const insertPos = helpIdx !== -1 ? helpIdx : rebuilt.items.length;
    rebuilt.insert(insertPos, studioItem);
    return origSetApplicationMenu(rebuilt);
  }

  const activeTrays = new Set();
  const trayLatestMenuMap = new WeakMap();

  const origSetApplicationMenu = electron.Menu.setApplicationMenu.bind(electron.Menu);
  electron.Menu.setApplicationMenu = function patchedSetApplicationMenu(menu) {
    if (!menu) return origSetApplicationMenu(menu);
    return rebuildAndApplyAppMenu(menu);
  };

  if (electron.Tray && electron.Tray.prototype) {
    const origSetContextMenu = electron.Tray.prototype.setContextMenu;
    electron.Tray.prototype.setContextMenu = function patchedSetContextMenu(menu) {
      activeTrays.add(this);
      if (menu) {
        trayLatestMenuMap.set(this, menu);
        if (config.translateTray !== false) {
          translateMenuInstance(menu);
        }
      }
      return origSetContextMenu.call(this, menu);
    };
  }

  if (electron.Menu && electron.Menu.prototype && typeof electron.Menu.prototype.popup === 'function') {
    const origPopup = electron.Menu.prototype.popup;
    electron.Menu.prototype.popup = function patchedPopup(options) {
      if (config.translateMenus !== false) {
        translateMenuInstance(this);
      }
      return origPopup.call(this, options);
    };
  }

  if (electron.app && electron.app.dock && typeof electron.app.dock.setMenu === 'function') {
    const origDockSetMenu = electron.app.dock.setMenu.bind(electron.app.dock);
    electron.app.dock.setMenu = function patchedDockSetMenu(menu) {
      if (menu && config.translateMenus !== false) {
        translateMenuInstance(menu);
      }
      return origDockSetMenu(menu);
    };
  }

  if (electron.BrowserWindow && electron.BrowserWindow.prototype && typeof electron.BrowserWindow.prototype.setTitle === 'function') {
    const origSetTitle = electron.BrowserWindow.prototype.setTitle;
    electron.BrowserWindow.prototype.setTitle = function patchedSetTitle(title) {
      return origSetTitle.call(this, typeof title === 'string' ? tr(title) : title);
    };
  }

  if (electron.dialog) {
    const translateDialogOptions = (opts) => {
      if (!opts || typeof opts !== 'object' || config.translateDialogs === false) return opts;
      const copy = { ...opts };
      if (typeof copy.title === 'string') copy.title = tr(copy.title);
      if (typeof copy.message === 'string') copy.message = tr(copy.message);
      if (typeof copy.detail === 'string') copy.detail = tr(copy.detail);
      if (typeof copy.buttonLabel === 'string') copy.buttonLabel = tr(copy.buttonLabel);
      if (Array.isArray(copy.buttons)) copy.buttons = copy.buttons.map((b) => tr(b));
      return copy;
    };

    const origShowMsgBox = electron.dialog.showMessageBox.bind(electron.dialog);
    electron.dialog.showMessageBox = function (winOrOpts, maybeOpts) {
      if (maybeOpts !== undefined) {
        return origShowMsgBox(winOrOpts, translateDialogOptions(maybeOpts));
      }
      return origShowMsgBox(translateDialogOptions(winOrOpts));
    };

    const origShowMsgBoxSync = electron.dialog.showMessageBoxSync.bind(electron.dialog);
    electron.dialog.showMessageBoxSync = function (winOrOpts, maybeOpts) {
      if (maybeOpts !== undefined) {
        return origShowMsgBoxSync(winOrOpts, translateDialogOptions(maybeOpts));
      }
      return origShowMsgBoxSync(translateDialogOptions(winOrOpts));
    };

    if (typeof electron.dialog.showOpenDialog === 'function') {
      const origShowOpen = electron.dialog.showOpenDialog.bind(electron.dialog);
      electron.dialog.showOpenDialog = function (winOrOpts, maybeOpts) {
        if (maybeOpts !== undefined) {
          return origShowOpen(winOrOpts, translateDialogOptions(maybeOpts));
        }
        return origShowOpen(translateDialogOptions(winOrOpts));
      };
    }

    if (typeof electron.dialog.showOpenDialogSync === 'function') {
      const origShowOpenSync = electron.dialog.showOpenDialogSync.bind(electron.dialog);
      electron.dialog.showOpenDialogSync = function (winOrOpts, maybeOpts) {
        if (maybeOpts !== undefined) {
          return origShowOpenSync(winOrOpts, translateDialogOptions(maybeOpts));
        }
        return origShowOpenSync(translateDialogOptions(winOrOpts));
      };
    }

    if (typeof electron.dialog.showSaveDialog === 'function') {
      const origShowSave = electron.dialog.showSaveDialog.bind(electron.dialog);
      electron.dialog.showSaveDialog = function (winOrOpts, maybeOpts) {
        if (maybeOpts !== undefined) {
          return origShowSave(winOrOpts, translateDialogOptions(maybeOpts));
        }
        return origShowSave(translateDialogOptions(winOrOpts));
      };
    }

    const origShowErrorBox = electron.dialog.showErrorBox.bind(electron.dialog);
    electron.dialog.showErrorBox = function (title, content) {
      if (config.translateDialogs === false) {
        return origShowErrorBox(title, content);
      }
      return origShowErrorBox(tr(title), tr(content));
    };
  }

  function syncMenusAndBroadcast() {
    if (latestBaseMenuItems) {
      rebuildAndApplyAppMenu({ items: latestBaseMenuItems });
    } else {
      const cur = electron.Menu.getApplicationMenu();
      if (cur) rebuildAndApplyAppMenu(cur);
    }

    for (const tray of activeTrays) {
      const trayMenu = trayLatestMenuMap.get(tray);
      if (trayMenu) {
        translateMenuInstance(trayMenu);
        tray.setContextMenu(trayMenu);
      }
    }

    const bundle = getBundleForRenderer();
    sendToHubRenderers('agy-i18n:locale-changed', bundle);
    return bundle;
  }

  function setLocale(nextLocale) {
    const nextConfig = {
      ...readConfig(),
      autoDetect: false,
      locale: nextLocale,
    };
    writeConfig(nextConfig);
    refreshState();
    return syncMenusAndBroadcast();
  }

  function updateUi(partialUi) {
    const cur = readConfig();
    const nextConfig = {
      ...cur,
      ui: themesMod.normalizeUiConfig({ ...cur.ui, ...(partialUi || {}) }),
    };
    writeConfig(nextConfig);
    refreshState();
    return syncMenusAndBroadcast();
  }

  electron.app.whenReady().then(() => {
    refreshState();

    const preloadHookPath = path.join(RUNTIME_DIR, 'preload-hook.js');
    try {
      const ses = electron.session && electron.session.defaultSession;
      if (ses && typeof ses.registerPreloadScript === 'function' && fs.existsSync(preloadHookPath)) {
        const existing = typeof ses.getPreloadScripts === 'function' ? ses.getPreloadScripts() : [];
        if (!existing.some((s) => s && s.id === 'agy-i18n-preload')) {
          ses.registerPreloadScript({
            id: 'agy-i18n-preload',
            type: 'frame',
            filePath: preloadHookPath,
          });
        }
      }
    } catch (err) {
      console.error('[agy-i18n] Failed to register preload script:', err);
    }

    electron.ipcMain.handle('agy-i18n:get-bundle', () => {
      refreshState();
      return getBundleForRenderer();
    });
    electron.ipcMain.handle('agy-i18n:set-locale', (_event, nextLocale) => {
      return setLocale(nextLocale);
    });
    electron.ipcMain.handle('agy-i18n:update-ui', (_event, partialUi) => {
      return updateUi(partialUi);
    });
    electron.ipcMain.handle('agy-i18n:reset-ui', () => {
      return updateUi({ ...themesMod.DEFAULT_UI_CONFIG });
    });
    electron.ipcMain.handle('agy-i18n:open-locales-dir', () => {
      fs.mkdirSync(LOCALES_DIR, { recursive: true });
      return electron.shell.openPath(LOCALES_DIR);
    });

    const curMenu = electron.Menu.getApplicationMenu();
    if (curMenu && !latestBaseMenuItems) {
      rebuildAndApplyAppMenu(curMenu);
    }
  }).catch((err) => {
    console.error('[agy-i18n] Initialization error:', err);
  });
}
