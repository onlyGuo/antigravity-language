'use strict';

const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { DEFAULT_APP_PATH, DEFAULT_RUNTIME_DIR } = require('./constants');
const { syncRuntimeFiles } = require('./injector');

/**
 * Resolves the native executable binary inside an `.app` bundle or direct executable path.
 */
function resolveExecutablePath(appPath = DEFAULT_APP_PATH) {
  const resolved = path.resolve(appPath);
  if (resolved.endsWith('.app')) {
    const macosDir = path.join(resolved, 'Contents', 'MacOS');
    const plistPath = path.join(resolved, 'Contents', 'Info.plist');
    if (fs.existsSync(plistPath)) {
      const plist = fs.readFileSync(plistPath, 'utf8');
      const m = plist.match(/<key>CFBundleExecutable<\/key>\s*<string>([^<]+)<\/string>/);
      if (m && m[1]) {
        const candidate = path.join(macosDir, m[1].trim());
        if (fs.existsSync(candidate)) return candidate;
      }
    }
    const fallback = path.join(macosDir, path.basename(resolved, '.app'));
    if (fs.existsSync(fallback)) return fallback;
  }
  return resolved;
}

/**
 * Checks whether the target executable binary itself is currently running
 * (ignoring unrelated processes that merely mention the path in arguments).
 */
function findRunningPids(executablePath) {
  try {
    const out = execFileSync('ps', ['-axo', 'pid=,args='], { encoding: 'utf8' });
    const pids = [];
    for (const line of out.split('\n')) {
      const m = line.match(/^\s*(\d+)\s+(.*)$/);
      if (!m) continue;
      const pid = Number(m[1]);
      const args = m[2];
      if (!Number.isInteger(pid) || pid <= 0 || pid === process.pid) continue;
      if (args === executablePath || args.startsWith(`${executablePath} `)) {
        pids.push(pid);
      }
    }
    return pids;
  } catch {
    return [];
  }
}

/**
 * Connects to a paused Node/Electron `--inspect-brk` WebSocket endpoint,
 * injects `entryModulePath` inside the paused frame before `dist/main.js` executes,
 * and resumes execution without modifying any files in the `.app` bundle.
 */
function injectOverInspector(wsUrl, entryModulePath, { timeoutMs = 10000 } = {}) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    let settled = false;
    let pausedFrameId = null;

    const finish = (err, res) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        ws.close();
      } catch {}
      if (err) reject(err);
      else resolve(res);
    };

    const timer = setTimeout(() => {
      finish(new Error(`Timed out waiting for V8 Inspector handshake (${wsUrl})`));
    }, timeoutMs);

    const send = (method, params = {}) => {
      const id = nextId++;
      ws.send(JSON.stringify({ id, method, params }));
      return id;
    };

    let evalMsgId = null;
    let resumeMsgId = null;

    ws.onopen = () => {
      send('Runtime.enable');
      send('Debugger.enable');
      send('Runtime.runIfWaitingForDebugger');
    };

    ws.onerror = (ev) => {
      finish(new Error(`Inspector WebSocket error: ${ev && ev.message ? ev.message : 'connection failed'}`));
    };

    ws.onmessage = (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }

      if (msg.method === 'Debugger.paused' && !pausedFrameId) {
        const frame = msg.params && msg.params.callFrames && msg.params.callFrames[0];
        if (!frame) {
          finish(new Error('Debugger paused without an active call frame'));
          return;
        }
        pausedFrameId = frame.callFrameId;
        const modLiteral = JSON.stringify(entryModulePath);
        const expr = `(() => {
          const req = typeof require === 'function'
            ? require
            : process.getBuiltinModule('module').createRequire(__filename || ${modLiteral});
          req(${modLiteral});
          return 'AGY_I18N_INJECTED';
        })()`;
        evalMsgId = send('Debugger.evaluateOnCallFrame', {
          callFrameId: pausedFrameId,
          expression: expr,
          returnByValue: true,
        });
      } else if (msg.id === evalMsgId) {
        if (msg.error) {
          finish(new Error(`Inspector evaluate error: ${msg.error.message}`));
          return;
        }
        if (msg.result && msg.result.exceptionDetails) {
          const desc = msg.result.exceptionDetails.exception?.description
            || msg.result.exceptionDetails.text
            || 'Unknown evaluation exception';
          finish(new Error(`Failed to load i18n hook: ${desc}`));
          return;
        }
        resumeMsgId = send('Debugger.resume');
      } else if (msg.id === resumeMsgId) {
        send('Debugger.disable');
        finish(null, { wsUrl, injectedModule: entryModulePath });
      }
    };
  });
}

/**
 * Launches the target Node/Electron executable with `--inspect-brk=0`, injects the i18n
 * main hook into the live process in memory (zero modification to `.app` files),
 * and detaches cleanly once resumed.
 */
