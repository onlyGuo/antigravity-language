'use strict';

const fs = require('fs');
const path = require('path');

/**
 * Wraps `preload-hook.js` with start/end markers for optional static ASAR injection.
 */
function buildPreloadSnippet() {
  const hookSource = fs.readFileSync(path.join(__dirname, 'preload-hook.js'), 'utf8');
  return `\n/* __AGY_I18N_PRELOAD_START__ */\n${hookSource.trimEnd()}\n/* __AGY_I18N_PRELOAD_END__ */\n`;
}

module.exports = { buildPreloadSnippet };
