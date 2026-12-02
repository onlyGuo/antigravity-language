'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { packAsarFromMap, readFileFromAsar } = require('../src/asar');
const { resolveUserHomeDir } = require('../src/constants');
const { install, uninstall, buildPatchedAsar, getStatus, setLanguage } = require('../src/injector');

function createMockApp(baseDir) {
  const appDir = path.join(baseDir, 'MockAntigravity.app');
  const resDir = path.join(appDir, 'Contents', 'Resources');
  fs.mkdirSync(resDir, { recursive: true });
  const asarPath = path.join(resDir, 'app.asar');
  packAsarFromMap(new Map([
    ['package.json', '{"name":"antigravity","version":"2.35.2"}'],
    ['dist/main.js', '"use strict";\nconsole.log("main");\n'],
    ['dist/preload.js', '"use strict";\nconsole.log("preload");\n'],
  ]), asarPath);
  return { appDir, asarPath };
}

test('install, status, setLanguage, and uninstall round-trip cleanly', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-injector-test-'));
  try {
    const { appDir, asarPath } = createMockApp(dir);
    const runtimeDir = path.join(dir, '.antigravity-i18n');
    const origBytes = fs.readFileSync(asarPath);

    const dry = install({ appPath: appDir, runtimeDir, locale: 'zh-CN', dryRun: true });
    assert.equal(dry.dryRun, true);
    assert.equal(getStatus({ appPath: appDir, runtimeDir }).patched, false);

    const installed = install({ appPath: appDir, runtimeDir, locale: 'zh-CN' });
    assert.equal(installed.dryRun, false);
    assert.equal(installed.backupCreated, true);
    assert.ok(fs.existsSync(path.join(runtimeDir, 'main-hook.js')));
    assert.ok(fs.existsSync(path.join(runtimeDir, 'locales', 'zh-CN.json')));

    const st1 = getStatus({ appPath: appDir, runtimeDir });
    assert.equal(st1.patched, true);
    assert.equal(st1.backupExists, true);
    assert.equal(st1.appVersion, '2.35.2');
    assert.equal(st1.config.locale, 'zh-CN');

    // Idempotent re-install must keep working without overwriting pristine backup.
    install({ appPath: appDir, runtimeDir, locale: 'ja' });
    const patchedMain = readFileFromAsar(asarPath, 'dist/main.js').toString('utf8');
    assert.equal(patchedMain.match(/__AGY_I18N_MAIN_START__/g).length, 1);

    const langRes = setLanguage('zh-TW', { runtimeDir });
    assert.equal(langRes.config.locale, 'zh-TW');

    const unRes = uninstall({ appPath: appDir, runtimeDir, purge: true });
    assert.equal(unRes.method, 'restored-backup');
    assert.equal(unRes.purged, true);
    assert.deepEqual(fs.readFileSync(asarPath), origBytes);
    assert.equal(fs.existsSync(runtimeDir), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('buildPatchedAsar builds patched output without modifying source app.asar', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-build-asar-test-'));
  try {
    const { appDir, asarPath } = createMockApp(dir);
    const runtimeDir = path.join(dir, '.antigravity-i18n');
    const origBytes = fs.readFileSync(asarPath);

    const built = buildPatchedAsar({ appPath: appDir, runtimeDir, locale: 'zh-CN' });
    assert.ok(fs.existsSync(built.outAsarPath));
    assert.ok(fs.existsSync(built.backupOriginalPath));
    // Source app.asar must remain untouched.
    assert.deepEqual(fs.readFileSync(asarPath), origBytes);
    const mainJs = readFileFromAsar(built.outAsarPath, 'dist/main.js').toString('utf8');
    assert.ok(mainJs.includes('__AGY_I18N_MAIN_START__'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('resolveUserHomeDir honors SUDO_USER when running as uid 0', () => {
  const realHome = resolveUserHomeDir({ SUDO_USER: 'xiatian' }, () => 0);
  if (fs.existsSync('/Users/xiatian')) {
    assert.equal(realHome, '/Users/xiatian');
  }
  assert.equal(resolveUserHomeDir({ SUDO_USER: 'xiatian' }, () => 501), os.homedir());
});
