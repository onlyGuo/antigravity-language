'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const { THEMES, DEFAULT_UI_CONFIG, getThemeById } = require('../src/ui/themes');
const { buildStudioCss } = require('../src/ui/styles');

function createMockDomEnvironment(initialBundle) {
  let currentBundle = structuredClone(initialBundle);
  const ipcListeners = new Map();
  let exposedApi = null;
  let takeRecordsCount = 0;

  class MockNode {
    constructor(nodeType) {
      this.nodeType = nodeType;
      this.parentNode = null;
      this.childNodes = [];
    }
    get parentElement() {
      return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null;
    }
    get firstChild() { return this.childNodes[0] || null; }
    get lastElementChild() {
      for (let i = this.childNodes.length - 1; i >= 0; i--) {
        if (this.childNodes[i].nodeType === 1) return this.childNodes[i];
      }
      return null;
    }
    get isConnected() {
      let cur = this;
      while (cur.parentNode) cur = cur.parentNode;
      return cur.tagName === 'HTML';
    }
    appendChild(child) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      this.childNodes.push(child);
      return child;
    }
    insertBefore(child, refNode) {
      if (child.parentNode) child.parentNode.removeChild(child);
      child.parentNode = this;
      const idx = refNode ? this.childNodes.indexOf(refNode) : -1;
      if (idx === -1) this.childNodes.push(child);
      else this.childNodes.splice(idx, 0, child);
      return child;
    }
    removeChild(child) {
      const idx = this.childNodes.indexOf(child);
      if (idx !== -1) {
        this.childNodes.splice(idx, 1);
        child.parentNode = null;
      }
      return child;
    }
  }

  class MockText extends MockNode {
    constructor(text) {
      super(3);
      this.nodeValue = String(text);
    }
    get textContent() { return this.nodeValue; }
    set textContent(v) { this.nodeValue = String(v); }
  }

  class MockElement extends MockNode {
    constructor(tagName, doc) {
      super(1);
      this.tagName = tagName.toUpperCase();
      this.ownerDocument = doc;
      this.attributes = new Map();
      this.dataset = {};
      this.listeners = new Map();
      this.className = '';
      this.id = '';
      this.value = '';
      this.title = '';
      this.style = { colorScheme: 'dark', display: '', setProperty(k, v) { this[k] = v; } };
      const self = this;
      this.classList = {
        contains(cls) { return self.className.split(/\s+/).filter(Boolean).includes(cls); },
        add(cls) { if (!this.contains(cls)) self.className = `${self.className} ${cls}`.trim(); },
        remove(cls) { self.className = self.className.split(/\s+/).filter((c) => c && c !== cls).join(' '); },
        toggle(cls, force) {
          const shouldAdd = force !== undefined ? Boolean(force) : !this.contains(cls);
          if (shouldAdd) this.add(cls); else this.remove(cls);
          return shouldAdd;
        },
      };
    }
    get textContent() { return this.childNodes.map((c) => c.textContent).join(''); }
    set textContent(val) {
      this.childNodes = [];
      if (val !== '' && val !== null && val !== undefined) this.appendChild(new MockText(String(val)));
    }
    get innerText() { return this.textContent; }
    setAttribute(k, v) {
      const str = String(v);
      this.attributes.set(k, str);
      if (k === 'id') this.id = str;
      if (k === 'class') this.className = str;
    }
    getAttribute(k) { return k === 'id' ? (this.id || null) : (this.attributes.has(k) ? this.attributes.get(k) : null); }
    hasAttribute(k) { return k === 'id' ? Boolean(this.id) : this.attributes.has(k); }
    removeAttribute(k) { this.attributes.delete(k); }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    removeEventListener() {}
    click() {
      for (const fn of (this.listeners.get('click') || [])) fn({ stopPropagation() {}, preventDefault() {}, target: this });
    }
    matchesSimple(sel) {
      const s = sel.trim();
      if (!s) return false;
      if (s.startsWith('#')) return this.id === s.slice(1);
      if (s.startsWith('.')) return this.classList.contains(s.slice(1));
      const attrMatch = /^\[([^=\]]+)(?:="([^"]*)")?\]$/.exec(s);
      if (attrMatch) {
        const [, attr, val] = attrMatch;
        if (attr === 'data-agy-role') return this.dataset.agyRole === val || this.getAttribute('data-agy-role') === val;
        if (!this.hasAttribute(attr)) return false;
        return val === undefined ? true : this.getAttribute(attr) === val;
      }
      return this.tagName === s.toUpperCase();
    }
    closest(selectorList) {
      const selectors = selectorList.split(',').map((x) => x.trim());
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (selectors.some((sel) => cur.matchesSimple(sel))) return cur;
        cur = cur.parentElement;
      }
      return null;
    }
    querySelectorAll(selector) {
      const out = [];
      const parts = selector.trim().split(/\s+/);
      const visit = (node) => {
        for (const child of node.childNodes) {
          if (child.nodeType === 1) {
            if (parts.length === 1 && child.matchesSimple(parts[0])) out.push(child);
            else if (parts.length === 2 && child.matchesSimple(parts[1]) && child.closest(parts[0])) out.push(child);
            visit(child);
          }
        }
      };
      visit(this);
      return out;
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  }

  const doc = {
    readyState: 'complete',
    title: 'Confirm Quit',
    documentElement: null,
    head: null,
    body: null,
    createElement(tag) { return new MockElement(tag, doc); },
    createElementNS(_ns, tag) { return new MockElement(tag, doc); },
    createTextNode(txt) { return new MockText(txt); },
    getElementById(id) { return doc.documentElement.querySelector(`#${id}`); },
    querySelector(sel) { return doc.documentElement.querySelector(sel); },
    querySelectorAll(sel) { return doc.documentElement.querySelectorAll(sel); },
    addEventListener() {},
    createTreeWalker(root) {
      const nodes = [];
      const collect = (n) => {
        for (const c of n.childNodes) {
          if (c.nodeType === 1 || c.nodeType === 3) nodes.push(c);
          if (c.nodeType === 1) collect(c);
        }
      };
      collect(root);
      let idx = -1;
      return { nextNode() { idx += 1; return nodes[idx] || null; } };
    },
  };

  doc.documentElement = new MockElement('html', doc);
  doc.documentElement.classList.add('dark');
  doc.head = new MockElement('head', doc);
  doc.body = new MockElement('body', doc);
  doc.body.classList.add('dark');
  doc.documentElement.appendChild(doc.head);
  doc.documentElement.appendChild(doc.body);

  const mockElectron = {
    ipcRenderer: {
      invoke: async (channel, arg) => {
        if (channel === 'agy-i18n:get-bundle') return currentBundle;
        if (channel === 'agy-i18n:set-locale') {
          currentBundle = { ...currentBundle, locale: arg };
          return currentBundle;
        }
        if (channel === 'agy-i18n:update-ui') {
          const nextUi = { ...currentBundle.ui, ...arg };
          const th = getThemeById(nextUi.theme);
          currentBundle = {
            ...currentBundle,
            ui: nextUi,
            activeTheme: {
              id: th.id,
              name: th.name,
              nameZh: th.nameZh,
              baseMode: th.baseMode,
              dockStyle: th.dockStyle,
              fxType: th.fxType,
            },
            css: buildStudioCss(nextUi),
          };
          return currentBundle;
        }
        return currentBundle;
      },
      on: (channel, fn) => { ipcListeners.set(channel, fn); },
    },
    contextBridge: {
      exposeInMainWorld: (name, api) => { if (name === '__AGY_STUDIO__') exposedApi = api; },
    },
  };

  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    requestAnimationFrame: (cb) => setTimeout(cb, 0),
    cancelAnimationFrame: (id) => clearTimeout(id),
    location: { protocol: 'https:', hostname: '127.0.0.1' },
    navigator: { platform: 'MacIntel', clipboard: { writeText: async () => {} } },
    MutationObserver: class {
      observe() {}
      disconnect() {}
      takeRecords() { takeRecordsCount += 1; return []; }
    },
    document: doc,
    innerWidth: 1280,
    innerHeight: 800,
    addEventListener: () => {},
    require: (id) => {
      if (id === 'electron') return mockElectron;
      throw new Error(`Unexpected require: ${id}`);
    },
  };
  sandbox.globalThis = sandbox;
  sandbox.top = sandbox;
  sandbox.self = sandbox;

  return { doc, sandbox, getExposedApi: () => exposedApi, getCurrentBundle: () => currentBundle, getTakeRecordsCount: () => takeRecordsCount };
}

