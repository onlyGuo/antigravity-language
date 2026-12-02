'use strict';

/**
 * Antigravity Theme Universe v4.0 — 7 Independent Bespoke Theme Worlds,
 * Live GPU-Lightweight Ambient FX Canvas Engine, Per-Theme Custom Docks,
 * Smooth Theme-Switch Transitions & 120fps Reversible i18n.
 *
 * Runs inside Electron's sandboxed preload context (Trusted-Types safe, zero innerHTML).
 */
;(() => {
  if (globalThis.__AGY_I18N_PRELOAD_INSTALLED__) return;
  globalThis.__AGY_I18N_PRELOAD_INSTALLED__ = true;

  const g = globalThis;
  const loc = g.location;
  const proto = loc && loc.protocol;
  const host = loc && loc.hostname;
  const isHubOrigin = !loc || (
    (proto === 'https:' || proto === 'http:') &&
    (host === '127.0.0.1' || host === 'localhost')
  ) || proto === 'data:' || proto === 'file:';
  if (!isHubOrigin || (g.top && g.self && g.top !== g.self)) {
    return;
  }

  let electronMod;
  try {
    electronMod = require('electron');
  } catch {
    return;
  }
  const ipc = electronMod && electronMod.ipcRenderer;
  const ctxBridge = electronMod && electronMod.contextBridge;
  if (!ipc) return;

  const UI_STRINGS = {
    'zh-CN': {
      studioTitle: 'Antigravity 主题宇宙画廊',
      studioSub: '每一款主题均拥有独立布局、专属导航形态与实时动态粒子交互',
      secLang: '界面显示语言',
      secMotion: '动效与视觉微调',
      fxToggle: '实时动态粒子与光效 (Ambient FX)',
      progressiveProjects: '项目列表渐进式折叠（默认收起）',
      telemetryHud: '输入框底部 5h/7d 额度与上下文 HUD',
      homeLaunchpad: '新对话主页快捷指令启动台',
      codeCopy: '代码块右上角悬浮复制按钮',
      scaleLabel: '全局字号缩放',
      shortcutsHint: '快捷键：⌘⌥U 主题宇宙 · ⌘⌥Z 禅意专注模式',
      resetBtn: '恢复默认黑金主题',
      copyCode: '复制',
      copiedCode: '已复制 ✓',
      prevTurnTitle: '向上滚动',
      bottomTitle: '回到底部',
      openStudioBtn: '✦ 切换主题宇宙',
      railNew: '新建对话',
      railAuto: '自动化任务',
      railCustom: '个性化扩展与插件',
      railSearch: '搜索对话',
      railSidebar: '展开 / 折叠项目栏',
      railAux: '右侧产物面板',
      railTerm: '底部终端',
      railTheme: '一键穿越下一个主题宇宙',
      railFx: '开启 / 关闭动态粒子特效',
      railZen: '禅意专注模式 (⌘⌥Z)',
      railLang: '中 / 英双语秒切',
      railStudio: '打开主题宇宙画廊 (⌘⌥U)',
      railSettings: '系统设置',
      lpPlanTitle: '架构规划',
      lpPlanDesc: '先拆解步骤对齐蓝图，再稳健执行复杂改动',
      lpBoostTitle: '深度攻坚',
      lpBoostDesc: '多视角深度推理、架构推演与严密验证',
      lpGoalTitle: '无人值守目标',
      lpGoalDesc: '持续自主推进与自检闭环，直至彻底达成目标',
      lpTeamTitle: '多智能体协作',
      lpTeamDesc: '组建智能体团队并行分工处理大型工程任务',
    },
    'zh-TW': {
      studioTitle: 'Antigravity 主題宇宙畫廊',
      studioSub: '每款主題皆擁有獨立佈局、專屬導航形態與即時動態粒子特效',
      secLang: '介面顯示語言',
      secMotion: '動效與視覺微調',
      fxToggle: '即時動態粒子與光效 (Ambient FX)',
      homeLaunchpad: '新對話首頁快捷啟動台',
      codeCopy: '程式碼右上角懸浮拷貝按鈕',
      scaleLabel: '全域字級縮放',
      shortcutsHint: '快速鍵：⌘⌥U 主題宇宙 · ⌘⌥Z 專注模式',
      resetBtn: '恢復預設黑金主題',
      copyCode: '拷貝',
      copiedCode: '已拷貝 ✓',
      prevTurnTitle: '向上捲動',
      bottomTitle: '回到底部',
      openStudioBtn: '✦ 切換主題宇宙',
      railNew: '新對話',
      railSearch: '搜尋對話',
      railSidebar: '展開 / 摺疊側邊欄',
      railAux: '右側產物面板',
      railTerm: '底部終端機',
      railTheme: '切換下一個主題宇宙',
      railFx: '開關動態粒子特效',
      railZen: '禪意專注模式 (⌘⌥Z)',
      railLang: '中 / 英雙語切換',
      railStudio: '開啟主題宇宙畫廊 (⌘⌥U)',
      railSettings: '系統設定',
      lpPlanTitle: '架構規劃',
      lpPlanDesc: '拆解步驟對齊藍圖後再穩健執行',
      lpBoostTitle: '深度攻堅',
      lpBoostDesc: '多視角深度推理與嚴密驗證',
      lpGoalTitle: '持續達成目標',
      lpGoalDesc: '長時自主推進直到目標徹底完成',
      lpTeamTitle: '多代理協作',
      lpTeamDesc: '組建團隊平行分工處理大型專案',
    },
    ja: {
      studioTitle: 'Antigravity テーマユニバース',
      studioSub: 'それぞれ独立したレイアウト・ドック形状・ライブ粒子エフェクトを搭載',
      secLang: '表示言語',
      secMotion: 'モーションと表示調整',
      fxToggle: 'ライブ粒子エフェクト (Ambient FX)',
      homeLaunchpad: 'ホーム画面クイック起動台',
      codeCopy: 'コードブロックのコピーボタン',
      scaleLabel: 'フォント倍率',
      shortcutsHint: '⌘⌥U テーマ画廊 · ⌘⌥Z 集中モード',
      resetBtn: '初期テーマに戻す',
      copyCode: 'コピー',
      copiedCode: '完了 ✓',
      prevTurnTitle: '上へスクロール',
      bottomTitle: '最下部へ',
      openStudioBtn: '✦ テーマ切替',
      railNew: '新しい会話',
      railSearch: '会話を検索',
      railSidebar: 'サイドバー切替',
      railAux: 'サイドパネル切替',
      railTerm: 'ターミナル切替',
      railTheme: '次のテーマへ切替',
      railFx: '粒子エフェクト切替',
      railZen: '集中モード (⌘⌥Z)',
      railLang: '言語切替',
      railStudio: 'テーマ画廊を開く (⌘⌥U)',
      railSettings: '設定',
      lpPlanTitle: 'プラン作成',
      lpPlanDesc: '実装前にステップバイステップの計画を策定',
      lpBoostTitle: 'ディープ推論',
      lpBoostDesc: '多角的な視点と厳密な検証で難題を解決',
      lpGoalTitle: '自律ゴール達成',
      lpGoalDesc: '目標が完全に達成されるまで自律的に継続',
      lpTeamTitle: 'チームワーク',
      lpTeamDesc: '複数エージェントの並列協調で大規模開発',
    },
    en: {
      studioTitle: 'Antigravity Theme Universe',
      studioSub: 'Every theme is a completely bespoke world with its own layout, dock & live motion FX',
      secLang: 'Display Language',
      secMotion: 'Motion & Visual Tuning',
      fxToggle: 'Live Ambient Particle FX',
      homeLaunchpad: 'Home Workflow Launchpad',
      codeCopy: 'Code Block Copy Button',
      scaleLabel: 'Font Scale',
      shortcutsHint: '⌘⌥U Theme Universe · ⌘⌥Z Zen Mode',
      resetBtn: 'Reset Default Theme',
      copyCode: 'Copy',
      copiedCode: 'Copied ✓',
      prevTurnTitle: 'Scroll up',
      bottomTitle: 'Scroll to bottom',
      openStudioBtn: '✦ Theme Universe',
      railNew: 'New Conversation',
      railSearch: 'Search Conversations',
      railSidebar: 'Toggle Sidebar',
      railAux: 'Toggle Side Panel',
      railTerm: 'Toggle Terminal',
      railTheme: 'Cycle Next Bespoke Theme',
      railFx: 'Toggle Ambient Particle FX',
      railZen: 'Zen Focus Mode (⌘⌥Z)',
      railLang: 'Switch Language (zh-CN ↔ EN)',
      railStudio: 'Open Theme Universe Gallery (⌘⌥U)',
      railSettings: 'Settings',
      lpPlanTitle: 'Architecture Plan',
      lpPlanDesc: 'Design a clear step-by-step blueprint before coding',
      lpBoostTitle: 'Deep Boost',
      lpBoostDesc: 'Multi-perspective reasoning and rigorous verification',
      lpGoalTitle: 'Autonomous Goal',
      lpGoalDesc: 'Run thoroughly until the entire objective is complete',
      lpTeamTitle: 'Agent Teamwork',
      lpTeamDesc: 'Coordinate autonomous specialist agents in parallel',
    },
  };

  let bundle = {
    locale: 'en',
    config: { translateRenderer: true, injectSettingsUi: true },
    ui: {
      enabled: true,
      theme: 'obsidian-gold',
      fxEnabled: true,
      fontScale: 1.0,
      homeLaunchpad: true,
      codeBlockEnhancer: true,
      quickScrollNav: true,
      zenMode: false,
      customCss: '',
    },
    activeTheme: {
      id: 'obsidian-gold',
      name: 'Obsidian & Liquid Gold',
      nameZh: '黑金奢华',
      baseMode: 'dark',
      dockStyle: 'top-ribbon',
      fxType: 'gold-dust',
    },
    themes: [],
    css: '',
    locales: [{ code: 'en', name: 'English', nativeName: 'English' }],
    strings: {},
    patterns: [],
  };
  let compiledPatterns = [];

  const getUiText = () => {
    const code = bundle.locale || 'en';
    if (UI_STRINGS[code]) return UI_STRINGS[code];
    if (code.startsWith('zh-TW') || code.startsWith('zh-HK')) return UI_STRINGS['zh-TW'];
    if (code.startsWith('zh')) return UI_STRINGS['zh-CN'];
    if (code.startsWith('ja')) return UI_STRINGS.ja;
    return UI_STRINGS.en;
  };

  const clearChildren = (el) => {
    while (el && el.firstChild) el.removeChild(el.firstChild);
  };

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const createSvgIcon = (doc, paths) => {
    if (typeof doc.createElementNS !== 'function') {
      const fallback = doc.createElement('span');
      fallback.textContent = '✦';
      return fallback;
    }
    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    for (const d of paths) {
      const p = doc.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    }
    return svg;
  };

  const compilePatterns = (list) => {
    if (!Array.isArray(list)) return [];
    const out = [];
    for (const item of list) {
      if (!item || typeof item.match !== 'string' || typeof item.replace !== 'string') continue;
      try {
        out.push({ regex: new RegExp(item.match, item.flags || ''), replace: item.replace });
      } catch {}
    }
    return out;
  };

  const translateText = (input) => {
    if (bundle.locale === 'en' || typeof input !== 'string' || !input) return input;
    const dict = bundle.strings;
    if (dict && Object.prototype.hasOwnProperty.call(dict, input) && dict[input]) {
      return dict[input];
    }
    const trimmed = input.trim();
    if (!trimmed) return input;
    const leadLen = input.indexOf(trimmed);
    const lead = input.slice(0, leadLen);
    const tail = input.slice(leadLen + trimmed.length);
    if (dict && Object.prototype.hasOwnProperty.call(dict, trimmed) && dict[trimmed]) {
      return lead + dict[trimmed] + tail;
    }
    if (dict && trimmed.endsWith(':') && trimmed.length > 1) {
      const base = trimmed.slice(0, -1).trim();
      if (Object.prototype.hasOwnProperty.call(dict, base) && dict[base]) {
        return lead + dict[base] + ':' + tail;
      }
    }
    for (const pat of compiledPatterns) {
      if (pat.regex.test(trimmed)) {
        const replaced = trimmed.replace(pat.regex, pat.replace);
        if (replaced !== trimmed) {
          return lead + replaced + tail;
        }
      }
    }
    return input;
  };

  // =========================================================================
  // 1. Live Atmospheric Backdrop Canvas (#agy-bg-canvas) + Foreground FX (#agy-fx-canvas)
  //    100% CSP-immune (zero data:image/svg+xml CSS dependencies!)
  // =========================================================================
  let bgCanvas = null;
  let fxCanvas = null;
  let fxRafId = null;
  let fxActiveType = 'none';
  let fxParticles = [];
  let fxMatrixCols = [];
  let fxRainDrops = [];
  let fxFireworks = [];
  let fxLastFrame = 0;
  let loadedBgUri = null;
  let loadedBgImg = null;
  let loadedBgReady = false;

  let bgImageLayer = null;
  let lastStaticBackdropDraw = 0;

  // Wallpapers live on a plain fixed CSS layer (not a canvas), so they never vanish
  // when the window moves between displays / DPR changes / GPU context resets.
  const ensureBgImageLoaded = (uri) => {
    if (!g.document || !g.document.body) return;
    if (!bgImageLayer) {
      bgImageLayer = g.document.createElement('div');
      bgImageLayer.id = 'agy-bg-image';
      bgImageLayer.setAttribute('data-agy-i18n-skip', 'true');
      g.document.body.insertBefore(bgImageLayer, g.document.body.firstChild);
    }
    if (uri === loadedBgUri) return;
    loadedBgUri = uri || null;
    loadedBgReady = Boolean(uri);
    loadedBgImg = null;
    bgImageLayer.style.backgroundImage = uri ? `url("${uri}")` : 'none';
    bgImageLayer.style.display = uri ? 'block' : 'none';
    if (bgCanvas && typeof bgCanvas.getContext === 'function') {
      const bctx = bgCanvas.getContext('2d');
      if (bctx) drawBackdropFrame(bctx, fxActiveType, bgCanvas.width, bgCanvas.height, 0);
    }
  };

  const drawCoverImage = (bctx, img, w, h) => {
    const iw = img.naturalWidth || img.width || 1600;
    const ih = img.naturalHeight || img.height || 900;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    bctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
  };

  const stopAmbientFx = () => {
    if (fxRafId !== null && typeof g.cancelAnimationFrame === 'function') {
      g.cancelAnimationFrame(fxRafId);
    }
    fxRafId = null;
    fxActiveType = 'none';
    if (bgCanvas) bgCanvas.style.display = 'none';
    if (fxCanvas) fxCanvas.style.display = 'none';
    if (bgImageLayer) bgImageLayer.style.display = 'none';
    loadedBgUri = null;
    loadedBgReady = false;
  };

  const drawBackdropFrame = (bctx, type, w, h, tSec) => {
    bctx.clearRect(0, 0, w, h);

    // A wallpaper image is shown by the fixed #agy-bg-image layer; keep this canvas transparent.
    if (loadedBgReady) {
      return;
    }

    if (type === 'heritage-rays') {
      const hg = bctx.createRadialGradient(w * 0.5, h * 0.12, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      hg.addColorStop(0, '#7F1D1D');
      hg.addColorStop(0.45, '#3B080C');
      hg.addColorStop(1, '#190304');
      bctx.fillStyle = hg;
      bctx.fillRect(0, 0, w, h);
      // Radiant ceremonial golden sunburst rays from top center
      bctx.save();
      bctx.translate(w * 0.5, -40);
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI;
        bctx.beginPath();
        bctx.moveTo(0, 0);
        bctx.lineTo(Math.cos(ang) * w, Math.sin(ang) * h * 1.4);
        bctx.lineTo(Math.cos(ang + 0.06) * w, Math.sin(ang + 0.06) * h * 1.4);
        bctx.closePath();
        bctx.fillStyle = 'rgba(250, 204, 21, 0.045)';
        bctx.fill();
      }
      bctx.restore();
      // Flowing crimson-gold silk ribbon across lower third
      bctx.save();
      bctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const ph = tSec * 0.3 + i * 0.7;
        bctx.beginPath();
        bctx.moveTo(0, h * (0.76 - i * 0.03));
        bctx.bezierCurveTo(w * 0.33, h * (0.62 + Math.sin(ph) * 0.05), w * 0.66, h * (0.86 - Math.cos(ph) * 0.05), w, h * (0.68 - i * 0.03));
        bctx.strokeStyle = i === 0 ? 'rgba(234, 179, 8, 0.24)' : 'rgba(220, 38, 38, 0.22)';
        bctx.lineWidth = i === 0 ? 4 : 18 - i * 3;
        bctx.stroke();
      }
      bctx.restore();
      return;
    }

    if (type === 'gold-dust') {
      // Obsidian & Liquid Gold — Flowing luminous 24K golden silk waves + constellation mesh (Image 3)
      const bgGrad = bctx.createRadialGradient(w * 0.55, h * 0.42, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      bgGrad.addColorStop(0, '#1B140A');
      bgGrad.addColorStop(0.55, '#0B0805');
      bgGrad.addColorStop(1, '#040302');
      bctx.fillStyle = bgGrad;
      bctx.fillRect(0, 0, w, h);

      // Subtle geometric constellation in upper-right
      const nodes = [
        [w * 0.76, h * 0.14], [w * 0.86, h * 0.19], [w * 0.94, h * 0.11],
        [w * 0.89, h * 0.34], [w * 0.81, h * 0.29], [w * 0.96, h * 0.27],
      ];
      bctx.strokeStyle = 'rgba(245, 208, 97, 0.16)';
      bctx.lineWidth = 1;
      bctx.beginPath();
      const edges = [[0, 1], [1, 2], [1, 3], [0, 4], [4, 3], [2, 5], [3, 5]];
      for (const [a, b] of edges) {
        bctx.moveTo(nodes[a][0], nodes[a][1]);
        bctx.lineTo(nodes[b][0], nodes[b][1]);
      }
      bctx.stroke();
      bctx.fillStyle = 'rgba(253, 224, 141, 0.55)';
      for (const [nx, ny] of nodes) {
        bctx.beginPath();
        bctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
        bctx.fill();
      }

      // 7 smooth flowing quadratic-curve golden silk ribbons across the screen
      bctx.save();
      bctx.globalCompositeOperation = 'lighter';
      bctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const phase = tSec * 0.34 + i * 0.62;
        const baseY = h * (0.72 - i * 0.042);
        const grad = bctx.createLinearGradient(0, baseY + 120, w, baseY - 220);
        grad.addColorStop(0, 'rgba(184, 134, 11, 0.03)');
        grad.addColorStop(0.28, `rgba(245, 208, 97, ${(0.20 - i * 0.02).toFixed(3)})`);
        grad.addColorStop(0.62, `rgba(253, 230, 138, ${(0.26 - i * 0.022).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(212, 175, 55, 0.04)');

        const pts = [];
        const steps = 10;
        for (let s = 0; s <= steps; s++) {
          const px = (w + 100) * (s / steps) - 50;
          const diagLift = (s / steps) * h * 0.38;
          const wave = Math.sin(phase + s * 0.65) * (34 + i * 6) + Math.cos(phase * 0.65 - s * 0.42) * 16;
          pts.push([px, baseY - diagLift + wave]);
        }
        bctx.beginPath();
        bctx.moveTo(pts[0][0], pts[0][1]);
        for (let s = 1; s < pts.length - 1; s++) {
          const xc = (pts[s][0] + pts[s + 1][0]) * 0.5;
          const yc = (pts[s][1] + pts[s + 1][1]) * 0.5;
          bctx.quadraticCurveTo(pts[s][0], pts[s][1], xc, yc);
        }
        const last = pts[pts.length - 1];
        bctx.lineTo(last[0], last[1]);
        bctx.strokeStyle = grad;
        bctx.lineWidth = i < 2 ? 28 - i * 7 : 5 - i * 0.45;
        bctx.stroke();
      }
      bctx.restore();
      return;
    }

    if (type === 'crystal-prism') {
      // Frost Crystal Palace — Glacier sky + translucent corner crystal spires + frost snowflakes (Image 4)
      const sky = bctx.createLinearGradient(0, 0, w, h);
      sky.addColorStop(0, '#CFE4FF');
      sky.addColorStop(0.5, '#E4EEFF');
      sky.addColorStop(1, '#D6E2FF');
      bctx.fillStyle = sky;
      bctx.fillRect(0, 0, w, h);

      const drawSpire = (x1, y1, x2, y2, x3, y3, c1, c2) => {
        const sg = bctx.createLinearGradient(x2, y2, (x1 + x3) / 2, y1);
        sg.addColorStop(0, c1);
        sg.addColorStop(1, c2);
        bctx.beginPath();
        bctx.moveTo(x1, y1);
        bctx.lineTo(x2, y2);
        bctx.lineTo(x3, y3);
        bctx.closePath();
        bctx.fillStyle = sg;
        bctx.fill();
        bctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        bctx.lineWidth = 1.2;
        bctx.stroke();
      };
      // Left & right ice crystal clusters
      drawSpire(w * 0.14, h, w * 0.19, h * 0.68, w * 0.24, h, 'rgba(255,255,255,0.75)', 'rgba(147,197,253,0.45)');
      drawSpire(w * 0.20, h, w * 0.25, h * 0.76, w * 0.30, h, 'rgba(224,242,254,0.72)', 'rgba(125,211,252,0.42)');
      drawSpire(w * 0.78, h, w * 0.84, h * 0.66, w * 0.90, h, 'rgba(255,255,255,0.78)', 'rgba(196,181,253,0.42)');
      drawSpire(w * 0.85, h, w * 0.92, h * 0.73, w * 0.99, h, 'rgba(224,242,254,0.75)', 'rgba(147,197,253,0.46)');

      // Delicate upper-corner frost snowflakes
      const drawFlake = (cx, cy, rad) => {
        bctx.save();
        bctx.translate(cx, cy);
        bctx.rotate(tSec * 0.08);
        bctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        bctx.lineWidth = 1.6;
        for (let k = 0; k < 6; k++) {
          bctx.rotate(Math.PI / 3);
          bctx.beginPath();
          bctx.moveTo(0, 0);
          bctx.lineTo(0, -rad);
          bctx.moveTo(0, -rad * 0.6);
          bctx.lineTo(rad * 0.2, -rad * 0.78);
          bctx.moveTo(0, -rad * 0.6);
          bctx.lineTo(-rad * 0.2, -rad * 0.78);
          bctx.stroke();
        }
        bctx.restore();
      };
      drawFlake(w - 52, 72, 42);
      drawFlake(w * 0.22, 82, 28);
      return;
    }

    if (type === 'crimson-sparks') {
      const cg = bctx.createRadialGradient(w * 0.5, h * 0.2, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      cg.addColorStop(0, '#4A0A10');
      cg.addColorStop(0.55, '#200407');
      cg.addColorStop(1, '#0E0102');
      bctx.fillStyle = cg;
      bctx.fillRect(0, 0, w, h);
      return;
    }

    if (type === 'cyber-sparks') {
      const cy = bctx.createLinearGradient(0, 0, w, h);
      cy.addColorStop(0, '#120526');
      cy.addColorStop(0.5, '#070212');
      cy.addColorStop(1, '#04121F');
      bctx.fillStyle = cy;
      bctx.fillRect(0, 0, w, h);
      // Perspective neon horizon grid at bottom
      bctx.strokeStyle = 'rgba(0, 240, 255, 0.14)';
      bctx.lineWidth = 1;
      const horizonY = h * 0.62;
      for (let i = 0; i < 8; i++) {
        const y = horizonY + Math.pow(i / 7, 1.8) * (h - horizonY);
        bctx.beginPath();
        bctx.moveTo(0, y);
        bctx.lineTo(w, y);
        bctx.stroke();
      }
      for (let j = -6; j <= 6; j++) {
        bctx.beginPath();
        bctx.moveTo(w * 0.5 + j * 40, horizonY);
        bctx.lineTo(w * 0.5 + j * 220, h);
        bctx.stroke();
      }
      return;
    }

    if (type === 'starfield') {
      const sg = bctx.createRadialGradient(w * 0.35, h * 0.25, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      sg.addColorStop(0, '#16113A');
      sg.addColorStop(0.5, '#070A1D');
      sg.addColorStop(1, '#020309');
      bctx.fillStyle = sg;
      bctx.fillRect(0, 0, w, h);
      return;
    }

    if (type === 'sakura-petals') {
      const pg = bctx.createRadialGradient(w * 0.78, h * 0.18, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
      pg.addColorStop(0, '#331223');
      pg.addColorStop(0.55, '#170A12');
      pg.addColorStop(1, '#0A0408');
      bctx.fillStyle = pg;
      bctx.fillRect(0, 0, w, h);
      return;
    }
  };

  const initFxParticles = (type, w, h) => {
    fxParticles = [];
    fxMatrixCols = [];
    fxRainDrops = [];
    fxFireworks = [];
    if (type === 'matrix-rain') {
      const colW = 24;
      const count = Math.min(36, Math.ceil(w / colW));
      for (let i = 0; i < count; i++) {
        fxMatrixCols.push({ x: i * colW + 6, y: Math.random() * h, speed: 3 + Math.random() * 5 });
      }
      return;
    }
    if (type === 'rain-drops') {
      // 38 static condensation droplets + 18 gravity-rolling raindrops with wet trails
      for (let i = 0; i < 38; i++) {
        fxParticles.push({ x: Math.random() * w, y: Math.random() * h, r: 1.6 + Math.random() * 2.8, a: 0.35 + Math.random() * 0.4 });
      }
      for (let i = 0; i < 18; i++) {
        fxRainDrops.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 3.0 + Math.random() * 2.8,
          vy: 0.7 + Math.random() * 1.9,
          wobble: Math.random() * Math.PI * 2,
          trail: [],
        });
      }
      return;
    }
    if (type === 'fireworks') {
      for (let i = 0; i < 4; i++) {
        fxFireworks.push({
          cx: w * (0.15 + Math.random() * 0.7),
          cy: h * (0.12 + Math.random() * 0.38),
          age: Math.random(),
          hue: i % 2 === 0 ? '#FDE047' : '#FF5A5F',
        });
      }
    }
    const count = type === 'starfield' ? 46 : type === 'gold-dust' || type === 'crimson-sparks' || type === 'fireworks' ? 28 : 22;
    for (let i = 0; i < count; i++) {
      fxParticles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.4 + Math.random() * (type === 'crystal-prism' ? 7 : type === 'sakura-petals' || type === 'bamboo-leaves' ? 7 : 2.6),
        vx: (Math.random() - 0.5) * (type === 'cyber-sparks' ? 2.2 : type === 'bamboo-leaves' ? 0.9 : 0.45),
        vy: type === 'crimson-sparks' || type === 'fireworks' || type === 'heritage-rays' ? -(0.45 + Math.random() * 0.9)
          : type === 'sakura-petals' || type === 'crystal-prism' || type === 'bamboo-leaves' ? (0.45 + Math.random() * 0.75)
          : type === 'gold-dust' ? -(0.22 + Math.random() * 0.45)
          : (Math.random() - 0.5) * 0.35,
        a: 0.28 + Math.random() * 0.58,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.035,
        hue: i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#93C5FD' : '#E0F2FE',
      });
    }
  };

  const syncAmbientFx = () => {
    if (!g.document || !g.document.body) return;
    const ui = bundle.ui || {};
    const activeTheme = bundle.activeTheme || {};
    const wantType = (ui.enabled && activeTheme.fxType) ? activeTheme.fxType : 'none';

    if (wantType === 'none' || typeof g.requestAnimationFrame !== 'function') {
      stopAmbientFx();
      return;
    }

    if (!bgCanvas) {
      bgCanvas = g.document.createElement('canvas');
      bgCanvas.id = 'agy-bg-canvas';
      bgCanvas.setAttribute('data-agy-i18n-skip', 'true');
      g.document.body.insertBefore(bgCanvas, g.document.body.firstChild);
    }
    if (!fxCanvas) {
      fxCanvas = g.document.createElement('canvas');
      fxCanvas.id = 'agy-fx-canvas';
      fxCanvas.setAttribute('data-agy-i18n-skip', 'true');
      g.document.body.appendChild(fxCanvas);
    }

    let bctx = null;
    let ctx = null;
    try {
      bctx = typeof bgCanvas.getContext === 'function' ? bgCanvas.getContext('2d') : null;
      ctx = typeof fxCanvas.getContext === 'function' ? fxCanvas.getContext('2d') : null;
    } catch {}
    if (!ctx || !bctx) return;

    ensureBgImageLoaded(bundle.bgImageDataUri);
    bgCanvas.style.display = 'block';
    fxCanvas.style.display = ui.fxEnabled !== false ? 'block' : 'none';
    const w = Math.max(320, g.innerWidth || 1280);
    const h = Math.max(240, g.innerHeight || 800);
    if (bgCanvas.width !== w || bgCanvas.height !== h || fxActiveType !== wantType) {
      bgCanvas.width = w;
      bgCanvas.height = h;
      fxCanvas.width = w;
      fxCanvas.height = h;
      fxActiveType = wantType;
      initFxParticles(wantType, w, h);
      drawBackdropFrame(bctx, wantType, w, h, 0);
    }

    if (fxRafId !== null) return;

    const MATRIX_CHARS = '01アイウエオカキクケコサシスセソABCDEF98';
    const tick = (now) => {
      fxRafId = g.requestAnimationFrame(tick);
      if (g.document.hidden) return;
      if (now - fxLastFrame < 42) return;
      fxLastFrame = now;

      const cw = fxCanvas.width;
      const ch = fxCanvas.height;
      const tSec = now * 0.001;

      // Procedural backdrops (only when no wallpaper image): animate the flowing ones,
      // and periodically repaint static ones so they self-heal after display/GPU changes.
      if (!loadedBgReady) {
        const animated = fxActiveType === 'gold-dust' || fxActiveType === 'crystal-prism' || fxActiveType === 'heritage-rays';
        if (animated || now - lastStaticBackdropDraw > 1000) {
          lastStaticBackdropDraw = now;
          drawBackdropFrame(bctx, fxActiveType, cw, ch, tSec);
        }
      }

      if (bundle.ui && bundle.ui.fxEnabled === false) return;

      if (fxActiveType === 'rain-drops') {
        ctx.clearRect(0, 0, cw, ch);
        // Static condensation drops on glass
        for (const d of fxParticles) {
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(186, 230, 253, ${(d.a * 0.28).toFixed(2)})`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.3, d.r * 0.32, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(d.a * 0.68).toFixed(2)})`;
          ctx.fill();
        }
        // Gravity-rolling heavy raindrops with glistening wet trails
        for (const drop of fxRainDrops) {
          drop.wobble += 0.14;
          drop.x += Math.sin(drop.wobble) * 0.45;
          drop.y += drop.vy + (Math.sin(drop.wobble * 0.7) > 0.4 ? 1.4 : 0);
          drop.trail.push([drop.x, drop.y]);
          if (drop.trail.length > 14) drop.trail.shift();
          if (drop.y > ch + 20) {
            drop.y = -15;
            drop.x = Math.random() * cw;
            drop.trail = [];
          }
          // Draw glistening trail
          if (drop.trail.length > 2) {
            ctx.beginPath();
            ctx.moveTo(drop.trail[0][0], drop.trail[0][1]);
            for (let k = 1; k < drop.trail.length; k++) ctx.lineTo(drop.trail[k][0], drop.trail[k][1]);
            ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
            ctx.lineWidth = drop.r * 0.65;
            ctx.lineCap = 'round';
            ctx.stroke();
          }
          // Draw bulbous raindrop body + bright top-left specular highlight
          ctx.beginPath();
          ctx.ellipse(drop.x, drop.y, drop.r * 0.85, drop.r * 1.25, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
          ctx.lineWidth = 0.8;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(drop.x - drop.r * 0.25, drop.y - drop.r * 0.35, drop.r * 0.32, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
          ctx.fill();
        }
        return;
      }

      if (fxActiveType === 'fireworks') {
        ctx.clearRect(0, 0, cw, ch);
        for (const fw of fxFireworks) {
          fw.age += 0.016;
          if (fw.age > 1) {
            fw.age = 0;
            fw.cx = cw * (0.14 + Math.random() * 0.72);
            fw.cy = ch * (0.10 + Math.random() * 0.36);
          }
          const rad = fw.age * 76;
          const alpha = Math.max(0, 1 - fw.age) * 0.65;
          ctx.strokeStyle = fw.hue;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 1.6;
          for (let s = 0; s < 14; s++) {
            const a = (s / 14) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(fw.cx + Math.cos(a) * rad * 0.55, fw.cy + Math.sin(a) * rad * 0.55);
            ctx.lineTo(fw.cx + Math.cos(a) * rad, fw.cy + Math.sin(a) * rad);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }

      if (fxActiveType === 'matrix-rain') {
        // Fade previous glyphs toward transparency on the FX canvas (keeps wallpaper visible).
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
        ctx.font = '13px monospace';
        for (const col of fxMatrixCols) {
          const chChar = MATRIX_CHARS[(Math.random() * MATRIX_CHARS.length) | 0];
          ctx.fillStyle = Math.random() > 0.85 ? 'rgba(0, 240, 255, 0.55)' : 'rgba(0, 255, 102, 0.40)';
          ctx.fillText(chChar, col.x, col.y);
          col.y += col.speed * 3;
          if (col.y > ch + 20) col.y = -20;
        }
        return;
      }

      ctx.clearRect(0, 0, cw, ch);
      for (const p of fxParticles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.x < -20) p.x = cw + 20;
        if (p.x > cw + 20) p.x = -20;
        if (p.y < -20) p.y = ch + 20;
        if (p.y > ch + 20) p.y = -20;

        if (fxActiveType === 'gold-dust') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253, 224, 141, ${(p.a * 0.55).toFixed(2)})`;
          ctx.fill();
        } else if (fxActiveType === 'crimson-sparks') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.r > 2.6 ? `rgba(253, 224, 71, ${(p.a * 0.6).toFixed(2)})` : `rgba(239, 68, 68, ${(p.a * 0.48).toFixed(2)})`;
          ctx.fill();
        } else if (fxActiveType === 'crystal-prism') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.45, 0, Math.PI * 2);
          ctx.fillStyle = p.hue;
          ctx.globalAlpha = 0.55;
          ctx.fill();
          ctx.globalAlpha = 1;
        } else if (fxActiveType === 'cyber-sparks') {
          ctx.strokeStyle = p.r > 2.5 ? 'rgba(0, 240, 255, 0.40)' : 'rgba(255, 0, 127, 0.40)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 8, p.y - p.vy * 8);
          ctx.stroke();
        } else if (fxActiveType === 'starfield') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.72, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 231, 255, ${(p.a * 0.6).toFixed(2)})`;
          ctx.fill();
        } else if (fxActiveType === 'bamboo-leaves') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.36, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(52, 211, 153, ${(p.a * 0.55).toFixed(2)})`;
          ctx.fill();
          ctx.restore();
        } else if (fxActiveType === 'ink-mist') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(41, 37, 36, ${(p.a * 0.08).toFixed(3)})`;
          ctx.fill();
        } else if (fxActiveType === 'heritage-rays' || fxActiveType === 'fireworks') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253, 224, 71, ${(p.a * 0.58).toFixed(2)})`;
          ctx.fill();
        } else if (fxActiveType === 'sakura-petals') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.52, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(253, 164, 175, ${(p.a * 0.48).toFixed(2)})`;
          ctx.fill();
          ctx.restore();
        }
      }
    };
    fxRafId = g.requestAnimationFrame(tick);
  };

  // =========================================================================
  // 1b. CSP-Immune React-Safe Vector Armor Frames & Snow-Cap Overlay
  //     (Never appends foreign children inside React-managed containers!)
  // =========================================================================
  let framesOverlaySvg = null;

  const appendGoldBoxToOverlay = (doc, svg, rect, cut) => {
    const x = rect.left + 0.5;
    const y = rect.top + 0.5;
    const w = rect.width - 1;
    const h = rect.height - 1;
    if (w < 30 || h < 30) return;
    const c = Math.min(cut, w * 0.25, h * 0.25);

    const outer = doc.createElementNS(SVG_NS, 'polygon');
    outer.setAttribute('points', `${x + c},${y} ${x + w - c},${y} ${x + w},${y + c} ${x + w},${y + h - c} ${x + w - c},${y + h} ${x + c},${y + h} ${x},${y + h - c} ${x},${y + c}`);
    outer.setAttribute('fill', 'none');
    outer.setAttribute('stroke', 'rgba(245, 208, 97, 0.76)');
    outer.setAttribute('stroke-width', '1.3');
    svg.appendChild(outer);

    const p = 4;
    const ic = Math.max(4, c - 2);
    const inner = doc.createElementNS(SVG_NS, 'polygon');
    inner.setAttribute('points', `${x + p + ic},${y + p} ${x + w - p - ic},${y + p} ${x + w - p},${y + p + ic} ${x + w - p},${y + h - p - ic} ${x + w - p - ic},${y + h - p} ${x + p + ic},${y + h - p} ${x + p},${y + h - p - ic} ${x + p},${y + p + ic}`);
    inner.setAttribute('fill', 'none');
    inner.setAttribute('stroke', 'rgba(229, 184, 75, 0.24)');
    inner.setAttribute('stroke-width', '0.9');
    svg.appendChild(inner);

    const arm = Math.min(20, w * 0.14, h * 0.14);
    const corners = [
      `M ${x + c + arm} ${y} L ${x + c} ${y} L ${x} ${y + c} L ${x} ${y + c + arm}`,
      `M ${x + w - c - arm} ${y} L ${x + w - c} ${y} L ${x + w} ${y + c} L ${x + w} ${y + c + arm}`,
      `M ${x + c + arm} ${y + h} L ${x + c} ${y + h} L ${x} ${y + h - c} L ${x} ${y + h - c - arm}`,
      `M ${x + w - c - arm} ${y + h} L ${x + w - c} ${y + h} L ${x + w} ${y + h - c} L ${x + w} ${y + h - c - arm}`,
    ];
    for (const d of corners) {
      const pathEl = doc.createElementNS(SVG_NS, 'path');
      pathEl.setAttribute('d', d);
      pathEl.setAttribute('fill', 'none');
      pathEl.setAttribute('stroke', '#FDE68A');
      pathEl.setAttribute('stroke-width', '2.4');
      svg.appendChild(pathEl);
    }
  };

  const appendSnowCapToOverlay = (doc, svg, rect) => {
    if (rect.width < 60 || rect.height < 24) return;
    const x = rect.left + 8;
    const y = rect.top - 7;
    const w = rect.width - 16;
    const gEl = doc.createElementNS(SVG_NS, 'g');
    gEl.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(w / 240).toFixed(3)}, 0.85)`);
    const p = doc.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', 'M0,12 C24,2 48,1 72,8 C94,14 114,3 140,4 C168,5 184,13 206,7 C220,3 232,5 240,12 L240,17 C220,19 198,14 176,17 C150,20 128,13 102,16 C76,19 52,13 26,17 C14,19 6,17 0,16 Z');
    p.setAttribute('fill', 'rgba(255, 255, 255, 0.96)');
    p.setAttribute('stroke', 'rgba(191, 219, 254, 0.80)');
    p.setAttribute('stroke-width', '1');
    gEl.appendChild(p);
    svg.appendChild(gEl);
  };

  const syncVectorSkinFrames = () => {
    if (!g.document || !g.document.body || typeof g.document.createElementNS !== 'function') return;
    const doc = g.document;
    const themeId = (bundle.ui && bundle.ui.enabled && bundle.ui.theme) || 'native-original';

    if (!framesOverlaySvg) {
      framesOverlaySvg = doc.createElementNS(SVG_NS, 'svg');
      framesOverlaySvg.setAttribute('id', 'agy-frames-overlay');
      framesOverlaySvg.setAttribute('data-agy-i18n-skip', 'true');
      doc.body.appendChild(framesOverlaySvg);
    }
    clearChildren(framesOverlaySvg);

    // v7.0: all skin ornaments are CSS-native pseudo-elements that follow layout instantly.
    if (themeId) return;

    const w = Math.max(320, g.innerWidth || 1280);
    const h = Math.max(240, g.innerHeight || 800);
    framesOverlaySvg.setAttribute('viewBox', `0 0 ${w} ${h}`);

    if (themeId === 'obsidian-gold') {
      const targets = [
        { sel: '#agy-next-rail', cut: 12 },
        { sel: '[data-testid="sidebar-split"] > :first-child > div', cut: 12 },
        { sel: '.surface-composer', cut: 12 },
        { sel: '.agy-launchpad-card', cut: 12 },
      ];
      for (const item of targets) {
        for (const el of doc.querySelectorAll(item.sel)) {
          if (!el || typeof el.getBoundingClientRect !== 'function') continue;
          const rect = el.getBoundingClientRect();
          if (rect.width > 20 && rect.height > 20) {
            appendGoldBoxToOverlay(doc, framesOverlaySvg, rect, item.cut);
          }
        }
      }
    } else if (themeId === 'prism-crystal') {
      const snowTargets = [
        '[data-testid="new-conversation-button"]',
        '[data-testid="agent-response"]',
        '.surface-composer',
      ];
      for (const sel of snowTargets) {
        for (const el of doc.querySelectorAll(sel)) {
          if (!el || typeof el.getBoundingClientRect !== 'function') continue;
          const rect = el.getBoundingClientRect();
          if (rect.width > 60 && rect.height > 24 && rect.top >= 0 && rect.top < h) {
            appendSnowCapToOverlay(doc, framesOverlaySvg, rect);
          }
        }
      }
    }
  };

  // =========================================================================
  // 2. Style Applier & Smooth Theme-Switch Ripple
  // =========================================================================
  const STYLE_EL_ID = 'agy-ui-studio-style';
  let lastAppliedCss = null;
  let lastAppliedThemeId = null;
  let transitionEl = null;

  const triggerThemeTransition = () => {
    if (!g.document || !g.document.body) return;
    if (!transitionEl) {
      transitionEl = g.document.createElement('div');
      transitionEl.id = 'agy-theme-transition';
      transitionEl.setAttribute('data-agy-i18n-skip', 'true');
      g.document.body.appendChild(transitionEl);
    }
    transitionEl.removeAttribute('data-flash');
    setTimeout(() => {
      if (transitionEl) transitionEl.setAttribute('data-flash', 'true');
    }, 10);
  };

  const syncStudioStyles = () => {
    if (!g.document || !g.document.head) return;
    const doc = g.document;
    const root = doc.documentElement;
    const body = doc.body;
    const ui = bundle.ui || {};
    const activeTheme = bundle.activeTheme || { id: ui.theme, baseMode: 'dark' };

    if (ui.enabled && activeTheme.id !== 'native-original') {
      const wantDark = activeTheme.baseMode !== 'light';
      if (root) {
        root.classList.toggle('dark', wantDark);
        root.classList.toggle('light', !wantDark);
        root.style.colorScheme = wantDark ? 'dark' : 'light';
        root.setAttribute('data-agy-universe', activeTheme.id);
      }
      if (body) {
        body.classList.toggle('dark', wantDark);
        body.classList.toggle('theme-light', !wantDark);
      }
    } else if (root) {
      root.removeAttribute('data-agy-universe');
    }

    if (root) {
      if (ui.enabled && ui.zenMode) root.setAttribute('data-agy-zen', 'true');
      else root.removeAttribute('data-agy-zen');
    }

    let styleEl = doc.getElementById(STYLE_EL_ID);
    if (!styleEl) {
      styleEl = doc.createElement('style');
      styleEl.id = STYLE_EL_ID;
      doc.head.appendChild(styleEl);
    }
    const targetCss = !ui.enabled ? '' : (bundle.css || '');
    if (targetCss !== lastAppliedCss) {
      lastAppliedCss = targetCss;
      styleEl.textContent = targetCss;
    }

    if (lastAppliedThemeId !== null && lastAppliedThemeId !== activeTheme.id) {
      triggerThemeTransition();
    }
    lastAppliedThemeId = activeTheme.id;
    syncAmbientFx();
  };

  const sendUiPatch = (patch) => {
    return ipc.invoke('agy-i18n:update-ui', patch).then((nextBundle) => {
      applyBundle(nextBundle);
      return nextBundle;
    }).catch(() => {});
  };

  // =========================================================================
  // 3. Fast Reversible DOM i18n Engine
  // =========================================================================
  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE', 'KBD', 'SAMP', 'SVG', 'CANVAS']);
  const SKIP_ANCESTOR_SELECTOR = [
    '.monaco-editor',
    '.xterm',
    '.cm-editor',
    '[contenteditable="true"]',
    '[data-agy-i18n-skip="true"]',
    '[data-testid="user-message"]',
  ].join(',');

  const shouldSkipElement = (el) => {
    if (!el || el.nodeType !== 1) return false;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (typeof el.closest === 'function' && el.closest(SKIP_ANCESTOR_SELECTOR)) return true;
    return false;
  };

  const textRecords = new WeakMap();
  const attrRecords = new WeakMap();
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt', 'data-tooltip', 'aria-description'];
  let rawDocTitle = null;
  let appliedDocTitle = null;
  let applying = false;

  const processTextNode = (node) => {
    if (!node || node.nodeType !== 3) return;
    const parent = node.parentElement;
    if (!parent || shouldSkipElement(parent)) return;
    const current = node.nodeValue;
    if (!current || !current.trim()) return;

    let rec = textRecords.get(node);
    if (!rec) {
      rec = { raw: current, applied: current };
      textRecords.set(node, rec);
    } else if (current !== rec.applied) {
      rec.raw = current;
      rec.applied = current;
    }

    const nextVal = bundle.locale === 'en' ? rec.raw : translateText(rec.raw);
    if (nextVal !== current) {
      rec.applied = nextVal;
      node.nodeValue = nextVal;
    }
  };

  const processElementAttrs = (el) => {
    if (!el || el.nodeType !== 1 || shouldSkipElement(el)) return;
    let map = attrRecords.get(el);
    if (!map) {
      map = new Map();
      attrRecords.set(el, map);
    }
    for (const attr of ATTRS) {
      if (!el.hasAttribute(attr)) continue;
      const cur = el.getAttribute(attr);
      if (!cur || !cur.trim()) continue;
      let rec = map.get(attr);
      if (!rec) {
        rec = { raw: cur, applied: cur };
        map.set(attr, rec);
      } else if (cur !== rec.applied) {
        rec.raw = cur;
        rec.applied = cur;
      }
      const nextVal = bundle.locale === 'en' ? rec.raw : translateText(rec.raw);
      if (nextVal !== cur) {
        rec.applied = nextVal;
        el.setAttribute(attr, nextVal);
      }
    }
  };

  const translateSubtree = (root) => {
    if (!root) return;
    if (root.nodeType === 3) {
      processTextNode(root);
      return;
    }
    if (root.nodeType !== 1 || shouldSkipElement(root)) return;

    processElementAttrs(root);
    const walker = g.document.createTreeWalker(root, 4 | 1, null);
    let node = walker.nextNode();
    while (node) {
      if (node.nodeType === 3) processTextNode(node);
      else if (node.nodeType === 1) processElementAttrs(node);
      node = walker.nextNode();
    }
  };

  // =========================================================================
  // 4. Per-Theme Bespoke Navigation Dock + Toast + Composer Helper
  // =========================================================================
  let studioOpen = false;
  let modalRefs = null;
  let railEl = null;
  let cornerPillEl = null;
  let toastEl = null;
  let toastTimer = null;

  const showStudioToast = (message) => {
    if (!g.document || !g.document.body || !message) return;
    const doc = g.document;
    if (!toastEl) {
      toastEl = doc.createElement('div');
      toastEl.className = 'agy-studio-toast';
      toastEl.setAttribute('data-agy-i18n-skip', 'true');
      doc.body.appendChild(toastEl);
    }
    toastEl.textContent = `✦  ${message}`;
    toastEl.setAttribute('data-show', 'true');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (toastEl) toastEl.setAttribute('data-show', 'false');
    }, 1500);
  };

  const clickNativeTarget = (selectors) => {
    if (!g.document) return false;
    for (const sel of selectors) {
      const el = g.document.querySelector(sel);
      if (el && typeof el.click === 'function') {
        el.click();
        return true;
      }
    }
    return false;
  };

  const insertSlashCommandIntoComposer = (textToInsert) => {
    if (!g.document) return;
    const doc = g.document;
    const box = doc.querySelector('[data-testid="agent-input-box"]');
    const editor = box && box.querySelector('[contenteditable="true"], textarea, input[type="text"]');
    if (editor && typeof editor.focus === 'function') {
      editor.focus();
      try {
        if (editor.tagName === 'TEXTAREA' || editor.tagName === 'INPUT') {
          const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(editor), 'value')?.set;
          if (setter) setter.call(editor, textToInsert);
          else editor.value = textToInsert;
          editor.dispatchEvent(new Event('input', { bubbles: true }));
          return;
        }
        doc.execCommand('insertText', false, textToInsert);
        return;
      } catch {}
    }
    if (g.navigator?.clipboard?.writeText) {
      void g.navigator.clipboard.writeText(textToInsert);
    }
  };

  const ensureSpatialRail = () => {
    if (!g.document || !g.document.body) return;
    const doc = g.document;
    const ui = bundle.ui || {};
    const activeTheme = bundle.activeTheme || { id: ui.theme, dockStyle: 'top-ribbon' };
    const t = getUiText();
    const isZh = (bundle.locale || '').startsWith('zh');

    if (!railEl) {
      railEl = doc.createElement('nav');
      railEl.id = 'agy-next-rail';
      railEl.setAttribute('data-agy-i18n-skip', 'true');
      doc.body.appendChild(railEl);
    }

    const dockStyle = (!ui.enabled || activeTheme.id === 'native-original') ? 'hidden' : (activeTheme.dockStyle || 'top-ribbon');
    if (dockStyle === 'hidden') {
      railEl.style.display = 'none';
      if (!cornerPillEl) {
        cornerPillEl = doc.createElement('button');
        cornerPillEl.type = 'button';
        cornerPillEl.id = 'agy-studio-corner-pill';
        cornerPillEl.setAttribute('data-agy-i18n-skip', 'true');
        cornerPillEl.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:9990;padding:6px 13px;border-radius:999px;border:1px solid var(--border,#444);background:var(--card,#18181b);color:var(--foreground,#fff);font-size:12px;font-weight:600;cursor:pointer;';
        cornerPillEl.addEventListener('click', () => toggleStudio());
        doc.body.appendChild(cornerPillEl);
      }
      cornerPillEl.style.display = 'inline-flex';
      cornerPillEl.textContent = isZh ? '✦ 主题宇宙' : '✦ Themes';
      return;
    }

    if (cornerPillEl) cornerPillEl.style.display = 'none';
    railEl.style.display = 'flex';
    railEl.setAttribute('data-dock', dockStyle);
    clearChildren(railEl);

    if (dockStyle === 'bottom-tmux') {
      const tag = doc.createElement('span');
      tag.className = 'agy-rail-tmux-tag';
      tag.textContent = 'ROOT@ANTIGRAVITY';
      railEl.appendChild(tag);
    }

    const addRailBtn = ({ id, title, paths, badge, label, primary, active, jewel, onClick }) => {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'agy-rail-btn';
      btn.dataset.railId = id;
      btn.title = title;
      if (primary) btn.setAttribute('data-primary', 'true');
      if (active) btn.setAttribute('data-active', 'true');
      if (jewel) btn.setAttribute('data-jewel', 'true');
      if (dockStyle === 'bottom-tmux' && label) {
        btn.textContent = label;
      } else if (badge) {
        const b = doc.createElement('span');
        b.className = 'agy-rail-badge';
        b.textContent = badge;
        btn.appendChild(b);
      } else {
        btn.appendChild(createSvgIcon(doc, paths));
      }
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        onClick();
      });
      railEl.appendChild(btn);
    };

    addRailBtn({
      id: 'new',
      title: t.railNew,
      label: '[+NEW]',
      primary: true,
      paths: ['M12 5v14', 'M5 12h14'],
      onClick: () => clickNativeTarget([
        '[data-testid="new-conversation-button"]',
        '[data-testid="app-icon-new-conversation-button"]',
      ]),
    });

    addRailBtn({
      id: 'auto',
      title: t.railAuto || 'Automations',
      label: '[AUTO]',
      paths: ['M12 7v5l3 3', 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z'],
      onClick: () => clickNativeTarget(['[data-testid="automations-button"]']),
    });

    addRailBtn({
      id: 'custom',
      title: t.railCustom || 'Customizations',
      label: '[PLUGINS]',
      paths: ['M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z', 'M3.27 6.96L12 12.01l8.73-5.05', 'M12 22.08V12'],
      onClick: () => clickNativeTarget(['[data-testid="plugins-button"]', '[href="/customizations"]']),
    });

    addRailBtn({
      id: 'search',
      title: t.railSearch,
      label: '[SEARCH]',
      paths: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M21 21l-4.35-4.35'],
      onClick: () => clickNativeTarget(['[data-testid="sidebar-search-button"]']),
    });

    addRailBtn({
      id: 'term',
      title: t.railTerm,
      label: '[TERM]',
      paths: ['M4 17l6-5-6-5', 'M12 19h8'],
      onClick: () => clickNativeTarget(['[data-testid="toggle-bottom-terminal-panel"]']),
    });

    const spacer = doc.createElement('div');
    spacer.className = 'agy-rail-spacer';
    railEl.appendChild(spacer);

    addRailBtn({
      id: 'theme',
      title: t.railTheme,
      label: '[NEXT-THEME]',
      paths: ['M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5'],
      onClick: () => {
        const list = (bundle.themes || []).filter((th) => th.id !== 'native-original');
        if (!list.length) return;
        const idx = list.findIndex((th) => th.id === ui.theme);
        const next = list[(idx + 1) % list.length];
        void sendUiPatch({ theme: next.id });
        showStudioToast(isZh ? `${next.nameZh} · ${next.badge}` : next.name);
      },
    });

    addRailBtn({
      id: 'fx',
      title: t.railFx,
      label: ui.fxEnabled !== false ? '[FX:ON]' : '[FX:OFF]',
      active: ui.fxEnabled !== false,
      paths: ['M12 2v4', 'M12 18v4', 'M4.93 4.93l2.83 2.83', 'M16.24 16.24l2.83 2.83', 'M2 12h4', 'M18 12h4'],
      onClick: () => {
        const nextFx = !(ui.fxEnabled !== false);
        void sendUiPatch({ fxEnabled: nextFx });
        showStudioToast(`FX: ${nextFx ? 'ON' : 'OFF'}`);
      },
    });

    addRailBtn({
      id: 'lang',
      title: t.railLang,
      label: isZh ? '[中]' : '[EN]',
      badge: isZh ? '中' : 'EN',
      onClick: () => {
        const nextLang = isZh ? 'en' : 'zh-CN';
        void ipc.invoke('agy-i18n:set-locale', nextLang).then((res) => {
          applyBundle(res);
          showStudioToast(nextLang === 'zh-CN' ? '简体中文' : 'English');
        }).catch(() => {});
      },
    });

    addRailBtn({
      id: 'studio',
      title: t.railStudio,
      label: '[✦ UNIVERSE]',
      jewel: true,
      active: studioOpen,
      paths: ['M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4L12 3z'],
      onClick: () => toggleStudio(),
    });

    addRailBtn({
      id: 'settings',
      title: t.railSettings,
      label: '[CFG]',
      paths: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z'],
      onClick: () => clickNativeTarget(['[data-testid="settings-button"]']),
    });
  };

  // =========================================================================
  // 5. Home Screen Theme Universe Pill Strip + 4-Card Bento Launchpad
  // =========================================================================
  const ensureHomeLaunchpad = () => {
    if (!g.document) return;
    const doc = g.document;
    const ui = bundle.ui || {};
    const existing = doc.getElementById('agy-home-launchpad');

    if (!ui.enabled || ui.theme === 'native-original' || ui.homeLaunchpad === false) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }

    const greeting = doc.querySelector('[data-testid="home-greeting"]');
    if (!greeting) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }

    const t = getUiText();
    const isZh = (bundle.locale || '').startsWith('zh');
    let pad = existing;
    if (!pad) {
      pad = doc.createElement('div');
      pad.id = 'agy-home-launchpad';
      pad.setAttribute('data-agy-i18n-skip', 'true');
      greeting.appendChild(pad);
    }

    clearChildren(pad);

    // Quick Bespoke Theme Universe Switcher Strip right on Home
    const modebar = doc.createElement('div');
    modebar.className = 'agy-home-modebar';
    const bespokeThemes = (bundle.themes || []).filter((th) => th.id !== 'native-original');
    for (const th of bespokeThemes) {
      const pill = doc.createElement('button');
      pill.type = 'button';
      pill.className = 'agy-home-mode-pill';
      pill.setAttribute('data-active', ui.theme === th.id ? 'true' : 'false');
      pill.textContent = isZh ? th.nameZh : th.name;
      pill.addEventListener('click', (ev) => {
        ev.stopPropagation();
        void sendUiPatch({ theme: th.id });
        showStudioToast(isZh ? `${th.nameZh} · ${th.badge}` : th.name);
      });
      modebar.appendChild(pill);
    }
    pad.appendChild(modebar);

    // 2x2 Bento Workflow Cards
    const grid = doc.createElement('div');
    grid.className = 'agy-launchpad-grid';
    const items = [
      { paths: ['M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2', 'M9 3h6v4H9z', 'M9 12h6', 'M9 16h4'], cmd: '/plan ', title: t.lpPlanTitle, desc: t.lpPlanDesc },
      { paths: ['M13 2L3 14h9l-1 8 10-12h-9l1-8z'], cmd: '/boost ', title: t.lpBoostTitle, desc: t.lpBoostDesc },
      { paths: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z', 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M12 12h.01'], cmd: '/goal ', title: t.lpGoalTitle, desc: t.lpGoalDesc },
      { paths: ['M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M23 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'], cmd: '/teamwork ', title: t.lpTeamTitle, desc: t.lpTeamDesc },
    ];
    for (const item of items) {
      const card = doc.createElement('button');
      card.type = 'button';
      card.className = 'agy-launchpad-card';
      const icon = doc.createElement('div');
      icon.className = 'agy-launchpad-icon';
      icon.appendChild(createSvgIcon(doc, item.paths));
      const info = doc.createElement('div');
      const titleRow = doc.createElement('div');
      titleRow.className = 'agy-launchpad-title';
      const nameSpan = doc.createElement('span');
      nameSpan.textContent = item.title;
      const cmdSpan = doc.createElement('span');
      cmdSpan.className = 'agy-launchpad-cmd';
      cmdSpan.textContent = item.cmd.trim();
      titleRow.appendChild(nameSpan);
      titleRow.appendChild(cmdSpan);
      const descRow = doc.createElement('div');
      descRow.className = 'agy-launchpad-desc';
      descRow.textContent = item.desc;
      info.appendChild(titleRow);
      info.appendChild(descRow);
      card.appendChild(icon);
      card.appendChild(info);
      card.addEventListener('click', (ev) => {
        ev.stopPropagation();
        insertSlashCommandIntoComposer(item.cmd);
        showStudioToast(item.cmd.trim());
      });
      grid.appendChild(card);
    }
    pad.appendChild(grid);
  };

  // =========================================================================
  // 6. Theme Universe Gallery Modal (No Dark/Light — Pure Independent Worlds)
  // =========================================================================
  const setStudioOpen = (open) => {
    studioOpen = Boolean(open);
    ensureUniverseModal();
    if (modalRefs) {
      modalRefs.backdrop.setAttribute('data-open', studioOpen ? 'true' : 'false');
      if (studioOpen) renderUniverseModalState();
    }
    ensureSpatialRail();
  };

  const toggleStudio = () => setStudioOpen(!studioOpen);

  const createSwitchRow = (doc, labelText, initialOn, onToggle) => {
    const row = doc.createElement('div');
    row.className = 'agy-studio-toggle-row';
    const lbl = doc.createElement('span');
    lbl.textContent = labelText;
    const sw = doc.createElement('button');
    sw.type = 'button';
    sw.className = 'agy-studio-switch';
    sw.setAttribute('data-on', initialOn ? 'true' : 'false');
    sw.addEventListener('click', () => {
      const next = sw.getAttribute('data-on') !== 'true';
      sw.setAttribute('data-on', next ? 'true' : 'false');
      onToggle(next);
    });
    row.appendChild(lbl);
    row.appendChild(sw);
    return { row, sw };
  };

  const createSegmented = (doc, options, activeValue, onSelect) => {
    const wrap = doc.createElement('div');
    wrap.className = 'agy-studio-Segmented';
    for (const opt of options) {
      const b = doc.createElement('button');
      b.type = 'button';
      b.className = 'agy-studio-seg-btn';
      b.textContent = opt.label;
      b.setAttribute('data-active', opt.value === activeValue ? 'true' : 'false');
      b.addEventListener('click', () => onSelect(opt.value));
      wrap.appendChild(b);
    }
    return wrap;
  };

  const buildMiniWorldPreview = (doc, th) => {
    const pv = th.preview || {};
    const wrap = doc.createElement('div');
    wrap.className = 'agy-mini-world';
    wrap.style.background = pv.shell || '#06080E';

    const hint = pv.layoutHint || 'left-blossom';
    if (hint === 'top-ribbon') {
      const topBar = doc.createElement('div');
      topBar.style.cssText = `position:absolute;top:4px;left:18px;right:18px;height:6px;border-radius:99px;background:${pv.primary};`;
      const stage = doc.createElement('div');
      stage.style.cssText = `position:absolute;top:14px;left:10px;right:10px;bottom:6px;border-radius:6px;background:${pv.bg};border:1px solid ${pv.primary};`;
      wrap.appendChild(topBar);
      wrap.appendChild(stage);
    } else if (hint === 'bottom-tmux') {
      const stage = doc.createElement('div');
      stage.style.cssText = `position:absolute;top:4px;left:4px;right:4px;bottom:14px;background:${pv.bg};border:1px solid ${pv.primary};`;
      const bar = doc.createElement('div');
      bar.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:10px;background:${pv.primary};`;
      wrap.appendChild(stage);
      wrap.appendChild(bar);
    } else if (hint === 'bottom-crystal' || hint === 'bottom-orbital') {
      const left = doc.createElement('div');
      left.style.cssText = `position:absolute;top:5px;left:5px;width:24px;bottom:16px;border-radius:8px;background:${pv.card};border:1px solid ${pv.primary};`;
      const main = doc.createElement('div');
      main.style.cssText = `position:absolute;top:5px;left:33px;right:5px;bottom:16px;border-radius:8px;background:${pv.bg};border:1px solid ${pv.accent};`;
      const dock = doc.createElement('div');
      dock.style.cssText = `position:absolute;bottom:4px;left:22px;right:22px;height:8px;border-radius:99px;background:${pv.primary};`;
      wrap.appendChild(left);
      wrap.appendChild(main);
      wrap.appendChild(dock);
    } else {
      const rail = doc.createElement('div');
      rail.style.cssText = `width:12px;height:100%;background:${pv.card};border-right:1px solid ${pv.primary};`;
      const stage = doc.createElement('div');
      stage.style.cssText = `flex:1;margin:5px;border-radius:${hint === 'left-cyber' ? '2px' : '7px'};background:${pv.bg};border:1px solid ${pv.primary};`;
      wrap.appendChild(rail);
      wrap.appendChild(stage);
    }
    return wrap;
  };

  const ensureUniverseModal = () => {
    if (!g.document || !g.document.body || modalRefs) return;
    const doc = g.document;

    const backdrop = doc.createElement('div');
    backdrop.className = 'agy-studio-backdrop';
    backdrop.setAttribute('data-agy-i18n-skip', 'true');
    backdrop.addEventListener('click', () => setStudioOpen(false));

    const modal = doc.createElement('div');
    modal.className = 'agy-universe-modal';
    modal.setAttribute('data-agy-i18n-skip', 'true');
    modal.addEventListener('click', (e) => e.stopPropagation());

    const header = doc.createElement('div');
    header.className = 'agy-bento-header';
    const headLeft = doc.createElement('div');
    const title = doc.createElement('div');
    title.style.cssText = 'font-size:16px;font-weight:700;';
    const sub = doc.createElement('div');
    sub.style.cssText = 'font-size:12px;color:var(--muted-foreground);margin-top:2px;';
    headLeft.appendChild(title);
    headLeft.appendChild(sub);

    const closeBtn = doc.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = 'width:30px;height:30px;border-radius:999px;border:1px solid var(--border);background:var(--background);color:var(--foreground);cursor:pointer;';
    closeBtn.addEventListener('click', () => setStudioOpen(false));
    header.appendChild(headLeft);
    header.appendChild(closeBtn);

    const body = doc.createElement('div');
    body.className = 'agy-bento-body';

    const footer = doc.createElement('div');
    footer.className = 'agy-bento-footer';
    const hint = doc.createElement('span');
    const resetBtn = doc.createElement('button');
    resetBtn.type = 'button';
    resetBtn.style.cssText = 'padding:6px 12px;border-radius:9px;border:1px solid var(--border);background:var(--background);color:var(--foreground);font-size:12px;cursor:pointer;';
    resetBtn.addEventListener('click', () => {
      void ipc.invoke('agy-i18n:reset-ui').then(applyBundle).catch(() => {});
    });
    footer.appendChild(hint);
    footer.appendChild(resetBtn);

    modal.appendChild(header);
    modal.appendChild(body);
    modal.appendChild(footer);
    backdrop.appendChild(modal);
    doc.body.appendChild(backdrop);

    modalRefs = { backdrop, modal, title, sub, body, hint, resetBtn };
  };

  const renderUniverseModalState = () => {
    if (!modalRefs || !g.document) return;
    const doc = g.document;
    const t = getUiText();
    const ui = bundle.ui || {};
    const isZh = (bundle.locale || '').startsWith('zh');

    modalRefs.title.textContent = `✦ ${t.studioTitle}`;
    modalRefs.sub.textContent = t.studioSub;
    modalRefs.hint.textContent = t.shortcutsHint;
    modalRefs.resetBtn.textContent = t.resetBtn;
    clearChildren(modalRefs.body);

    // Bespoke Theme Universe Grid (2 cols x 4 rows)
    const grid = doc.createElement('div');
    grid.className = 'agy-universe-grid';
    for (const th of bundle.themes || []) {
      const card = doc.createElement('button');
      card.type = 'button';
      card.className = 'agy-universe-card';
      card.setAttribute('data-active', ui.theme === th.id ? 'true' : 'false');

      card.appendChild(buildMiniWorldPreview(doc, th));

      const info = doc.createElement('div');
      info.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;';
      const titleRow = doc.createElement('div');
      titleRow.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;';
      const nameEl = doc.createElement('span');
      nameEl.style.cssText = 'font-size:14px;font-weight:700;color:var(--foreground);';
      nameEl.textContent = `${ui.theme === th.id ? '✓ ' : ''}${isZh ? th.nameZh : th.name}`;
      const badgeEl = doc.createElement('span');
      badgeEl.style.cssText = `font-size:10px;padding:2px 7px;border-radius:999px;font-weight:700;background:${th.preview?.primary || '#6366F1'};color:${th.id === 'obsidian-gold' || th.id === 'matrix-hacker' || th.id === 'imperial-crimson' ? '#09090B' : '#FFF'};`;
      badgeEl.textContent = isZh ? th.badge : th.id;
      titleRow.appendChild(nameEl);
      titleRow.appendChild(badgeEl);

      const fxRow = doc.createElement('div');
      fxRow.style.cssText = 'font-size:11px;font-weight:600;color:var(--primary);';
      fxRow.textContent = isZh ? (th.fxTag || '') : (th.fxTagEn || '');

      const descRow = doc.createElement('div');
      descRow.style.cssText = 'font-size:11px;color:var(--muted-foreground);line-height:1.35;';
      descRow.textContent = isZh ? th.descriptionZh : th.description;

      info.appendChild(titleRow);
      info.appendChild(fxRow);
      info.appendChild(descRow);
      card.appendChild(info);

      card.addEventListener('click', () => {
        void sendUiPatch({ theme: th.id });
        showStudioToast(isZh ? `${th.nameZh} · ${th.badge}` : th.name);
      });
      grid.appendChild(card);
    }
    modalRefs.body.appendChild(grid);

    // Bottom Controls: Language + Motion FX & Font Scale (NO Dark/Light!)
    const controls = doc.createElement('div');
    controls.className = 'agy-universe-controls';

    const langBox = doc.createElement('div');
    langBox.className = 'agy-bento-box';
    const langLbl = doc.createElement('div');
    langLbl.style.cssText = 'font-size:11.5px;font-weight:700;color:var(--muted-foreground);';
    langLbl.textContent = t.secLang;
    langBox.appendChild(langLbl);
    langBox.appendChild(createSegmented(
      doc,
      (bundle.locales || []).map((l) => ({ value: l.code, label: l.nativeName })),
      bundle.locale || 'en',
      (code) => {
        void ipc.invoke('agy-i18n:set-locale', code).then(applyBundle).catch(() => {});
      },
    ));

    const fxBox = doc.createElement('div');
    fxBox.className = 'agy-bento-box';
    fxBox.appendChild(createSwitchRow(doc, t.fxToggle, ui.fxEnabled !== false, (v) => void sendUiPatch({ fxEnabled: v })).row);
    fxBox.appendChild(createSwitchRow(doc, t.progressiveProjects || 'Progressive Project Tree', ui.progressiveProjects !== false, (v) => void sendUiPatch({ progressiveProjects: v })).row);
    fxBox.appendChild(createSwitchRow(doc, t.telemetryHud || 'Composer Quota & Context HUD', ui.showTelemetryHud !== false, (v) => void sendUiPatch({ showTelemetryHud: v })).row);
    fxBox.appendChild(createSwitchRow(doc, t.homeLaunchpad, ui.homeLaunchpad !== false, (v) => void sendUiPatch({ homeLaunchpad: v })).row);

    const scaleRow = doc.createElement('div');
    scaleRow.className = 'agy-studio-toggle-row';
    const scaleLbl = doc.createElement('span');
    scaleLbl.textContent = `${t.scaleLabel}: ${Math.round((ui.fontScale || 1) * 100)}%`;
    const slider = doc.createElement('input');
    slider.type = 'range';
    slider.min = '0.90';
    slider.max = '1.15';
    slider.step = '0.02';
    slider.value = String(ui.fontScale || 1);
    slider.style.cssText = 'width:120px;accent-color:var(--primary);cursor:pointer;';
    slider.addEventListener('input', () => {
      scaleLbl.textContent = `${t.scaleLabel}: ${Math.round(Number(slider.value) * 100)}%`;
    });
    slider.addEventListener('change', () => {
      void sendUiPatch({ fontScale: Number(slider.value) });
    });
    scaleRow.appendChild(scaleLbl);
    scaleRow.appendChild(slider);
    fxBox.appendChild(scaleRow);

    controls.appendChild(langBox);
    controls.appendChild(fxBox);
    modalRefs.body.appendChild(controls);
  };

  // =========================================================================
  // 7. Progressive Project Accordion + Composer Telemetry HUD + Code Blocks
  // =========================================================================
  let progressiveInitialized = false;
  let progressiveListenerBound = false;
  let quotaCache = {
    gemini: { h5: null, d7: null },
    claude: { h5: null, d7: null },
  };

  const loadQuotaCache = () => {
    try {
      const raw = g.localStorage && g.localStorage.getItem('agy_nextui_quota_cache');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          if (parsed.gemini || parsed.claude) {
            quotaCache = {
              gemini: {
                h5: (parsed.gemini && parsed.gemini.h5) || null,
                d7: (parsed.gemini && parsed.gemini.d7) || null,
              },
              claude: {
                h5: (parsed.claude && parsed.claude.h5) || null,
                d7: (parsed.claude && parsed.claude.d7) || null,
              },
            };
          } else {
            quotaCache = {
              gemini: { h5: parsed.h5 || null, d7: parsed.d7 || null },
              claude: { h5: null, d7: null },
            };
          }
        }
      }
    } catch {}
  };
  loadQuotaCache();

  const extractGroupQuota = (seg) => {
    if (!seg) return { h5: null, d7: null };
    const m5 = seg.match(/(?:5\s*h(?:our)?|five[\s-]*hour|5\s*小时)[^0-9%]{0,36}(\d{1,3})\s*%/i);
    const m7 = seg.match(/(?:7\s*d(?:ay)?|weekly|7\s*天|每周)[^0-9%]{0,36}(\d{1,3})\s*%/i);
    let h5 = m5 && m5[1] ? `${m5[1]}%` : null;
    let d7 = m7 && m7[1] ? `${m7[1]}%` : null;
    if (!h5 && !d7) {
      const pcts = seg.match(/(\d{1,3})\s*%/g);
      if (pcts && pcts.length >= 2) {
        h5 = pcts[0].replace(/\s+/g, '');
        d7 = pcts[1].replace(/\s+/g, '');
      } else if (pcts && pcts.length === 1) {
        h5 = pcts[0].replace(/\s+/g, '');
      }
    }
    return { h5, d7 };
  };

  const harvestQuotaFromDom = () => {
    if (!g.document) return;
    const candidates = [];
    const panel = g.document.querySelector('[data-testid="model-quota-panel"]');
    if (panel) candidates.push(panel);
    for (const pop of g.document.querySelectorAll('[role="dialog"], [data-radix-popper-content-wrapper]')) {
      const txt = pop.textContent || '';
      if (txt.includes('%') && (/gemini/i.test(txt) || /claude/i.test(txt))) {
        candidates.push(pop);
      }
    }
    if (candidates.length === 0) return;

    let changed = false;
    for (const node of candidates) {
      const text = node.textContent || '';
      const gIdx = text.search(/Gemini\s*(?:Models|模型)?/i);
      const cIdx = text.search(/Claude\s*(?:and|&|\/|和)?\s*GPT(?:\s*(?:models|模型))?/i);

      let gSeg = '';
      let cSeg = '';
      if (gIdx !== -1 && cIdx !== -1) {
        if (gIdx < cIdx) {
          gSeg = text.slice(gIdx, cIdx);
          cSeg = text.slice(cIdx);
        } else {
          cSeg = text.slice(cIdx, gIdx);
          gSeg = text.slice(gIdx);
        }
      } else if (gIdx !== -1) {
        gSeg = text.slice(gIdx);
      } else if (cIdx !== -1) {
        cSeg = text.slice(cIdx);
      } else {
        gSeg = text;
      }

      const gq = extractGroupQuota(gSeg);
      const cq = extractGroupQuota(cSeg);
      if (gq.h5 && quotaCache.gemini.h5 !== gq.h5) { quotaCache.gemini.h5 = gq.h5; changed = true; }
      if (gq.d7 && quotaCache.gemini.d7 !== gq.d7) { quotaCache.gemini.d7 = gq.d7; changed = true; }
      if (cq.h5 && quotaCache.claude.h5 !== cq.h5) { quotaCache.claude.h5 = cq.h5; changed = true; }
      if (cq.d7 && quotaCache.claude.d7 !== cq.d7) { quotaCache.claude.d7 = cq.d7; changed = true; }
    }

    if (changed) {
      try {
        g.localStorage && g.localStorage.setItem('agy_nextui_quota_cache', JSON.stringify(quotaCache));
      } catch {}
    }
  };

  const applyProgressiveProjects = () => {
    if (!g.document || !bundle.ui || !bundle.ui.enabled || bundle.ui.progressiveProjects === false) return;
    const doc = g.document;
    const headers = doc.querySelectorAll('[data-testid="project-header"]');
    if (!headers || headers.length === 0) return;

    if (!progressiveInitialized) {
      progressiveInitialized = true;
      for (const h of headers) {
        if (h.getAttribute('aria-expanded') === 'true' && typeof h.click === 'function') {
          h.click();
        }
      }
    }

    if (!progressiveListenerBound && doc.body) {
      progressiveListenerBound = true;
      doc.body.addEventListener('click', (ev) => {
        if (!bundle.ui || bundle.ui.progressiveProjects === false) return;
        const target = ev && ev.target && typeof ev.target.closest === 'function'
          ? ev.target.closest('[data-testid="project-header"]')
          : null;
        if (!target) return;
        // Accordion drill-down: when opening one project, collapse other expanded projects
        if (target.getAttribute('aria-expanded') === 'false') {
          for (const other of doc.querySelectorAll('[data-testid="project-header"][aria-expanded="true"]')) {
            if (other !== target && typeof other.click === 'function') {
              other.click();
            }
          }
        }
      }, true);
    }
  };

  const ensureComposerTelemetryHud = () => {
    if (!g.document) return;
    const doc = g.document;
    const ui = bundle.ui || {};
    const existing = doc.getElementById('agy-composer-hud');

    if (!ui.enabled || ui.theme === 'native-original' || ui.showTelemetryHud === false) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }

    harvestQuotaFromDom();

    const hasLayout = Boolean(
      doc.body &&
      typeof doc.body.getBoundingClientRect === 'function' &&
      doc.body.getBoundingClientRect().width > 0
    );
    const isVisibleEl = (el) => {
      if (!el || !el.isConnected) return false;
      if (!hasLayout || typeof el.getBoundingClientRect !== 'function') return true;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const pickPreferred = (nodeList) => {
      if (!nodeList || nodeList.length === 0) return null;
      for (let i = nodeList.length - 1; i >= 0; i--) {
        if (isVisibleEl(nodeList[i])) return nodeList[i];
      }
      return nodeList[nodeList.length - 1];
    };

    const activeInputBox = pickPreferred(doc.querySelectorAll('[data-testid="agent-input-box"]'));
    const scope = activeInputBox || doc;

    // Target the BOTTOM row of the visible composer (the flex row containing chat-composer-send-wrapper),
    // falling back to input-box-bottom-toolbar or the bottom action row inside agent-input-box.
    const sendWrap = pickPreferred(scope.querySelectorAll('[data-testid="chat-composer-send-wrapper"]'));
    let targetRow = null;
    let insertBeforeNode = null;
    if (sendWrap && sendWrap.parentElement && isVisibleEl(sendWrap.parentElement)) {
      targetRow = sendWrap.parentElement;
      insertBeforeNode = targetRow.firstElementChild === existing
        ? existing.nextElementSibling
        : (targetRow.firstElementChild || sendWrap);
    }
    if (!targetRow) {
      const toolbar = pickPreferred(scope.querySelectorAll('[data-testid="input-box-bottom-toolbar"]'));
      if (toolbar) {
        targetRow = toolbar;
        insertBeforeNode = toolbar.lastElementChild;
      }
    }
    if (!targetRow && activeInputBox) {
      const candidates = [];
      for (const el of activeInputBox.querySelectorAll('div')) {
        if (!isVisibleEl(el) || el === existing) continue;
        const btns = el.querySelectorAll('button');
        if (btns.length >= 2 && btns.length <= 8 && el.children.length >= 2) {
          candidates.push(el);
        }
      }
      if (candidates.length > 0) {
        targetRow = candidates[candidates.length - 1];
        insertBeforeNode = targetRow.lastElementChild;
      }
    }
    if (!targetRow) return;

    let hud = existing;
    if (!hud) {
      hud = doc.createElement('button');
      hud.type = 'button';
      hud.id = 'agy-composer-hud';
      hud.setAttribute('data-agy-i18n-skip', 'true');
      hud.addEventListener('click', (ev) => {
        ev.stopPropagation();
        clickNativeTarget(['[data-testid="settings-button"]']);
      });
    }
    if (hud.parentNode !== targetRow) {
      if (hud.parentNode) hud.parentNode.removeChild(hud);
      if (insertBeforeNode && insertBeforeNode.parentNode === targetRow) {
        targetRow.insertBefore(hud, insertBeforeNode);
      } else {
        targetRow.appendChild(hud);
      }
    }

    const vp = pickPreferred(doc.querySelectorAll('[data-testid="autoscroll-viewport"]'));
    const chars = vp ? (vp.textContent || '').length : 0;
    const estPct = chars > 80 ? Math.min(99, Math.max(1, Math.round((chars / 4) / 2000))) : 0;
    const isZh = (bundle.locale || '').startsWith('zh');

    const fmtPair = (g) => `${(g && g.h5) || '--'}/${(g && g.d7) || '--'}`;
    const gemStr = fmtPair(quotaCache.gemini);
    const claudeStr = fmtPair(quotaCache.claude);
    hud.title = isZh
      ? `Gemini 5h/7d: ${gemStr} | Claude/GPT 5h/7d: ${claudeStr} | 上下文: ${estPct}%\n点击前往「模型与用量」查看或刷新实时配额`
      : `Gemini 5h/7d: ${gemStr} | Claude/GPT 5h/7d: ${claudeStr} | Context: ${estPct}%\nClick to open Models & Usage quota details`;

    clearChildren(hud);
    const addMetric = (label, val, addSep) => {
      const m = doc.createElement('span');
      m.className = 'agy-hud-metric';
      const l = doc.createElement('span');
      l.textContent = label;
      const v = doc.createElement('span');
      v.className = 'agy-hud-val';
      v.textContent = val;
      m.appendChild(l);
      m.appendChild(v);
      hud.appendChild(m);
      if (addSep) {
        const sep = doc.createElement('span');
        sep.className = 'agy-hud-sep';
        sep.textContent = '·';
        hud.appendChild(sep);
      }
    };

    addMetric('Gemini ', gemStr, true);
    addMetric('Claude/GPT ', claudeStr, true);
    addMetric(isZh ? '上下文 ' : 'Ctx ', `${estPct}%`, false);
  };

  const SETTINGS_CARD_ID = 'agy-i18n-settings-card';

  const ensureSettingsLanguageCard = () => {
    if (!g.document || !bundle.config || bundle.config.injectSettingsUi === false) return;
    const doc = g.document;
    let appContainer = null;
    if (doc.querySelector('[data-testid="settings-sidebar"]')) {
      const stack = doc.querySelector('.max-w-2xl');
      if (stack && stack.lastElementChild) appContainer = stack.lastElementChild;
    }
    if (!appContainer) {
      for (const h of doc.querySelectorAll('h2')) {
        const txt = (h.textContent || '').trim();
        if (txt === 'Application' || txt === translateText('Application') || txt === 'Appearance' || txt === translateText('Appearance')) {
          const stack = h.closest('.max-w-2xl');
          if (stack && stack.lastElementChild) {
            appContainer = stack.lastElementChild;
            break;
          }
        }
      }
    }
    if (!appContainer) return;

    let wrapper = doc.getElementById(SETTINGS_CARD_ID);
    if (!wrapper) {
      wrapper = doc.createElement('div');
      wrapper.id = SETTINGS_CARD_ID;
      wrapper.className = 'space-y-2';
      wrapper.setAttribute('data-agy-i18n-skip', 'true');

      const card = doc.createElement('div');
      card.className = 'agy-card bg-transparent rounded-xl border border-border overflow-hidden';
      const row = doc.createElement('div');
      row.className = 'py-3 px-4 w-full flex justify-between gap-4 items-center';

      const left = doc.createElement('div');
      left.className = 'flex-1 flex flex-col gap-0.5';
      const labelEl = doc.createElement('span');
      labelEl.className = 'text-foreground font-medium';
      labelEl.dataset.agyRole = 'label';
      const descEl = doc.createElement('span');
      descEl.className = 'text-sm text-muted-foreground';
      descEl.dataset.agyRole = 'desc';
      left.appendChild(labelEl);
      left.appendChild(descEl);

      const right = doc.createElement('div');
      right.className = 'shrink-0 flex items-center gap-2';
      const studioBtn = doc.createElement('button');
      studioBtn.type = 'button';
      studioBtn.dataset.agyRole = 'open-studio';
      studioBtn.style.cssText = 'background:var(--primary);color:var(--primary-foreground,#FFF);border:none;border-radius:999px;padding:6px 14px;font-size:12.5px;font-weight:700;cursor:pointer;';
      studioBtn.addEventListener('click', () => setStudioOpen(true));
      right.appendChild(studioBtn);

      row.appendChild(left);
      row.appendChild(right);
      card.appendChild(row);
      wrapper.appendChild(card);
      appContainer.insertBefore(wrapper, appContainer.firstChild);
    }

    const t = getUiText();
    const labelEl = wrapper.querySelector('[data-agy-role="label"]');
    const descEl = wrapper.querySelector('[data-agy-role="desc"]');
    const studioBtn = wrapper.querySelector('[data-agy-role="open-studio"]');
    if (labelEl) labelEl.textContent = t.studioTitle;
    if (descEl) descEl.textContent = t.studioSub;
    if (studioBtn) studioBtn.textContent = t.openStudioBtn;
  };

  const enhanceCodeBlocks = () => {
    if (!g.document || !bundle.ui || bundle.ui.codeBlockEnhancer === false) return;
    const doc = g.document;
    const t = getUiText();
    for (const pre of doc.querySelectorAll('[data-testid="agent-response"] pre')) {
      if (pre.closest('.monaco-editor, .xterm')) continue;
      if (pre.querySelector('.agy-code-copy-btn') || pre.querySelector('button')) continue;
      if (pre.parentElement && pre.parentElement.querySelector('button')) continue;
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'agy-code-copy-btn';
      btn.setAttribute('data-agy-i18n-skip', 'true');
      btn.textContent = t.copyCode;
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const codeEl = pre.querySelector('code');
        const raw = (codeEl ? codeEl.innerText : pre.innerText) || '';
        if (g.navigator?.clipboard?.writeText) {
          g.navigator.clipboard.writeText(raw).then(() => {
            btn.setAttribute('data-copied', 'true');
            btn.textContent = getUiText().copiedCode;
            setTimeout(() => {
              btn.removeAttribute('data-copied');
              btn.textContent = getUiText().copyCode;
            }, 1500);
          }).catch(() => {});
        }
      });
      pre.appendChild(btn);
    }
  };

  let boundViewport = null;
  let quickNavEl = null;

  const ensureQuickScrollNav = () => {
    if (!g.document || !g.document.body) return;
    const doc = g.document;
    const t = getUiText();
    if (!quickNavEl) {
      quickNavEl = doc.createElement('div');
      quickNavEl.className = 'agy-quick-nav';
      quickNavEl.setAttribute('data-agy-i18n-skip', 'true');

      const upBtn = doc.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'agy-quick-nav-btn';
      upBtn.title = t.prevTurnTitle;
      upBtn.textContent = '↑';
      upBtn.addEventListener('click', () => {
        if (boundViewport) boundViewport.scrollTo({ top: Math.max(0, boundViewport.scrollTop - boundViewport.clientHeight * 0.85), behavior: 'smooth' });
      });

      const downBtn = doc.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'agy-quick-nav-btn';
      downBtn.title = t.bottomTitle;
      downBtn.textContent = '↓';
      downBtn.addEventListener('click', () => {
        if (boundViewport) boundViewport.scrollTo({ top: boundViewport.scrollHeight, behavior: 'smooth' });
      });

      quickNavEl.appendChild(upBtn);
      quickNavEl.appendChild(downBtn);
      doc.body.appendChild(quickNavEl);
    }

    const vp = doc.querySelector('[data-testid="autoscroll-viewport"]');
    if (vp !== boundViewport) {
      boundViewport = vp;
      if (boundViewport) {
        let scrollTick = false;
        boundViewport.addEventListener('scroll', () => {
          if (scrollTick) return;
          scrollTick = true;
          g.requestAnimationFrame(() => {
            scrollTick = false;
            if (!boundViewport || !quickNavEl) return;
            const show = (bundle.ui?.quickScrollNav !== false) && boundViewport.scrollHeight > boundViewport.clientHeight * 1.6;
            quickNavEl.setAttribute('data-visible', show ? 'true' : 'false');
          });
        }, { passive: true });
      }
    }
  };

  // =========================================================================
  // 8. Two-Tier 120fps Scheduler (Zero Self-Loop, Zero Streaming Reflows)
  // =========================================================================
  let textRafScheduled = false;
  let structuralTimer = null;
  const pendingTextNodes = new Set();
  const pendingElements = new Set();

  const runStructuralPass = () => {
    structuralTimer = null;
    if (!g.document || !g.document.body || applying) return;
    applying = true;
    try {
      ensureSpatialRail();
      ensureHomeLaunchpad();
      applyProgressiveProjects();
      ensureComposerTelemetryHud();
      syncVectorSkinFrames();
      ensureSettingsLanguageCard();
      enhanceCodeBlocks();
      ensureQuickScrollNav();
      if (g.document.title) {
        if (rawDocTitle === null || g.document.title !== appliedDocTitle) {
          rawDocTitle = g.document.title;
          appliedDocTitle = g.document.title;
        }
        const nextTitle = bundle.locale === 'en' ? rawDocTitle : translateText(rawDocTitle);
        if (nextTitle !== g.document.title) {
          appliedDocTitle = nextTitle;
          g.document.title = nextTitle;
        }
      }
    } finally {
      if (observer && typeof observer.takeRecords === 'function') observer.takeRecords();
      applying = false;
    }
  };

  const scheduleStructuralPass = (delayMs = 110) => {
    if (structuralTimer !== null) return;
    structuralTimer = setTimeout(runStructuralPass, delayMs);
  };

  const flushTextAndElementTranslations = () => {
    textRafScheduled = false;
    if (!g.document || !g.document.body || applying) return;
    applying = true;
    try {
      if (pendingTextNodes.size > 0) {
        for (const tn of pendingTextNodes) {
          if (tn && tn.isConnected) processTextNode(tn);
        }
        pendingTextNodes.clear();
      }
      if (pendingElements.size > 0) {
        for (const el of pendingElements) {
          if (el && el.isConnected) translateSubtree(el);
        }
        pendingElements.clear();
      }
      if (g.document.documentElement) {
        g.document.documentElement.lang = bundle.locale || 'en';
      }
    } finally {
      if (observer && typeof observer.takeRecords === 'function') observer.takeRecords();
      applying = false;
    }
  };

  const scheduleFastTranslate = () => {
    if (textRafScheduled) return;
    textRafScheduled = true;
    if (typeof g.requestAnimationFrame === 'function') {
      g.requestAnimationFrame(flushTextAndElementTranslations);
    } else {
      setTimeout(flushTextAndElementTranslations, 16);
    }
  };

  const applyBundle = (nextBundle) => {
    if (!nextBundle || typeof nextBundle !== 'object') return;
    bundle = {
      ...bundle,
      ...nextBundle,
      ui: { ...bundle.ui, ...(nextBundle.ui || {}) },
    };
    compiledPatterns = compilePatterns(bundle.patterns);
    syncStudioStyles();
    if (g.document && g.document.body) {
      pendingTextNodes.clear();
      pendingElements.clear();
      pendingElements.add(g.document.body);
      flushTextAndElementTranslations();
      runStructuralPass();
      if (studioOpen) renderUniverseModalState();
    }
  };

  let observer = null;

  const startObserver = () => {
    if (!g.document || !g.document.body || observer) return;
    syncStudioStyles();
    if (typeof g.MutationObserver === 'function') {
      observer = new g.MutationObserver((mutations) => {
        if (applying) return;
        let sawElementMount = false;
        for (const m of mutations) {
          if (m.type === 'characterData') {
            pendingTextNodes.add(m.target);
          } else if (m.type === 'attributes') {
            if (m.target && m.target.nodeType === 1) {
              applying = true;
              try {
                processElementAttrs(m.target);
              } finally {
                if (observer && typeof observer.takeRecords === 'function') observer.takeRecords();
                applying = false;
              }
            }
          } else if (m.addedNodes) {
            for (const n of m.addedNodes) {
              if (n.nodeType === 3) pendingTextNodes.add(n);
              else if (n.nodeType === 1) {
                pendingElements.add(n);
                sawElementMount = true;
              }
            }
          }
        }
        if (pendingTextNodes.size > 0 || pendingElements.size > 0) scheduleFastTranslate();
        if (sawElementMount) scheduleStructuralPass(110);
      });
      observer.observe(g.document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATTRS,
      });
    }
    pendingElements.add(g.document.body);
    scheduleFastTranslate();
    runStructuralPass();
  };

  const healBackdrop = () => {
    if (fxActiveType !== 'none') {
      const w = Math.max(320, g.innerWidth || 1280);
      const h = Math.max(240, g.innerHeight || 800);
      if (bgCanvas) { bgCanvas.width = w; bgCanvas.height = h; }
      if (fxCanvas) { fxCanvas.width = w; fxCanvas.height = h; }
      initFxParticles(fxActiveType, w, h);
      if (bgCanvas && typeof bgCanvas.getContext === 'function') {
        const bctx = bgCanvas.getContext('2d');
        if (bctx) drawBackdropFrame(bctx, fxActiveType, w, h, 0);
      }
    }
    if (bgImageLayer && loadedBgUri) {
      bgImageLayer.style.display = 'block';
      bgImageLayer.style.backgroundImage = `url("${loadedBgUri}")`;
    }
  };
  g.addEventListener?.('resize', () => {
    healBackdrop();
    syncVectorSkinFrames();
  });
  g.document?.addEventListener?.('visibilitychange', () => {
    if (!g.document.hidden) healBackdrop();
  });
  try {
    // Device-pixel-ratio change = window moved to a display with a different scale factor.
    const watchDpr = () => {
      const mq = g.matchMedia && g.matchMedia(`(resolution: ${g.devicePixelRatio || 1}dppx)`);
      if (mq && typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', () => { healBackdrop(); watchDpr(); }, { once: true });
      }
    };
    watchDpr();
  } catch {}

  g.addEventListener?.('keydown', (ev) => {
    if (!ev) return;
    const cmdOrCtrl = g.navigator?.platform?.includes('Mac') ? ev.metaKey : ev.ctrlKey;
    if (cmdOrCtrl && ev.altKey && !ev.shiftKey) {
      const k = (ev.key || '').toLowerCase();
      if (k === 'u' || ev.code === 'KeyU') {
        ev.preventDefault();
        toggleStudio();
      } else if (k === 'z' || ev.code === 'KeyZ') {
        ev.preventDefault();
        void sendUiPatch({ zenMode: !(bundle.ui && bundle.ui.zenMode) });
      }
    } else if (ev.key === 'Escape' && studioOpen) {
      ev.preventDefault();
      setStudioOpen(false);
    }
  }, true);

  try {
    if (ctxBridge && typeof ctxBridge.exposeInMainWorld === 'function') {
      const api = {
        getLocale: () => bundle.locale,
        getLocales: () => bundle.locales,
        setLocale: (locCode) => ipc.invoke('agy-i18n:set-locale', locCode).then((res) => {
          applyBundle(res);
          return res;
        }),
        openStudio: () => setStudioOpen(true),
        closeStudio: () => setStudioOpen(false),
        toggleStudio,
        getUiConfig: () => bundle.ui,
        updateUiConfig: (patch) => sendUiPatch(patch),
        resetUiConfig: () => ipc.invoke('agy-i18n:reset-ui').then(applyBundle),
        openLocalesDir: () => ipc.invoke('agy-i18n:open-locales-dir'),
      };
      ctxBridge.exposeInMainWorld('__AGY_I18N__', api);
      ctxBridge.exposeInMainWorld('__AGY_STUDIO__', api);
    }
  } catch {}

  ipc.on('agy-i18n:locale-changed', (_ev, nextBundle) => {
    applyBundle(nextBundle);
  });

  ipc.on('agy-i18n:toggle-studio', () => {
    toggleStudio();
  });

  ipc.invoke('agy-i18n:get-bundle').then((initial) => {
    applyBundle(initial);
  }).catch(() => {});

  if (g.document && g.document.readyState === 'loading') {
    g.document.addEventListener('DOMContentLoaded', startObserver);
  } else {
    startObserver();
  }
})();
