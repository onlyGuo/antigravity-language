'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { DEFAULT_APP_PATH } = require('./constants');
const { resolveAppPaths } = require('./injector');
const { readAsarHeader, walkAsarTree, readFileFromAsar } = require('./asar');

/**
 * Extracts `main.js` from the embedded ZIP archive inside Antigravity's `language_server` binary
 * using pure Node.js (`zlib.inflateRawSync`).
 */
function extractFrontendMainJs(lsBinaryPath) {
  const buf = fs.readFileSync(lsBinaryPath);
  const eocdSig = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
  let pos = 0;

  while (true) {
    const idx = buf.indexOf(eocdSig, pos);
    if (idx === -1) break;
    if (idx + 22 <= buf.length) {
      const nEntries = buf.readUInt16LE(idx + 10);
      const cdSize = buf.readUInt32LE(idx + 12);
      const cdOffset = buf.readUInt32LE(idx + 16);
      const cdStart = idx - cdSize;
      const zipStart = cdStart - cdOffset;

      if (
        cdSize > 0 &&
        nEntries > 0 &&
        nEntries < 50000 &&
        zipStart >= 0 &&
        buf[zipStart] === 0x50 &&
        buf[zipStart + 1] === 0x4b
      ) {
        let cursor = cdStart;
        for (let i = 0; i < nEntries && cursor + 46 <= idx; i++) {
          if (buf.readUInt32LE(cursor) !== 0x02014b50) break;
          const compression = buf.readUInt16LE(cursor + 10);
          const compSize = buf.readUInt32LE(cursor + 20);
          const nameLen = buf.readUInt16LE(cursor + 28);
          const extraLen = buf.readUInt16LE(cursor + 30);
          const commentLen = buf.readUInt16LE(cursor + 32);
          const localOffset = zipStart + buf.readUInt32LE(cursor + 42);
          const name = buf.slice(cursor + 46, cursor + 46 + nameLen).toString('utf8');

          if (name === 'main.js') {
            if (buf.readUInt32LE(localOffset) !== 0x04034b50) {
              throw new Error('Corrupt local ZIP header for main.js');
            }
            const lNameLen = buf.readUInt16LE(localOffset + 26);
            const lExtraLen = buf.readUInt16LE(localOffset + 28);
            const dataStart = localOffset + 30 + lNameLen + lExtraLen;
            const rawSlice = buf.slice(dataStart, dataStart + compSize);
            if (compression === 0) return rawSlice.toString('utf8');
            if (compression === 8) return zlib.inflateRawSync(rawSlice).toString('utf8');
            throw new Error(`Unsupported ZIP compression method ${compression}`);
          }
          cursor += 46 + nameLen + extraLen + commentLen;
        }
      }
    }
    pos = idx + 4;
  }
  return null;
}

function isLikelyUiString(s) {
  if (!s || s.length < 2 || s.length > 160) return false;
  if (/^(https?:|data:|\/|\.\/|\.\.\/)/.test(s)) return false;
  if (/^[a-z0-9_.-]+$/.test(s)) return false;
  if (/(proto|Schema|third_party|px-|bg-|text-|border-|\.svg|\.png|GWT|webkit)/i.test(s)) return false;
  return /^[A-Z]/.test(s);
}

/**
 * Scans Antigravity (`app.asar` + `language_server` frontend bundle) for candidate UI strings
 * and compares them against a locale dictionary if provided.
 */
function extractUiStrings({ appPath = DEFAULT_APP_PATH, localeFile } = {}) {
  const paths = resolveAppPaths(appPath);
  const candidates = new Set();

  if (fs.existsSync(paths.asarPath)) {
    const { header } = readAsarHeader(paths.asarPath);
    const jsFiles = [];
    walkAsarTree(header, (relPath) => {
      if (!relPath.includes('node_modules/') && relPath.endsWith('.js')) {
        jsFiles.push(relPath);
      }
    });
    const asarPat = /(?:label|title|message|detail):\s*['"]([A-Z][^'"\n]{1,100})['"]/g;
    for (const rel of jsFiles) {
      const txt = readFileFromAsar(paths.asarPath, rel).toString('utf8');
      let m;
      while ((m = asarPat.exec(txt)) !== null) {
        if (isLikelyUiString(m[1])) candidates.add(m[1]);
      }
    }
  }

  const lsPath = path.join(paths.resourcesDir, 'bin', 'language_server');
  if (fs.existsSync(lsPath)) {
    const frontendJs = extractFrontendMainJs(lsPath);
    if (frontendJs) {
      const patterns = [
        /(?:label|title|description|subtitle|placeholder|"aria-label"):"([A-Z][A-Za-z0-9 ,.'\/():&+?-]{1,140})"/g,
        /E\.createElement\([^,]+,[^,]+,"([A-Z][A-Za-z0-9 ,.'\/():&+?-]{1,80})"\)/g,
      ];
      for (const re of patterns) {
        let m;
        while ((m = re.exec(frontendJs)) !== null) {
          if (isLikelyUiString(m[1])) candidates.add(m[1]);
        }
      }
    }
  }

  const sorted = [...candidates].sort();
  let translatedCount = 0;
  let untranslated = [];

  if (localeFile && fs.existsSync(localeFile)) {
    const data = JSON.parse(fs.readFileSync(localeFile, 'utf8'));
    const dict = data.strings || {};
    for (const s of sorted) {
      if (Object.prototype.hasOwnProperty.call(dict, s) && dict[s]) {
        translatedCount++;
      } else {
        untranslated.push(s);
      }
    }
  }

  return {
    totalCandidates: sorted.length,
    candidates: sorted,
    translatedCount,
    untranslated,
  };
}

module.exports = {
  extractFrontendMainJs,
  extractUiStrings,
  isLikelyUiString,
};
