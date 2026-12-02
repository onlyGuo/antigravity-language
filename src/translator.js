'use strict';

/**
 * Compiles pattern entries `{ match, replace }` (string regexes) into RegExp objects.
 */
function compilePatterns(patternList) {
  if (!Array.isArray(patternList)) {
    return [];
  }
  const compiled = [];
  for (const item of patternList) {
    if (!item || typeof item.match !== 'string' || typeof item.replace !== 'string') {
      continue;
    }
    try {
      compiled.push({
        regex: new RegExp(item.match, item.flags || ''),
        replace: item.replace,
      });
    } catch {
      // Ignore malformed user regexes so one bad custom entry cannot break UI rendering.
    }
  }
  return compiled;
}

/**
 * Translates an arbitrary UI string using exact dictionary lookup followed by
 * compiled regex pattern matching, preserving leading/trailing whitespace.
 */
function translateText(input, dict, compiledPatterns) {
  if (typeof input !== 'string' || input.length === 0) {
    return input;
  }
  if (!dict && (!compiledPatterns || compiledPatterns.length === 0)) {
    return input;
  }

  // Exact match first (handles strings with intentional whitespace or newlines).
  if (dict && Object.prototype.hasOwnProperty.call(dict, input)) {
    const val = dict[input];
    return typeof val === 'string' && val.length > 0 ? val : input;
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return input;
  }

  const leadLen = input.indexOf(trimmed);
  const lead = input.slice(0, leadLen);
  const tail = input.slice(leadLen + trimmed.length);

  if (dict && Object.prototype.hasOwnProperty.call(dict, trimmed)) {
    const val = dict[trimmed];
    if (typeof val === 'string' && val.length > 0) {
      return `${lead}${val}${tail}`;
    }
  }

  // Fallback for JSX split-node prefixes ending with ":" (e.g. "Project ID: " + id).
  if (dict && trimmed.endsWith(':') && trimmed.length > 1) {
    const base = trimmed.slice(0, -1).trim();
    if (Object.prototype.hasOwnProperty.call(dict, base) && dict[base]) {
      return `${lead}${dict[base]}:${tail}`;
    }
  }

  if (Array.isArray(compiledPatterns)) {
    for (const pat of compiledPatterns) {
      if (pat.regex.test(trimmed)) {
        const replaced = trimmed.replace(pat.regex, pat.replace);
        if (replaced !== trimmed) {
          return `${lead}${replaced}${tail}`;
        }
      }
    }
  }

  return input;
}

/**
 * Resolves the effective locale given config (`locale`, `autoDetect`, `fallbackLocale`),
 * the system locale string, and the set of available locale codes.
 */
function resolveEffectiveLocale(config, systemLocale, availableLocales) {
  const available = new Set(availableLocales || []);
  const requested = config && config.autoDetect ? systemLocale : (config && config.locale) || 'en';
  const normalized = String(requested || 'en').replace(/_/g, '-');

  if (normalized === 'en' || normalized.toLowerCase().startsWith('en-')) {
    return 'en';
  }
  if (available.has(normalized)) {
    return normalized;
  }

  const lower = normalized.toLowerCase();
  for (const code of available) {
    if (code.toLowerCase() === lower) {
      return code;
    }
  }

  // Map common Chinese variants like zh-Hans-CN -> zh-CN, zh-Hant-TW -> zh-TW
  if (lower.startsWith('zh')) {
    if (lower.includes('hant') || lower.includes('tw') || lower.includes('hk') || lower.includes('mo')) {
      if (available.has('zh-TW')) return 'zh-TW';
    }
    if (available.has('zh-CN')) return 'zh-CN';
  }

  const base = lower.split('-')[0];
  for (const code of available) {
    if (code.toLowerCase().split('-')[0] === base) {
      return code;
    }
  }

  return (config && config.fallbackLocale) || 'en';
}

module.exports = {
  compilePatterns,
  translateText,
  resolveEffectiveLocale,
};