async function launchWithRuntimeInjection({
  appPath = DEFAULT_APP_PATH,
  runtimeDir = DEFAULT_RUNTIME_DIR,
  locale,
  uiPatch,
  extraArgs = [],
  restart = false,
  wait = false,
  checkRunning = true,
  timeoutMs = 15000,
} = {}) {
  const executablePath = resolveExecutablePath(appPath);
  if (!fs.existsSync(executablePath)) {
    throw new Error(`Executable not found at ${executablePath}`);
  }

  const running = checkRunning ? findRunningPids(executablePath) : [];
  if (running.length > 0) {
    if (!restart) {
      throw new Error(
        `Antigravity is already running (PIDs: ${running.join(', ')}). Quit it first (Cmd+Q) or pass --restart.`,
      );
    }
    for (const pid of running) {
      try {
        process.kill(pid, 'SIGTERM');
      } catch {}
    }
    const deadline = Date.now() + 5000;
    while (Date.now() < deadline && findRunningPids(executablePath).length > 0) {
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  const runtime = syncRuntimeFiles({ runtimeDir, locale, uiPatch, overwriteLocales: true });
  const mainHookPath = path.join(runtime.runtimeDir, 'main-hook.js');

  const child = spawn(executablePath, ['--inspect-brk=0', ...extraArgs], {
    detached: !wait,
    stdio: ['ignore', wait ? 'inherit' : 'ignore', 'pipe'],
  });

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    let done = false;
    const timer = setTimeout(() => {
      if (done) return;
      done = true;
      try { child.kill('SIGKILL'); } catch {}
      reject(new Error(`Timed out waiting for inspector URL. stderr:\n${stderr}`));
    }, timeoutMs);

    child.on('error', (err) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      reject(err);
    });

    child.on('exit', (code, sig) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      reject(new Error(`Target exited early (code=${code}, signal=${sig}). stderr:\n${stderr}`));
    });

    child.stderr.on('data', (chunk) => {
      const text = chunk.toString();
      stderr += text;
      const m = stderr.match(/Debugger listening on (ws:\/\/[^\s]+)/);
      if (m && !done) {
        done = true;
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
  });

  await injectOverInspector(wsUrl, mainHookPath, { timeoutMs });

  if (!wait) {
    if (child.stderr) child.stderr.destroy();
    child.unref();
  }

  return {
    pid: child.pid,
    executablePath,
    wsUrl,
    mainHookPath,
    locale: runtime.config.locale,
    layoutMode: runtime.config.ui && runtime.config.ui.layoutMode,
    dockPosition: runtime.config.ui && runtime.config.ui.dockPosition,
    theme: runtime.config.ui && runtime.config.ui.theme,
    runtimeDir: runtime.runtimeDir,
    child: wait ? child : undefined,
  };
}

/**
 * Creates a standalone macOS `.app` launcher in `~/Applications/Antigravity (i18n).app`
 * that launches `/Applications/Antigravity.app` via zero-modification runtime injection.
 */
function createMacLauncherApp({
  appPath = DEFAULT_APP_PATH,
  runtimeDir = DEFAULT_RUNTIME_DIR,
  launcherAppPath = path.join(require('./constants').resolveUserHomeDir(), 'Applications', 'Antigravity (i18n).app'),
  cliPath = path.resolve(__dirname, '..', 'bin', 'cli.js'),
} = {}) {
  const contentsDir = path.join(launcherAppPath, 'Contents');
  const macosDir = path.join(contentsDir, 'MacOS');
  const resDir = path.join(contentsDir, 'Resources');
  fs.mkdirSync(macosDir, { recursive: true });
  fs.mkdirSync(resDir, { recursive: true });

  const sourceIcon = path.join(path.resolve(appPath), 'Contents', 'Resources', 'icon.icns');
  const hasIcon = fs.existsSync(sourceIcon);
  if (hasIcon) {
    fs.copyFileSync(sourceIcon, path.join(resDir, 'icon.icns'));
  }

  const infoPlist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key>
  <string>Antigravity (i18n)</string>
  <key>CFBundleDisplayName</key>
  <string>Antigravity (i18n)</string>
  <key>CFBundleIdentifier</key>
  <string>com.antigravity-language.launcher</string>
  <key>CFBundleVersion</key>
  <string>1.0.0</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.0</string>
  <key>CFBundleExecutable</key>
  <string>launch</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>${hasIcon ? '\n  <key>CFBundleIconFile</key>\n  <string>icon.icns</string>' : ''}
</dict>
</plist>
`;
  fs.writeFileSync(path.join(contentsDir, 'Info.plist'), infoPlist, 'utf8');

  const script = `#!/bin/bash
set -e
exec ${JSON.stringify(process.execPath)} ${JSON.stringify(cliPath)} launch --app ${JSON.stringify(appPath)} --runtime-dir ${JSON.stringify(runtimeDir)} >/tmp/antigravity-i18n-launcher.log 2>&1
`;
  const launchBin = path.join(macosDir, 'launch');
  fs.writeFileSync(launchBin, script, 'utf8');
  fs.chmodSync(launchBin, 0o755);

  return { launcherAppPath, launchBin, cliPath };
}

module.exports = {
  resolveExecutablePath,
  findRunningPids,
  injectOverInspector,
  launchWithRuntimeInjection,
  createMacLauncherApp,
};
