'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const { injectOverInspector, launchWithRuntimeInjection, createMacLauncherApp } = require('../src/launcher');

test('injectOverInspector injects hook before target script runs without modifying target', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-inspector-test-'));
  try {
    const targetScript = path.join(dir, 'mock-target.js');
    const hookFile = path.join(dir, 'hook.js');
    const traceFile = path.join(dir, 'trace.log');

    fs.writeFileSync(
      hookFile,
      `const fs = require('fs');\nfs.appendFileSync(${JSON.stringify(traceFile)}, 'hook\\n');\n`,
      'utf8',
    );
    fs.writeFileSync(
      targetScript,
      `const fs = require('fs');\nfs.appendFileSync(${JSON.stringify(traceFile)}, 'target\\n');\n`,
      'utf8',
    );
    const origTarget = fs.readFileSync(targetScript, 'utf8');

    const child = spawn(process.execPath, ['--inspect-brk=0', targetScript], {
      stdio: ['ignore', 'ignore', 'pipe'],
    });

    const wsUrl = await new Promise((resolve, reject) => {
      let stderr = '';
      child.on('error', reject);
      child.stderr.on('data', (chunk) => {
        stderr += chunk.toString();
        const m = stderr.match(/Debugger listening on (ws:\/\/[^\s]+)/);
        if (m) resolve(m[1]);
      });
    });

    await injectOverInspector(wsUrl, hookFile);
    await new Promise((resolve) => child.on('exit', resolve));

    assert.equal(fs.readFileSync(targetScript, 'utf8'), origTarget);
    assert.equal(fs.readFileSync(traceFile, 'utf8'), 'hook\ntarget\n');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('launchWithRuntimeInjection syncs runtime files and executes cleanly', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-launch-sync-'));
  try {
    const targetScript = path.join(dir, 'noop.js');
    const doneFile = path.join(dir, 'done.txt');
    const runtimeDir = path.join(dir, '.antigravity-i18n');
    fs.writeFileSync(targetScript, `require('fs').writeFileSync(${JSON.stringify(doneFile)}, 'ok');\n`);

    const res = await launchWithRuntimeInjection({
      appPath: process.execPath,
      runtimeDir,
      locale: 'zh-CN',
      extraArgs: [targetScript],
      wait: true,
      checkRunning: false,
    });
    if (res.child) {
      await new Promise((resolve) => res.child.on('exit', resolve));
    }
    assert.equal(fs.readFileSync(doneFile, 'utf8'), 'ok');
    assert.ok(fs.existsSync(path.join(runtimeDir, 'main-hook.js')));
    assert.ok(fs.existsSync(path.join(runtimeDir, 'preload-hook.js')));
    assert.ok(fs.existsSync(path.join(runtimeDir, 'locales', 'zh-CN.json')));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('createMacLauncherApp builds a valid .app wrapper without modifying source app', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-mac-launcher-'));
  try {
    const fakeSourceApp = path.join(dir, 'Source.app');
    fs.mkdirSync(path.join(fakeSourceApp, 'Contents', 'Resources'), { recursive: true });
    fs.writeFileSync(path.join(fakeSourceApp, 'Contents', 'Resources', 'icon.icns'), 'ICNS');

    const launcherAppPath = path.join(dir, 'Antigravity (i18n).app');
    const out = createMacLauncherApp({
      appPath: fakeSourceApp,
      runtimeDir: path.join(dir, '.antigravity-i18n'),
      launcherAppPath,
    });

    assert.ok(fs.existsSync(out.launchBin));
    assert.ok(fs.existsSync(path.join(launcherAppPath, 'Contents', 'Info.plist')));
    assert.ok(fs.existsSync(path.join(launcherAppPath, 'Contents', 'Resources', 'icon.icns')));
    const mode = fs.statSync(out.launchBin).mode & 0o777;
    assert.equal(mode & 0o111, 0o111);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