test('preload-hook mounts bespoke theme docks, Theme Universe modal, protects editors, and switches between distinct worlds', async () => {
  const zh = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'locales', 'zh-CN.json'), 'utf8'));
  const initialUi = { ...DEFAULT_UI_CONFIG, theme: 'obsidian-gold' };
  const initialTheme = getThemeById('obsidian-gold');
  const initialBundle = {
    locale: 'zh-CN',
    config: { translateRenderer: true, injectSettingsUi: true },
    ui: initialUi,
    activeTheme: {
      id: initialTheme.id,
      name: initialTheme.name,
      nameZh: initialTheme.nameZh,
      baseMode: initialTheme.baseMode,
      dockStyle: initialTheme.dockStyle,
      fxType: initialTheme.fxType,
    },
    themes: THEMES.map((t) => ({
      id: t.id, name: t.name, nameZh: t.nameZh, badge: t.badge,
      fxTag: t.fxTag, fxTagEn: t.fxTagEn, description: t.description, descriptionZh: t.descriptionZh,
      baseMode: t.baseMode, dockStyle: t.dockStyle, fxType: t.fxType, preview: t.preview,
    })),
    css: buildStudioCss(initialUi),
    locales: [
      { code: 'en', name: 'English', nativeName: 'English' },
      { code: 'zh-CN', name: 'Simplified Chinese', nativeName: '简体中文' },
    ],
    strings: zh.strings,
    patterns: zh.patterns,
  };

  const { doc, sandbox, getExposedApi, getTakeRecordsCount } = createMockDomEnvironment(initialBundle);

  const navBtn = doc.createElement('button');
  navBtn.textContent = 'Models & Usage';
  navBtn.setAttribute('aria-label', 'Open Settings');
  doc.body.appendChild(navBtn);

  const homeGreeting = doc.createElement('div');
  homeGreeting.setAttribute('data-testid', 'home-greeting');
  const homeHeading = doc.createElement('h1');
  homeHeading.textContent = 'Hey xiatian, what should we build today?';
  homeGreeting.appendChild(homeHeading);
  doc.body.appendChild(homeGreeting);

  const monacoDiv = doc.createElement('div');
  monacoDiv.className = 'monaco-editor';
  const codeSpan = doc.createElement('span');
  codeSpan.textContent = 'Settings';
  monacoDiv.appendChild(codeSpan);
  doc.body.appendChild(monacoDiv);

  // Sample project header (initially expanded) & composer bottom toolbar
  const projHeader = doc.createElement('button');
  projHeader.setAttribute('data-testid', 'project-header');
  projHeader.setAttribute('aria-expanded', 'true');
  projHeader.textContent = 'antigravity-language';
  projHeader.addEventListener('click', () => {
    const cur = projHeader.getAttribute('aria-expanded') === 'true';
    projHeader.setAttribute('aria-expanded', cur ? 'false' : 'true');
  });
  doc.body.appendChild(projHeader);

  const quotaPanel = doc.createElement('div');
  quotaPanel.setAttribute('data-testid', 'model-quota-panel');
  quotaPanel.textContent = 'Gemini Models 5h 86% 7d 92% Claude and GPT models 5h 97% 7d 74%';
  doc.body.appendChild(quotaPanel);

  const composerToolbar = doc.createElement('div');
  composerToolbar.setAttribute('data-testid', 'input-box-bottom-toolbar');
  const sendCluster = doc.createElement('div');
  composerToolbar.appendChild(sendCluster);
  doc.body.appendChild(composerToolbar);

  const hookCode = fs.readFileSync(path.join(__dirname, '..', 'src', 'runtime', 'preload-hook.js'), 'utf8');
  vm.runInNewContext(hookCode, sandbox);
  await new Promise((r) => setTimeout(r, 35));

  // 1. Obsidian Gold bespoke skin & Floating Gold Icon Rail active
  const styleEl = doc.getElementById('agy-ui-studio-style');
  assert.ok(styleEl.textContent.includes('#080706'));
  assert.ok(getTakeRecordsCount() > 0);
  const rail = doc.getElementById('agy-next-rail');
  assert.equal(rail.getAttribute('data-dock'), 'left-gold-rail');

  // 1b. Progressive project tree collapsed expanded project & Composer Telemetry HUD mounted with Gemini + Claude/GPT
  assert.equal(projHeader.getAttribute('aria-expanded'), 'false');
  const hud = doc.getElementById('agy-composer-hud');
  assert.ok(hud, 'Composer quota & context HUD must be mounted');
  assert.ok(hud.textContent.includes('Gemini'));
  assert.ok(hud.textContent.includes('86%/92%'));
  assert.ok(hud.textContent.includes('Claude/GPT'));
  assert.ok(hud.textContent.includes('97%/74%'));
  assert.ok(hud.textContent.includes('上下文'));

  // 2. UI translated & Monaco protected
  assert.equal(navBtn.textContent, '模型与用量');
  assert.equal(homeHeading.textContent, '嗨，xiatian，今天我们构建点什么？');
  assert.equal(codeSpan.textContent, 'Settings');

  // 3. Open Theme Universe Modal (NO dark/light mode, 8 universe cards)
  const api = getExposedApi();
  api.openStudio();
  const modal = doc.querySelector('.agy-universe-modal');
  assert.ok(modal);
  assert.equal(modal.querySelectorAll('.agy-universe-card').length, THEMES.length);

  // 4. Switch to Matrix Hacker -> dock morphs to bottom-tmux with ROOT@ANTIGRAVITY tag
  await api.updateUiConfig({ theme: 'matrix-hacker' });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(rail.getAttribute('data-dock'), 'bottom-tmux');
  assert.ok(rail.textContent.includes('ROOT@ANTIGRAVITY'));
  assert.ok(styleEl.textContent.includes('#00FF66'));

  // 5. Switch to Frost Crystal -> dock morphs to left-crystal-rail & light baseMode applied automatically
  await api.updateUiConfig({ theme: 'prism-crystal' });
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(rail.getAttribute('data-dock'), 'left-crystal-rail');
  assert.equal(doc.documentElement.classList.contains('light'), true);

  // 6. Switch back to English -> reversible restoration
  await api.setLocale('en');
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(navBtn.textContent, 'Models & Usage');
  assert.equal(homeHeading.textContent, 'Hey xiatian, what should we build today?');
});
