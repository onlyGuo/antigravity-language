'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { THEMES, normalizeUiConfig, sanitizeHexColor } = require('../src/ui/themes');
const { buildStudioCss } = require('../src/ui/styles');
const { writeShowcaseFile } = require('../src/ui/showcase');
const { updateUiSettings, syncRuntimeFiles, listAvailableThemes } = require('../src/injector');

test('every bespoke theme has its own independent tokens, dockStyle, fxType, and valid 6-digit #RRGGBB --background', () => {
  const hex6 = /^#[0-9A-F]{6}$/i;
  assert.ok(THEMES.length >= 8);
  assert.equal(listAvailableThemes().length, THEMES.length);

  const dockStyles = new Set();
  const fxTypes = new Set();
  for (const theme of THEMES) {
    if (theme.id === 'native-original') {
      assert.equal(theme.tokens, null);
      continue;
    }
    assert.match(theme.tokens['--background'], hex6, `${theme.id} --background must be #RRGGBB`);
    assert.ok(theme.dockStyle && theme.dockStyle !== 'hidden');
    assert.ok(theme.fxType && theme.fxType !== 'none');
    dockStyles.add(theme.dockStyle);
    fxTypes.add(theme.fxType);
  }
  // Confirm genuinely distinct dock forms & particle FX across themes
  assert.ok(dockStyles.size >= 6);
  assert.ok(fxTypes.size >= 7);
});

test('normalizeUiConfig migrates legacy v3 themes, clamps fontScale, and sanitizes hex colors', () => {
  assert.equal(sanitizeHexColor('#abc'), '#AABBCC');
  assert.equal(sanitizeHexColor('javascript:alert(1)'), '');

  const migrated = normalizeUiConfig({ theme: 'aurora-obsidian', fontScale: 2.5, fxEnabled: false, zenMode: 1 });
  assert.equal(migrated.theme, 'obsidian-gold');
  assert.equal(migrated.fontScale, 1.15);
  assert.equal(migrated.fxEnabled, false);
  assert.equal(migrated.zenMode, true);

  const fallback = normalizeUiConfig({ theme: 'unknown-id' });
  assert.equal(fallback.theme, 'obsidian-gold');
  assert.equal(fallback.fxEnabled, true);
});

test('buildStudioCss generates unique 120fps CSS per bespoke theme without wildcard scrollbars or sash collisions', () => {
  const seen = new Set();
  for (const theme of THEMES) {
    const css = buildStudioCss({ theme: theme.id, fxEnabled: true, zenMode: true });
    if (theme.id === 'native-original') {
      assert.match(css, /Native Original/);
      continue;
    }
    assert.ok(css.includes('--app-font-scale:'));
    assert.ok(css.includes(theme.tokens['--background']));
    assert.equal(css.includes('*:not(.monaco-editor)'), false);
    assert.equal(css.includes('[data-main-content-body]:not([data-has-browser-hole="true"])::before'), false);
    seen.add(css);
  }
  assert.equal(seen.size, THEMES.length - 1);
});

test('updateUiSettings, syncRuntimeFiles, and writeShowcaseFile persist v4.0 settings cleanly', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-universe-test-'));
  try {
    const runtimeDir = path.join(dir, '.antigravity-i18n');
    const synced = syncRuntimeFiles({
      runtimeDir,
      locale: 'zh-CN',
      uiPatch: { theme: 'imperial-crimson', fxEnabled: true },
    });
    assert.equal(synced.config.ui.theme, 'imperial-crimson');
    assert.equal(synced.config.ui.fxEnabled, true);

    const updated = updateUiSettings({ theme: 'matrix-hacker', zenMode: true }, { runtimeDir });
    assert.equal(updated.config.ui.theme, 'matrix-hacker');
    assert.equal(updated.config.ui.zenMode, true);

    const showcaseOut = path.join(dir, 'studio-showcase.html');
    const showcase = writeShowcaseFile(showcaseOut);
    assert.ok(fs.existsSync(showcase.outPath));
    assert.ok(showcase.bytes > 10000);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
