'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const {
  align4,
  packAsarFromMap,
  readAsarHeader,
  readFileFromAsar,
  rewriteAsarWithPatches,
  walkAsarTree,
} = require('../src/asar');

test('align4 aligns byte lengths to 4-byte boundaries', () => {
  assert.equal(align4(0), 0);
  assert.equal(align4(1), 4);
  assert.equal(align4(4), 4);
  assert.equal(align4(5), 8);
});

test('packAsarFromMap and readFileFromAsar round-trip files cleanly', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-asar-test-'));
  try {
    const asarPath = path.join(dir, 'app.asar');
    packAsarFromMap(new Map([
      ['package.json', '{"name":"demo","version":"1.0.0"}'],
      ['dist/main.js', 'console.log("hello");\n'],
      ['dist/preload.js', 'console.log("preload");\n'],
      ['assets/empty.txt', ''],
    ]), asarPath);

    const { header } = readAsarHeader(asarPath);
    const seen = [];
    walkAsarTree(header, (p) => seen.push(p));
    assert.deepEqual(seen.sort(), [
      'assets/empty.txt',
      'dist/main.js',
      'dist/preload.js',
      'package.json',
    ]);

    assert.equal(readFileFromAsar(asarPath, 'dist/main.js').toString('utf8'), 'console.log("hello");\n');
    assert.equal(readFileFromAsar(asarPath, 'assets/empty.txt').length, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('rewriteAsarWithPatches updates target files without corrupting untouched entries', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-asar-patch-'));
  try {
    const srcPath = path.join(dir, 'src.asar');
    const dstPath = path.join(dir, 'dst.asar');
    const binaryPayload = Buffer.from([0, 1, 2, 255, 128, 64, 13, 10]);

    packAsarFromMap(new Map([
      ['package.json', '{"name":"demo","version":"2.35.2"}'],
      ['dist/main.js', 'const x = 1;\n'],
      ['dist/preload.js', 'const p = 2;\n'],
      ['icon.bin', binaryPayload],
    ]), srcPath);

    rewriteAsarWithPatches(srcPath, dstPath, new Map([
      ['dist/main.js', '/* patched */\nconst x = 1;\n'],
      ['dist/preload.js', 'const p = 2;\n/* preload patched */\n'],
    ]));

    assert.equal(
      readFileFromAsar(dstPath, 'dist/main.js').toString('utf8'),
      '/* patched */\nconst x = 1;\n',
    );
    assert.equal(
      readFileFromAsar(dstPath, 'dist/preload.js').toString('utf8'),
      'const p = 2;\n/* preload patched */\n',
    );
    assert.equal(
      readFileFromAsar(dstPath, 'package.json').toString('utf8'),
      '{"name":"demo","version":"2.35.2"}',
    );
    assert.deepEqual(readFileFromAsar(dstPath, 'icon.bin'), binaryPayload);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
