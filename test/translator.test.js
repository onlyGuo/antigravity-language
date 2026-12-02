'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const { compilePatterns, translateText, resolveEffectiveLocale } = require('../src/translator');

test('translateText matches exact strings, trimmed strings with whitespace, and dynamic regex patterns', () => {
  const zh = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'locales', 'zh-CN.json'), 'utf8'));
  const patterns = compilePatterns(zh.patterns);

  assert.equal(translateText('New Conversation', zh.strings, patterns), '新对话');
  assert.equal(translateText('  Settings  ', zh.strings, patterns), '  设置  ');
  assert.equal(translateText('No agents running', zh.strings, patterns), '没有正在运行的智能体');
  assert.equal(translateText('1 agent running', zh.strings, patterns), '正在运行 1 个智能体');
  assert.equal(translateText('5 agents running', zh.strings, patterns), '正在运行 5 个智能体');
  assert.equal(translateText('Open Antigravity', zh.strings, patterns), '打开 Antigravity');
  assert.equal(translateText('Models & Usage', zh.strings, patterns), '模型与用量');
  assert.equal(translateText('Your plan: ', zh.strings, patterns), '当前套餐： ');
  assert.equal(translateText('Your plan: Google AI Pro', zh.strings, patterns), '当前套餐：Google AI Pro');
  assert.equal(translateText('Available AI credits: 477', zh.strings, patterns), '可用 AI 额度：477');
  assert.equal(
    translateText('You can upgrade to a Google AI Ultra plan to receive higher rate limits.', zh.strings, patterns),
    '您可以升级到 Google AI Ultra 套餐以获得更高的速率限制。',
  );
  assert.equal(
    translateText(
      'When toggled on, Antigravity will use your AI credits to fulfill model requests once you\'re out of model quota. Antigravity will always use your model quota first before using AI credits.',
      zh.strings,
      patterns,
    ),
    '开启后，当模型配额耗尽时，Antigravity 将使用您的 AI 额度来完成模型请求。Antigravity 始终会优先使用模型配额，然后再使用 AI 额度。',
  );
  assert.equal(translateText('Thought for 12s', zh.strings, patterns), '已思考 12 秒');
  assert.equal(translateText('Status: ', zh.strings, patterns), '状态: ');
  assert.equal(translateText('Unmapped user variable fooBar', zh.strings, patterns), 'Unmapped user variable fooBar');
});

test('resolveEffectiveLocale handles explicit, auto-detected, and variant locales', () => {
  const avail = ['en', 'zh-CN', 'zh-TW', 'ja'];
  assert.equal(resolveEffectiveLocale({ locale: 'zh-CN', autoDetect: false }, 'en-US', avail), 'zh-CN');
  assert.equal(resolveEffectiveLocale({ locale: 'en', autoDetect: true }, 'zh-Hans-CN', avail), 'zh-CN');
  assert.equal(resolveEffectiveLocale({ locale: 'en', autoDetect: true }, 'zh-Hant-TW', avail), 'zh-TW');
  assert.equal(resolveEffectiveLocale({ locale: 'en', autoDetect: true }, 'ja-JP', avail), 'ja');
  assert.equal(resolveEffectiveLocale({ locale: 'fr', autoDetect: false, fallbackLocale: 'en' }, 'en-US', avail), 'en');
});
