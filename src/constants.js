'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { DEFAULT_UI_CONFIG } = require('./ui/themes');

const DEFAULT_APP_PATH = '/Applications/Antigravity.app';
const RUNTIME_DIR_NAME = '.antigravity-i18n';

/**
 * Resolves the real user's home directory even when invoked via `sudo` on macOS/Linux.
 */
function resolveUserHomeDir(env = process.env, getuid = process.getuid) {
  const isRoot = typeof getuid === 'function' && getuid() === 0;
  const sudoUser = env && env.SUDO_USER;
  if (isRoot && sudoUser && sudoUser !== 'root') {
    const macHome = path.join('/Users', sudoUser);
    if (fs.existsSync(macHome)) return macHome;
    const linuxHome = path.join('/home', sudoUser);
    if (fs.existsSync(linuxHome)) return linuxHome;
  }
  return os.homedir();
}

const DEFAULT_RUNTIME_DIR = path.join(resolveUserHomeDir(), RUNTIME_DIR_NAME);
const BACKUP_SUFFIX = '.agy-i18n.bak';

const MAIN_HOOK_START = '/* __AGY_I18N_MAIN_START__ */';
const MAIN_HOOK_END = '/* __AGY_I18N_MAIN_END__ */';

const PRELOAD_HOOK_START = '/* __AGY_I18N_PRELOAD_START__ */';
const PRELOAD_HOOK_END = '/* __AGY_I18N_PRELOAD_END__ */';

const DEFAULT_CONFIG = {
  locale: 'zh-CN',
  fallbackLocale: 'en',
  autoDetect: false,
  translateMenus: true,
  translateTray: true,
  translateDialogs: true,
  translateRenderer: true,
  injectSettingsUi: true,
  ui: { ...DEFAULT_UI_CONFIG },
};

module.exports = {
  DEFAULT_APP_PATH,
  RUNTIME_DIR_NAME,
  DEFAULT_RUNTIME_DIR,
  BACKUP_SUFFIX,
  MAIN_HOOK_START,
  MAIN_HOOK_END,
  PRELOAD_HOOK_START,
  PRELOAD_HOOK_END,
  DEFAULT_CONFIG,
  DEFAULT_UI_CONFIG,
  resolveUserHomeDir,
};
