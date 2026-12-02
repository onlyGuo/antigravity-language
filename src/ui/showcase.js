'use strict';

const fs = require('fs');
const path = require('path');
const { THEMES } = require('./themes');

/**
 * Generates a standalone interactive HTML showcase (`preview/studio-showcase.html`)
 * featuring all 7 independent bespoke theme universes, their unique dock shapes & layouts,
 * live GPU-lightweight Ambient FX particle canvas, and the 880px Theme Universe Gallery Modal.
 */
function generateShowcaseHtml() {
  const themesSrc = fs.readFileSync(path.join(__dirname, 'themes.js'), 'utf8');
  const stylesSrc = fs.readFileSync(path.join(__dirname, 'styles.js'), 'utf8');
  const bespokeThemes = THEMES.filter((t) => t.id !== 'native-original');
  const metaJson = JSON.stringify({ themes: bespokeThemes });

  return `<!doctype html>
<html lang="zh-CN" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Antigravity Theme Universe v4.0 — 7 大独立宇宙主题实时交互预览</title>
  <style id="agy-base-mock">
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { height: 100%; overflow: hidden; background: var(--shell, #030202); color: var(--foreground, #FAF3E0); font-family: var(--default-font-family, system-ui, sans-serif); }
    .agy-shell { display: flex; height: 100vh; width: 100vw; background: var(--shell); transition: padding 220ms cubic-bezier(0.16, 1, 0.3, 1); }
    .agy-inset-shell { display: flex; flex: 1; height: 100%; padding: 8px; gap: var(--card-gap, 12px); overflow: hidden; }
    [data-testid="sidebar-split"] { display: flex; flex: 1; gap: var(--card-gap, 12px); overflow: hidden; }
    .mock-sidebar-outer { width: 256px; flex-shrink: 0; display: flex; flex-direction: column; }
    .mock-sidebar-inner { flex: 1; display: flex; flex-direction: column; padding: 12px 10px; gap: 8px; background: var(--sidebar); }
    .mock-traffic { display: flex; gap: 7px; align-items: center; padding: 2px 6px 8px; }
    .mock-dot { width: 11px; height: 11px; border-radius: 999px; }
    .mock-nav-btn { padding: 8px 10px; border-radius: 10px; border: 1px solid transparent; background: transparent; color: var(--secondary-foreground); text-align: left; font-size: 12.5px; cursor: pointer; display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .mock-nav-btn:hover { background: var(--sidebar-muted); color: var(--foreground); }
    .mock-nav-btn.bg-sidebar-secondary { background: var(--sidebar-secondary); color: var(--foreground); font-weight: 700; }
    .mock-section-label { font-size: 11px; font-weight: 700; color: var(--muted-foreground); padding: 8px 8px 2px; letter-spacing: 0.05em; text-transform: uppercase; }
    .agy-sheet { flex: 1; display: flex; flex-direction: column; overflow: hidden; position: relative; }
    [data-main-content-body] { flex: 1; width: 100%; display: flex; flex-direction: column; background: var(--background); border: 1px solid var(--card-border); overflow: hidden; position: relative; }
    .mock-topbar { height: 46px; display: flex; align-items: center; justify-content: space-between; padding: 0 20px; border-bottom: 1px solid var(--border); font-size: 13px; flex-shrink: 0; }
    [data-testid="autoscroll-viewport"] { flex: 1; overflow-y: auto; padding: 22px 28px 150px; }
    .mx-auto.w-full { margin: 0 auto; width: 100%; display: flex; flex-direction: column; gap: 18px; }
    .pill-tag { padding: 4px 11px; border-radius: 999px; background: var(--secondary); color: var(--secondary-foreground); font-size: 11.5px; border: 1px solid var(--border); }
    .bg-primary-btn { background: var(--primary); color: var(--primary-foreground); border: none; padding: 6px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 700; cursor: pointer; }
    .composer-wrap { position: absolute; left: 0; right: 0; bottom: 14px; padding: 0 24px; pointer-events: none; }
    .composer-wrap .mx-auto { margin: 0 auto; pointer-events: auto; }
    .surface-composer-card { display: flex; flex-direction: column; gap: 8px; padding: 8px 10px; }
    .composer-input { width: 100%; border: none; background: transparent; color: var(--foreground); font-size: 14px; outline: none; resize: none; font-family: inherit; padding: 4px 6px; }
    .composer-bar { display: flex; align-items: center; justify-content: space-between; padding: 2px 4px; font-size: 12px; color: var(--muted-foreground); }
    pre { padding: 14px 16px; overflow-x: auto; font-family: var(--default-mono-font-family, monospace); font-size: 12.5px; line-height: 1.55; color: var(--syntax-default-fg, var(--foreground)); margin-top: 8px; }
    .agy-card > div { display: flex; align-items: center; justify-content: space-between; gap: 16px; border-bottom: 1px solid var(--border); }
    .agy-card > div:last-child { border-bottom: none; }
  </style>
  <style id="agy-ui-studio-style"></style>
</head>
<body class="dark">
  <canvas id="agy-fx-canvas"></canvas>
  <div id="agy-theme-transition"></div>
  <nav id="agy-next-rail" data-dock="top-ribbon"></nav>

  <div class="agy-shell">
    <div class="agy-inset-shell">
      <div data-testid="sidebar-split">
        <aside class="mock-sidebar-outer" id="sidebar-pane">
          <div class="mock-sidebar-inner">
            <div class="mock-traffic">
              <span class="mock-dot" style="background:#FF5F56"></span>
              <span class="mock-dot" style="background:#FFBD2E"></span>
              <span class="mock-dot" style="background:#27C93F"></span>
              <span style="margin-left:6px;font-size:12.5px;font-weight:700;">Antigravity v4.0</span>
            </div>

            <div data-testid="sidebar-navigation-items">
              <button class="mock-nav-btn" data-testid="new-conversation-button"><span>+ 新对话</span><span style="font-size:11px;opacity:0.85;">⌘N</span></button>
              <button class="mock-nav-btn" data-testid="feeds-button"><span>动态流</span></button>
              <button class="mock-nav-btn" data-testid="automations-button"><span>自动化</span></button>
              <button class="mock-nav-btn"><span>扩展与插件</span></button>
            </div>

            <div class="mock-section-label">7 大独立主题宇宙（点击即刻穿越）</div>
            <div id="sidebar-theme-list" style="display:flex;flex-direction:column;gap:5px;overflow-y:auto;" data-testid="conversation-list-sidebar"></div>
          </div>
        </aside>

        <main class="agy-sheet" data-sheet-inset="true">
          <div data-main-content-body="true">
            <header class="mock-topbar">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <strong style="color:var(--foreground);font-size:13.5px;" id="active-status-title">黑金奢华 · Obsidian &amp; Liquid Gold</strong>
                <span class="pill-tag" id="active-fx-badge">✨ 流动金箔 · 顶置鎏金缎带坞</span>
              </div>
              <div style="display:flex;gap:8px;align-items:center;">
                <button type="button" class="pill-tag" style="cursor:pointer;" id="toggle-fx-btn">✨ 动态粒子：开启</button>
                <button type="button" class="bg-primary-btn" id="open-modal-btn">✦ 主题宇宙画廊</button>
              </div>
            </header>

            <div data-testid="autoscroll-viewport">
              <div class="mx-auto w-full">
                <div data-testid="home-greeting" style="display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:4px;">
                  <h1 style="font-size:1.95rem;">嗨，xiatian，今天我们构建点什么？</h1>
                  <div id="agy-home-launchpad">
                    <div class="agy-home-modebar" id="home-modebar"></div>
                    <div class="agy-launchpad-grid">
                      <button class="agy-launchpad-card" data-cmd="/plan ">
                        <div class="agy-launchpad-icon"><svg viewBox="0 0 24 24"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><path d="M9 3h6v4H9z"/></svg></div>
                        <div><div class="agy-launchpad-title"><span>架构规划</span><span class="agy-launchpad-cmd">/plan</span></div><div class="agy-launchpad-desc">先拆解步骤对齐蓝图，再稳健执行复杂改动</div></div>
                      </button>
                      <button class="agy-launchpad-card" data-cmd="/boost ">
                        <div class="agy-launchpad-icon"><svg viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></div>
                        <div><div class="agy-launchpad-title"><span>深度攻坚</span><span class="agy-launchpad-cmd">/boost</span></div><div class="agy-launchpad-desc">多视角深度推理、架构推演与严密验证</div></div>
                      </button>
                      <button class="agy-launchpad-card" data-cmd="/goal ">
                        <div class="agy-launchpad-icon"><svg viewBox="0 0 24 24"><path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"/><path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg></div>
                        <div><div class="agy-launchpad-title"><span>无人值守目标</span><span class="agy-launchpad-cmd">/goal</span></div><div class="agy-launchpad-desc">持续自主推进与自检闭环，直至彻底达成目标</div></div>
                      </button>
                      <button class="agy-launchpad-card" data-cmd="/teamwork ">
                        <div class="agy-launchpad-icon"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg></div>
                        <div><div class="agy-launchpad-title"><span>多智能体协作</span><span class="agy-launchpad-cmd">/teamwork</span></div><div class="agy-launchpad-desc">组建智能体团队并行分工处理大型工程任务</div></div>
                      </button>
                    </div>
                  </div>
                </div>

                <div style="display:flex;justify-content:flex-end;">
                  <div data-testid="user-message-bubble" style="max-width:78%;font-size:14px;line-height:1.6;">
                    不要统一模板，不要明暗切换！我要每一款主题都是完全独立的风格、布局、导航与动态特效！
                  </div>
                </div>

                <div data-testid="agent-response" style="display:flex;flex-direction:column;gap:10px;">
                  <div data-testid="thinking-collapsible-trigger" style="display:inline-flex;align-items:center;gap:6px;width:fit-content;font-size:12px;color:var(--muted-foreground);">
                    <span>✦ Theme Universe v4.0 已就绪 · 点击左侧任意主题体验完全不同的布局与实时粒子动效</span>
                  </div>
                  <p style="font-size:14.5px;color:var(--foreground);">
                    每一款主题均拥有<strong>完全独立的窗体布局、导航形态（顶置鎏金缎带 / 底部水晶坞 / 左侧朱红仪仗柱 / 底部 tmux 黑客栏 / 斜切赛博机甲轨 / 底部星际轨道胶囊 / 左侧樱色画廊轨）</strong>与<strong>实时动态粒子引擎</strong>：
                  </p>
                  <pre><span style="color:var(--syntax-comment,#64748B)"># 零文件修改启动 Antigravity 主题宇宙 v4.0</span>
node bin/cli.js launch --lang zh-CN --theme obsidian-gold --restart</pre>

                  <div class="max-w-2xl" style="margin-top:6px;">
                    <h2 style="margin-bottom:10px;">模型与用量</h2>
                    <div class="agy-card">
                      <div>
                        <div>
                          <div style="font-weight:600;font-size:14px;">当前套餐：Google AI Pro</div>
                          <div style="font-size:12.5px;color:var(--muted-foreground);margin-top:2px;">开启后，当模型配额耗尽时将优先使用您的可用 AI 额度。</div>
                        </div>
                        <button class="bg-primary-btn">查看消费记录</button>
                      </div>
                      <div>
                        <div>
                          <div style="font-weight:600;font-size:14px;">主控模型 (Orchestrator)</div>
                          <div style="font-size:12.5px;color:var(--muted-foreground);margin-top:2px;">负责制定全局方案与架构审查，搭配高速执行模型。</div>
                        </div>
                        <span class="pill-tag">Gemini 4 Neon · High</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="composer-wrap" data-testid="agent-input-box">
              <div class="mx-auto">
                <div class="surface-composer">
                  <div class="surface-composer-card">
                    <textarea id="composer-box" class="composer-input" rows="2" placeholder="输入任何问题，@ 引用上下文，点击不同主题感受截然不同的布局与动效..."></textarea>
                    <div class="composer-bar" data-testid="input-box-bottom-toolbar">
                      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                        <span class="pill-tag">Gemini 4 Neon Medium</span>
                        <span id="agy-composer-hud"><span class="agy-hud-metric"><span>Gemini </span><span class="agy-hud-val">86%/92%</span></span><span class="agy-hud-sep">·</span><span class="agy-hud-metric"><span>Claude/GPT </span><span class="agy-hud-val">97%/74%</span></span><span class="agy-hud-sep">·</span><span class="agy-hud-metric"><span>上下文 </span><span class="agy-hud-val">18%</span></span></span>
                      </div>
                      <div data-testid="chat-composer-send-wrapper">
                        <button class="bg-primary-btn">发送 ↵</button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  </div>

  <div class="agy-studio-backdrop" id="backdrop">
    <div class="agy-universe-modal" onclick="event.stopPropagation()">
      <div class="agy-bento-header">
        <div>
          <div style="font-size:16px;font-weight:700;">✦ Antigravity 主题宇宙画廊 (v4.0)</div>
          <div style="font-size:12px;color:var(--muted-foreground);margin-top:2px;">每款主题都是独立设计的视觉世界、专属布局骨架与动态粒子特效</div>
        </div>
        <button id="close-modal" style="width:30px;height:30px;border-radius:999px;border:1px solid var(--border);background:var(--background);color:var(--foreground);cursor:pointer;">✕</button>
      </div>
      <div class="agy-bento-body">
        <div class="agy-universe-grid" id="modal-theme-grid"></div>
      </div>
      <div class="agy-bento-footer">
        <span>快捷键：⌘⌥U 主题宇宙 · ⌘⌥Z 禅意专注</span>
        <span>7 Bespoke Independent Worlds · 120fps Zero-Lag</span>
      </div>
    </div>
  </div>

  <div class="agy-studio-toast" id="toast"></div>

  <script>
    const __mods = {};
    (function(module, exports) {
${themesSrc}
      __mods['./themes'] = module.exports;
    })({ exports: {} }, {});
    (function(module, exports, require) {
${stylesSrc}
      __mods['./styles'] = module.exports;
    })({ exports: {} }, {}, (id) => __mods[id]);

    const { buildStudioCss } = __mods['./styles'];
    const DATA = ${metaJson};
    let state = { theme: 'obsidian-gold', fx: true, sidebarOpen: true };
    let toastTimer = null;

    // Live Ambient FX Engine
    const canvas = document.getElementById('agy-fx-canvas');
    const ctx = canvas.getContext('2d');
    let fxParticles = [];
    let fxCols = [];
    let fxType = 'gold-dust';
    let lastT = 0;

    function initFx(type) {
      fxType = type;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      fxParticles = [];
      fxCols = [];
      if (type === 'matrix-rain') {
        const count = Math.min(34, Math.ceil(canvas.width / 24));
        for (let i = 0; i < count; i++) fxCols.push({ x: i * 24 + 6, y: Math.random() * canvas.height, s: 3 + Math.random() * 5 });
        return;
      }
      const n = type === 'starfield' ? 42 : 22;
      for (let i = 0; i < n; i++) {
        fxParticles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: 1.5 + Math.random() * (type === 'crystal-prism' ? 9 : type === 'sakura-petals' ? 6 : 2.6),
          vx: (Math.random() - 0.5) * (type === 'cyber-sparks' ? 2.2 : 0.45),
          vy: type === 'crimson-sparks' ? -(0.45 + Math.random() * 0.9) : type === 'sakura-petals' ? (0.45 + Math.random() * 0.7) : type === 'gold-dust' ? -(0.2 + Math.random() * 0.45) : (Math.random() - 0.5) * 0.35,
          a: 0.3 + Math.random() * 0.55,
          rot: Math.random() * 6.28,
          vrot: (Math.random() - 0.5) * 0.03,
          hue: i % 3 === 0 ? '#38BDF8' : i % 3 === 1 ? '#A855F7' : '#EC4899',
        });
      }
    }

    const MCHARS = '01アイウエオカキクケコABCDEF98';
    function loopFx(now) {
      requestAnimationFrame(loopFx);
      if (!state.fx || now - lastT < 38) return;
      lastT = now;
      const w = canvas.width, h = canvas.height;
      if (fxType === 'matrix-rain') {
        ctx.fillStyle = 'rgba(1,5,2,0.22)';
        ctx.fillRect(0, 0, w, h);
        ctx.font = '12px monospace';
        for (const c of fxCols) {
          ctx.fillStyle = Math.random() > 0.85 ? 'rgba(0,240,255,0.38)' : 'rgba(0,255,102,0.24)';
          ctx.fillText(MCHARS[(Math.random() * MCHARS.length) | 0], c.x, c.y);
          c.y += c.s * 3;
          if (c.y > h + 20) c.y = -20;
        }
        return;
      }
      ctx.clearRect(0, 0, w, h);
      for (const p of fxParticles) {
        p.x += p.vx; p.y += p.vy; p.rot += p.vrot;
        if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;
        if (fxType === 'gold-dust') {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fillStyle = 'rgba(245,208,97,' + (p.a * 0.45) + ')'; ctx.fill();
        } else if (fxType === 'crimson-sparks') {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fillStyle = p.r > 2.6 ? 'rgba(253,224,71,' + (p.a * 0.55) + ')' : 'rgba(239,68,68,' + (p.a * 0.45) + ')'; ctx.fill();
        } else if (fxType === 'crystal-prism') {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(p.r * 0.7, 0); ctx.lineTo(0, p.r); ctx.lineTo(-p.r * 0.7, 0); ctx.closePath();
          ctx.strokeStyle = p.hue; ctx.globalAlpha = 0.25; ctx.lineWidth = 1.2; ctx.stroke(); ctx.restore();
        } else if (fxType === 'cyber-sparks') {
          ctx.strokeStyle = p.r > 2.5 ? 'rgba(0,240,255,0.38)' : 'rgba(255,0,127,0.38)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 8, p.y - p.vy * 8); ctx.stroke();
        } else if (fxType === 'starfield') {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.7, 0, 6.28); ctx.fillStyle = 'rgba(224,231,255,' + (p.a * 0.55) + ')'; ctx.fill();
        } else if (fxType === 'sakura-petals') {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.52, 0, 0, 6.28); ctx.fillStyle = 'rgba(253,164,175,' + (p.a * 0.45) + ')'; ctx.fill(); ctx.restore();
        }
      }
    }
    requestAnimationFrame(loopFx);
    window.addEventListener('resize', () => initFx(fxType));

    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = '✦  ' + msg;
      t.setAttribute('data-show', 'true');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => t.setAttribute('data-show', 'false'), 1500);
    }

    function flashTransition() {
      const el = document.getElementById('agy-theme-transition');
      el.removeAttribute('data-flash');
      setTimeout(() => el.setAttribute('data-flash', 'true'), 10);
    }

    function renderDock(th) {
      const rail = document.getElementById('agy-next-rail');
      rail.setAttribute('data-dock', th.dockStyle);
      const isTmux = th.dockStyle === 'bottom-tmux';
      rail.innerHTML =
        (isTmux ? '<span class="agy-rail-tmux-tag">ROOT@ANTIGRAVITY</span>' : '') +
        '<button class="agy-rail-btn" data-primary="true" id="r-new">' + (isTmux ? '[+NEW]' : '<svg viewBox="0 0 24 24"><path d="M12 5v14"/><path d="M5 12h14"/></svg>') + '</button>' +
        '<button class="agy-rail-btn" id="r-side">' + (isTmux ? '[NAV]' : '<svg viewBox="0 0 24 24"><path d="M3 4h18v16H3z"/><path d="M9 4v16"/></svg>') + '</button>' +
        '<div class="agy-rail-spacer"></div>' +
        '<button class="agy-rail-btn" id="r-next">' + (isTmux ? '[NEXT-THEME]' : '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"/></svg>') + '</button>' +
        '<button class="agy-rail-btn" data-jewel="true" id="r-gal">' + (isTmux ? '[✦ UNIVERSE]' : '<svg viewBox="0 0 24 24"><path d="M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4L12 3z"/></svg>') + '</button>';
      document.getElementById('r-new').onclick = () => document.getElementById('composer-box').focus();
      document.getElementById('r-side').onclick = () => { state.sidebarOpen = !state.sidebarOpen; render(false); };
      document.getElementById('r-next').onclick = () => {
        const i = DATA.themes.findIndex(x => x.id === state.theme);
        selectTheme(DATA.themes[(i + 1) % DATA.themes.length].id);
      };
      document.getElementById('r-gal').onclick = () => setModal(true);
    }

    function selectTheme(id) {
      state.theme = id;
      flashTransition();
      render(true);
      const th = DATA.themes.find(x => x.id === id);
      showToast(th.nameZh + ' · ' + th.badge);
    }

    function render(reinitFx) {
      const th = DATA.themes.find(x => x.id === state.theme);
      const css = buildStudioCss({ enabled: true, theme: state.theme, fxEnabled: state.fx });
      document.getElementById('agy-ui-studio-style').textContent = css;
      const isDark = th.baseMode !== 'light';
      document.documentElement.classList.toggle('dark', isDark);
      document.body.classList.toggle('dark', isDark);
      document.getElementById('sidebar-pane').style.display = state.sidebarOpen ? 'flex' : 'none';
      document.getElementById('active-status-title').textContent = th.nameZh + ' · ' + th.name;
      document.getElementById('active-fx-badge').textContent = th.fxTag;
      document.getElementById('toggle-fx-btn').textContent = state.fx ? '✨ 动态粒子：开启' : '✨ 动态粒子：关闭';
      renderDock(th);
      if (reinitFx) initFx(th.fxType);

      const sList = document.getElementById('sidebar-theme-list');
      const hBar = document.getElementById('home-modebar');
      const mGrid = document.getElementById('modal-theme-grid');
      sList.textContent = ''; hBar.textContent = ''; mGrid.textContent = '';
      for (const t of DATA.themes) {
        const sb = document.createElement('button');
        sb.className = 'mock-nav-btn' + (state.theme === t.id ? ' bg-sidebar-secondary' : '');
        sb.innerHTML = '<span>' + t.nameZh + '</span><span style="width:10px;height:10px;border-radius:99px;background:' + t.preview.primary + '"></span>';
        sb.onclick = () => selectTheme(t.id);
        sList.appendChild(sb);

        const hp = document.createElement('button');
        hp.className = 'agy-home-mode-pill';
        hp.setAttribute('data-active', state.theme === t.id ? 'true' : 'false');
        hp.textContent = t.nameZh;
        hp.onclick = () => selectTheme(t.id);
        hBar.appendChild(hp);

        const card = document.createElement('button');
        card.className = 'agy-universe-card';
        card.setAttribute('data-active', state.theme === t.id ? 'true' : 'false');
        card.innerHTML = '<div class="agy-mini-world" style="background:' + t.preview.shell + ';display:flex;align-items:center;justify-content:center;"><span style="width:60%;height:54%;border-radius:6px;background:' + t.preview.bg + ';border:2px solid ' + t.preview.primary + ';"></span></div><div style="flex:1"><div style="font-size:14px;font-weight:700;color:var(--foreground)">' + (state.theme === t.id ? '✓ ' : '') + t.nameZh + '</div><div style="font-size:11px;font-weight:600;color:var(--primary);margin:2px 0">' + t.fxTag + '</div><div style="font-size:11px;color:var(--muted-foreground)">' + t.descriptionZh + '</div></div>';
        card.onclick = () => selectTheme(t.id);
        mGrid.appendChild(card);
      }
    }

    const setModal = (open) => document.getElementById('backdrop').setAttribute('data-open', open ? 'true' : 'false');
    document.getElementById('open-modal-btn').onclick = () => setModal(true);
    document.getElementById('close-modal').onclick = () => setModal(false);
    document.getElementById('backdrop').onclick = () => setModal(false);
    document.getElementById('toggle-fx-btn').onclick = () => { state.fx = !state.fx; render(false); };
    document.querySelectorAll('.agy-launchpad-card').forEach(btn => {
      btn.onclick = () => { document.getElementById('composer-box').value = btn.dataset.cmd; document.getElementById('composer-box').focus(); };
    });
    render(true);
  </script>
</body>
</html>
`;
}

function writeShowcaseFile(outPath = path.resolve(__dirname, '..', '..', 'preview', 'studio-showcase.html')) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const html = generateShowcaseHtml();
  fs.writeFileSync(outPath, html, 'utf8');
  return { outPath, bytes: Buffer.byteLength(html, 'utf8') };
}

module.exports = {
  generateShowcaseHtml,
  writeShowcaseFile,
};
