'use strict';

const { getThemeById, normalizeUiConfig } = require('./themes');

/**
 * Antigravity v7.0 — Bespoke Skin Kits.
 *
 * Every theme owns a complete, independent skin kit:
 *   - panel geometry (chamfer / rounded / zero-radius / hand-drawn / asymmetric)
 *   - CSS-native vector ornaments (corner brackets, snow caps, lanterns, seals,
 *     bamboo stalks, terminal labels, water beads, neon rings ...)
 *   - button language (shape, material, hover physics)
 *   - message bubble shapes & typography
 *
 * All ornaments are drawn with pseudo-elements + gradients/masks attached to the
 * element itself, so they follow size changes instantly (zero JS, zero lag,
 * CSP-safe, no DOM injected into React trees).
 */

const SIDE = '[data-testid="sidebar-split"] > :first-child > div';
const SETS = '[data-testid="settings-sidebar"]';
const RAIL = '#agy-next-rail';
const COMP = 'body .surface-composer';
const AGENT = '[data-testid="agent-response"]';
const USER = '[data-testid="user-message-bubble"]';
const CARD = '.agy-launchpad-card';
const NEWBTN = '[data-testid="new-conversation-button"]';
const SEND = '[data-testid="chat-composer-send-wrapper"] button:not(:disabled)';

const ps = (arr, p) => arr.map((s) => `${s}${p}`).join(',\n');
const sel = (arr) => arr.join(',\n');
const PSEUDO = "content:'';position:absolute;pointer-events:none;z-index:3;";
const MASK_RING = '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;';

const chamfer = (c) => `polygon(${c}px 0,calc(100% - ${c}px) 0,100% ${c}px,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,${c}px 100%,0 calc(100% - ${c}px),0 ${c}px)`;
const asym = (c) => `polygon(${c}px 0,100% 0,100% calc(100% - ${c}px),calc(100% - ${c}px) 100%,0 100%,0 ${c}px)`;

const diag = (deg, pos, c, col, w) => `linear-gradient(${deg}deg,transparent 50%,${col} 50%,${col} calc(50% + ${w}px),transparent calc(50% + ${w}px)) ${pos}/${c}px ${c}px no-repeat`;
const diagonals = (c, col, w) => [
  diag(135, 'left top', c, col, w),
  diag(225, 'right top', c, col, w),
  diag(315, 'right bottom', c, col, w),
  diag(45, 'left bottom', c, col, w),
];
// L-brackets that start right after a chamfer cut `c` along each edge.
const edgeBrackets = (c, L, t, col) => {
  const g = `linear-gradient(${col},${col})`;
  return [
    `${g} left ${c}px top 0/${L}px ${t}px no-repeat`, `${g} left 0 top ${c}px/${t}px ${L}px no-repeat`,
    `${g} right ${c}px top 0/${L}px ${t}px no-repeat`, `${g} right 0 top ${c}px/${t}px ${L}px no-repeat`,
    `${g} left ${c}px bottom 0/${L}px ${t}px no-repeat`, `${g} left 0 bottom ${c}px/${t}px ${L}px no-repeat`,
    `${g} right ${c}px bottom 0/${L}px ${t}px no-repeat`, `${g} right 0 bottom ${c}px/${t}px ${L}px no-repeat`,
  ];
};
// L-brackets sitting in each corner, inset by `o`.
const cornerBrackets = (o, L, t, col) => {
  const g = `linear-gradient(${col},${col})`;
  return [
    `${g} left ${o}px top ${o}px/${L}px ${t}px no-repeat`, `${g} left ${o}px top ${o}px/${t}px ${L}px no-repeat`,
    `${g} right ${o}px top ${o}px/${L}px ${t}px no-repeat`, `${g} right ${o}px top ${o}px/${t}px ${L}px no-repeat`,
    `${g} left ${o}px bottom ${o}px/${L}px ${t}px no-repeat`, `${g} left ${o}px bottom ${o}px/${t}px ${L}px no-repeat`,
    `${g} right ${o}px bottom ${o}px/${L}px ${t}px no-repeat`, `${g} right ${o}px bottom ${o}px/${t}px ${L}px no-repeat`,
  ];
};

// ===========================================================================
// Skin Kits
// ===========================================================================
function kit(themeId) {
  switch (themeId) {
    // -----------------------------------------------------------------------
    // 黑金奢华 — chamfered 24K armor, double frames, gold-ingot buttons
    // -----------------------------------------------------------------------
    case 'obsidian-gold': {
      const BOX = [RAIL, SIDE, SETS, COMP];
      const SMALL = [CARD, USER];
      return {
        vars: {
          '--agy-radius': '0px',
          '--agy-bubble-radius': '0px',
          '--agy-btn-radius': '0px',
          '--agy-pill-radius': '0px',
          '--agy-btn-clip': chamfer(7),
          '--agy-glass-bg': 'rgba(16, 12, 8, 0.60)',
          '--agy-glass-sheen': 'linear-gradient(160deg, rgba(253,224,141,0.10), transparent 40%, rgba(253,224,141,0.05))',
          '--agy-glass-border': 'rgba(229, 184, 75, 0.62)',
          '--agy-glass-shadow': 'inset 0 1px 0 rgba(253,230,138,0.22), 0 20px 50px -14px rgba(0,0,0,0.9)',
          '--agy-blur': '18px',
          '--agy-btn-hover-bg': 'rgba(229, 184, 75, 0.16)',
          '--agy-btn-hover-border': 'rgba(245, 208, 97, 0.75)',
          '--agy-btn-hover-shadow': '0 0 14px -2px rgba(229,184,75,0.55)',
          '--agy-primary-bg': 'linear-gradient(135deg, #FFF3C4 0%, #F5D061 28%, #C9962E 62%, #8A6417 100%)',
          '--agy-primary-color': '#1A1206',
          '--agy-primary-border': 'rgba(255, 240, 190, 0.75)',
          '--agy-primary-shadow': 'inset 0 1px 0 rgba(255,255,255,0.6), 0 6px 18px -4px rgba(229,184,75,0.6)',
          '--agy-display-font': "'Charter', 'Iowan Old Style', 'Songti SC', Georgia, serif",
        },
        css: `
@keyframes agy-gold-shimmer { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
${sel(BOX)} { clip-path: ${chamfer(14)} !important; border-radius: 0 !important; }
${sel(SMALL)} { clip-path: ${chamfer(10)} !important; border-radius: 0 !important; }
${ps(BOX, '::before')} { ${PSEUDO} inset: -1px; background: ${[...diagonals(14, 'rgba(245,208,97,0.9)', 1.3), ...edgeBrackets(14, 24, 2.5, '#FDE68A')].join(',')}; }
${ps(SMALL, '::before')} { ${PSEUDO} inset: -1px; background: ${[...diagonals(10, 'rgba(245,208,97,0.85)', 1.2), ...edgeBrackets(10, 14, 2, '#FDE68A')].join(',')}; }
${ps([RAIL, SIDE, SETS], '::after')} { ${PSEUDO} inset: 5px; border: 1px solid rgba(229,184,75,0.22); clip-path: ${chamfer(10)}; }
${AGENT} { border-radius: 2px !important; border-top: 2px solid #E5B84B !important; }
${AGENT}::before { ${PSEUDO} inset: -1px; background: ${cornerBrackets(0, 18, 2, '#F5D061').join(',')}; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2, .max-w-2xl h2 {
  font-family: var(--agy-display-font) !important;
  background: linear-gradient(120deg, #FFF7DB 15%, #F5D061 50%, #C7922B 85%); background-size: 200% auto;
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; animation: agy-gold-shimmer 7s ease infinite;
}
`,
      };
    }

    // -----------------------------------------------------------------------
    // 冰雪水晶 — frosted crystal islands with snow drifts & snowflakes
    // -----------------------------------------------------------------------
    case 'prism-crystal': {
      const SNOW = [RAIL, SIDE, COMP, AGENT, CARD];
      return {
        vars: {
          '--agy-radius': '22px',
          '--agy-bubble-radius': '22px 22px 6px 22px',
          '--agy-btn-radius': '14px',
          '--agy-pill-radius': '999px',
          '--agy-glass-bg': 'rgba(240, 248, 255, 0.50)',
          '--agy-glass-sheen': 'linear-gradient(160deg, rgba(255,255,255,0.68), rgba(255,255,255,0.12) 45%, rgba(255,255,255,0.36))',
          '--agy-glass-border': 'rgba(255, 255, 255, 0.90)',
          '--agy-glass-shadow': 'inset 0 1.5px 1px rgba(255,255,255,0.95), inset 0 -1px 1px rgba(30,64,175,0.06), 0 16px 40px -12px rgba(30,64,175,0.22)',
          '--agy-blur': '22px',
          '--agy-btn-hover-bg': 'rgba(255, 255, 255, 0.72)',
          '--agy-btn-hover-border': 'rgba(147, 197, 253, 0.9)',
          '--agy-btn-hover-shadow': '0 6px 16px -4px rgba(59,130,246,0.35), inset 0 1px 0 #fff',
          '--agy-primary-bg': 'linear-gradient(160deg, #E0F2FE 0%, #7DD3FC 35%, #3B82F6 100%)',
          '--agy-primary-color': '#FFFFFF',
          '--agy-primary-border': 'rgba(255, 255, 255, 0.95)',
          '--agy-primary-shadow': 'inset 0 2px 4px rgba(255,255,255,0.7), 0 8px 20px -6px rgba(59,130,246,0.5)',
        },
        css: `
${sel([...SNOW, NEWBTN])} { overflow: visible !important; }
${ps(SNOW, '::before')} {
  ${PSEUDO} z-index: 5; left: 10px; right: 10px; top: -8px; height: 15px; border-radius: 10px 10px 4px 4px;
  background:
    radial-gradient(circle at 50% 100%, #fff 62%, transparent 64%) 0 100%/26px 15px repeat-x,
    radial-gradient(circle at 50% 100%, #fff 60%, transparent 62%) 13px 100%/40px 12px repeat-x,
    linear-gradient(#fff, #fff) 0 100%/100% 5px no-repeat;
  filter: drop-shadow(0 2px 2px rgba(59,130,246,0.45)) drop-shadow(0 0 1px rgba(147,197,253,0.9));
}
${RAIL}::before { left: 4px; right: 4px; }
${NEWBTN}::before {
  ${PSEUDO} z-index: 5; left: 6px; right: 6px; top: -6px; height: 11px;
  background:
    radial-gradient(circle at 50% 100%, #fff 62%, transparent 64%) 0 100%/20px 11px repeat-x,
    linear-gradient(#fff, #fff) 0 100%/100% 4px no-repeat;
  filter: drop-shadow(0 1px 2px rgba(59,130,246,0.3));
}
${ps([SIDE, COMP, AGENT], '::after')} { ${PSEUDO} content: '❄'; top: 10px; right: 14px; font-size: 13px; line-height: 1; color: #93C5FD; text-shadow: 0 0 6px rgba(255,255,255,0.9); }
${USER} { background-image: linear-gradient(135deg, rgba(239,246,255,0.92), rgba(224,231,255,0.86)) !important; }
`,
      };
    }

    // -----------------------------------------------------------------------
    // 大红大金 — lacquer panels, double gold frame, palace lattice corners
    // -----------------------------------------------------------------------
    case 'imperial-crimson': {
      const BOX = [RAIL, SIDE, SETS, COMP, AGENT];
      return {
        vars: {
          '--agy-radius': '6px',
          '--agy-bubble-radius': '8px 8px 2px 8px',
          '--agy-btn-radius': '4px',
          '--agy-pill-radius': '4px',
          '--agy-glass-bg': 'rgba(50, 7, 11, 0.64)',
          '--agy-glass-sheen': 'linear-gradient(170deg, rgba(254,240,138,0.08), transparent 45%)',
          '--agy-glass-border': 'rgba(245, 179, 36, 0.70)',
          '--agy-glass-shadow': 'inset 0 1px 0 rgba(254,240,138,0.18), 0 18px 44px -12px rgba(0,0,0,0.75)',
          '--agy-blur': '16px',
          '--agy-btn-hover-bg': 'rgba(153, 27, 27, 0.65)',
          '--agy-btn-hover-border': '#F5B324',
          '--agy-btn-hover-shadow': '0 0 12px -2px rgba(245,179,36,0.6)',
          '--agy-primary-bg': 'linear-gradient(180deg, #FDE68A 0%, #F59E0B 55%, #B45309 100%)',
          '--agy-primary-color': '#3B0508',
          '--agy-primary-border': '#FEF3C7',
          '--agy-primary-shadow': 'inset 0 1px 0 rgba(255,255,255,0.6), 0 6px 16px -4px rgba(245,158,11,0.6)',
          '--agy-display-font': "'Songti SC', 'Source Han Serif SC', Georgia, serif",
        },
        css: `
${sel(BOX)} { border-width: 1.5px !important; }
${ps(BOX, '::before')} { ${PSEUDO} inset: 0; background: ${[...cornerBrackets(2, 20, 3, '#F5B324'), ...cornerBrackets(9, 7, 2, 'rgba(253,224,71,0.85)')].join(',')}; }
${ps(BOX, '::after')} { ${PSEUDO} inset: 4px; border: 1px solid rgba(245,179,36,0.32); border-radius: 3px; }
${USER} { background-image: linear-gradient(135deg, #9F1239 0%, #7F1D1D 100%) !important; border: 1.5px solid #F5B324 !important; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2, .max-w-2xl h2 {
  font-family: var(--agy-display-font) !important; letter-spacing: 0.06em !important;
  background: linear-gradient(180deg, #FEF08A 0%, #F59E0B 65%, #D97706 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
}
`,
      };
    }

    // -----------------------------------------------------------------------
    // 矩阵黑客 — terminal boxes with ┤labels├, scanlines, bracket buttons
    // -----------------------------------------------------------------------
    case 'matrix-hacker':
      return {
        vars: {
          '--agy-radius': '0px',
          '--agy-bubble-radius': '0px',
          '--agy-btn-radius': '0px',
          '--agy-pill-radius': '0px',
          '--agy-glass-bg': 'rgba(2, 10, 4, 0.74)',
          '--agy-glass-sheen': 'repeating-linear-gradient(0deg, rgba(0,255,102,0.035) 0 1px, transparent 1px 3px)',
          '--agy-glass-border': 'rgba(0, 255, 102, 0.55)',
          '--agy-glass-shadow': '0 0 24px -8px rgba(0,255,102,0.35)',
          '--agy-blur': '8px',
          '--agy-btn-hover-bg': '#00FF66',
          '--agy-btn-hover-border': '#00FF66',
          '--agy-btn-hover-color': '#021207',
          '--agy-btn-hover-shadow': '0 0 14px rgba(0,255,102,0.6)',
          '--agy-primary-bg': '#00FF66',
          '--agy-primary-color': '#021207',
          '--agy-primary-border': '#00FF66',
          '--agy-primary-shadow': '0 0 16px -2px rgba(0,255,102,0.7)',
        },
        css: `
@keyframes agy-blink { 50% { opacity: 0; } }
:root { --default-font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', Menlo, Monaco, 'PingFang SC', monospace !important; }
${sel([SIDE, COMP, AGENT, USER])} { overflow: visible !important; }
${ps([SIDE, COMP, AGENT, USER], '::before')} {
  ${PSEUDO} z-index: 5; top: -8px; left: 14px; padding: 0 6px; font: 600 10px/16px var(--default-mono-font-family);
  letter-spacing: 0.06em; color: #00FF66; background: #020A04; text-shadow: 0 0 6px rgba(0,255,102,0.6);
}
${SIDE}::before { content: '┤ ~/projects ├'; }
${COMP}::before { content: '┤ stdin ├'; }
${AGENT}::before { content: '┤ agent.stdout ├'; }
${USER}::before { content: '┤ $ user ├'; }
${AGENT}::after { ${PSEUDO} content: '▋'; right: 12px; bottom: 8px; color: #00FF66; font-size: 12px; animation: agy-blink 1s steps(1) infinite; }
${USER} { border-left: 4px solid #00FF66 !important; }
.agy-home-mode-pill::before { content: '[ '; }
.agy-home-mode-pill::after { content: ' ]'; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2, .max-w-2xl h2 { color: #00FF66 !important; text-shadow: 0 0 14px rgba(0,255,102,0.5) !important; }
`,
      };

    // -----------------------------------------------------------------------
    // 赛博霓虹 — asymmetric chamfers, hazard stripes, scanning neon, glitch
    // -----------------------------------------------------------------------
    case 'cyberpunk-neon': {
      const BOX = [RAIL, SIDE, SETS, COMP, AGENT, CARD];
      return {
        vars: {
          '--agy-radius': '0px',
          '--agy-bubble-radius': '0px',
          '--agy-btn-radius': '0px',
          '--agy-pill-radius': '0px',
          '--agy-btn-clip': asym(8),
          '--agy-glass-bg': 'rgba(14, 6, 30, 0.64)',
          '--agy-glass-sheen': 'linear-gradient(rgba(0,240,255,0.04) 1px, transparent 1px) 0 0/100% 4px',
          '--agy-glass-border': 'rgba(0, 240, 255, 0.60)',
          '--agy-glass-shadow': '0 0 22px -8px rgba(0,240,255,0.45)',
          '--agy-blur': '14px',
          '--agy-btn-hover-bg': 'rgba(255, 0, 127, 0.22)',
          '--agy-btn-hover-border': '#FF007F',
          '--agy-btn-hover-shadow': '0 0 16px -2px rgba(255,0,127,0.7)',
          '--agy-primary-bg': 'linear-gradient(90deg, #FF007F, #7928CA, #00F0FF)',
          '--agy-primary-color': '#FFFFFF',
          '--agy-primary-border': 'rgba(255, 255, 255, 0.55)',
          '--agy-primary-shadow': '0 0 18px -4px rgba(255,0,127,0.8)',
        },
        css: `
@keyframes agy-cyber-flow { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
@keyframes agy-cyber-scan { from { transform: translateX(-10%); } to { transform: translateX(240%); } }
@keyframes agy-glitch { 0%,100% { transform: translate(0); } 25% { transform: translate(-1px, 1px); } 50% { transform: translate(1px, -1px); } 75% { transform: translate(-1px, 0); } }
${sel(BOX)} { clip-path: ${asym(16)} !important; border-radius: 0 !important; }
${USER} { clip-path: ${asym(12)} !important; border-color: #FF007F !important; background-image: linear-gradient(135deg, rgba(255,0,127,0.32), rgba(121,40,202,0.24)) !important; }
${ps(BOX, '::before')} {
  ${PSEUDO} inset: -1px;
  background:
    ${diag(135, 'left top', 16, '#00F0FF', 1.5)},
    ${diag(315, 'right bottom', 16, '#FF007F', 1.5)},
    repeating-linear-gradient(-45deg, #FFE600 0 6px, transparent 6px 12px) right 20px top 0/66px 4px no-repeat,
    linear-gradient(#FF007F, #FF007F) left 20px bottom 0/44px 3px no-repeat;
}
${ps([COMP, RAIL], '::after')} {
  ${PSEUDO} left: 0; bottom: -1px; height: 2px; width: 30%;
  background: linear-gradient(90deg, transparent, #00F0FF, #FF007F, transparent); animation: agy-cyber-scan 3.2s linear infinite;
}
${RAIL}::after { width: 100%; height: 30%; bottom: auto; top: 0; background: linear-gradient(180deg, transparent, rgba(0,240,255,0.35), transparent); animation: none; }
.agy-rail-btn:hover, .agy-home-mode-pill:hover { animation: agy-glitch 260ms steps(2) 1; text-shadow: 1px 0 #FF007F, -1px 0 #00F0FF; }
.agy-home-mode-pill { text-transform: uppercase; letter-spacing: 0.06em; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2, .max-w-2xl h2 {
  background: linear-gradient(90deg, #00F0FF 0%, #FF007F 50%, #FFE600 100%); background-size: 200% auto;
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; animation: agy-cyber-flow 4s linear infinite;
}
`,
      };
    }

    // -----------------------------------------------------------------------
    // 深空星海 — orbiting conic rings, nebula glow, planet buttons
    // -----------------------------------------------------------------------
    case 'velvet-nebula': {
      const RING = [RAIL, SIDE, COMP];
      return {
        vars: {
          '--agy-radius': '26px',
          '--agy-bubble-radius': '26px 26px 8px 26px',
          '--agy-btn-radius': '999px',
          '--agy-pill-radius': '999px',
          '--agy-glass-bg': 'rgba(12, 15, 38, 0.55)',
          '--agy-glass-sheen': 'radial-gradient(ellipse at 20% 0%, rgba(167,139,250,0.18), transparent 60%)',
          '--agy-glass-border': 'transparent',
          '--agy-glass-shadow': '0 0 40px -12px rgba(139,92,246,0.55), 0 24px 50px -16px rgba(0,0,0,0.8)',
          '--agy-blur': '22px',
          '--agy-btn-hover-bg': 'rgba(139, 92, 246, 0.25)',
          '--agy-btn-hover-border': 'rgba(196, 181, 253, 0.7)',
          '--agy-btn-hover-shadow': '0 0 0 3px rgba(139,92,246,0.18), 0 0 18px rgba(139,92,246,0.6)',
          '--agy-primary-bg': 'radial-gradient(circle at 30% 28%, #E9D5FF 0%, #8B5CF6 45%, #1E1B4B 100%)',
          '--agy-primary-color': '#FFFFFF',
          '--agy-primary-border': 'rgba(196, 181, 253, 0.65)',
          '--agy-primary-shadow': '0 0 20px -2px rgba(139,92,246,0.75)',
        },
        css: `
@property --agy-ang { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
@keyframes agy-orbit { to { --agy-ang: 360deg; } }
${ps(RING, '::before')} {
  ${PSEUDO} inset: 0; border-radius: inherit; padding: 1.5px;
  background: conic-gradient(from var(--agy-ang), #8B5CF6, #38BDF8, #F472B6, #8B5CF6); ${MASK_RING}
  animation: agy-orbit 9s linear infinite;
}
${ps([AGENT, CARD], '::before')} {
  ${PSEUDO} inset: 0; border-radius: inherit; padding: 1px;
  background: linear-gradient(135deg, rgba(167,139,250,0.8), rgba(56,189,248,0.25) 50%, rgba(244,114,182,0.6)); ${MASK_RING}
}
${AGENT} { border-color: transparent !important; }
${USER} { background-image: linear-gradient(135deg, rgba(139,92,246,0.42), rgba(56,189,248,0.22)) !important; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2 {
  background: linear-gradient(135deg, #EEF2FF 20%, #A78BFA 55%, #38BDF8 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
}
`,
      };
    }

    // -----------------------------------------------------------------------
    // 樱落浮世 — pink-gold gradient rims, blossom crests, petal bubbles
    // -----------------------------------------------------------------------
    case 'sakura-glass': {
      const RIM = [RAIL, SIDE, COMP, AGENT, CARD];
      return {
        vars: {
          '--agy-radius': '20px',
          '--agy-bubble-radius': '22px 6px 22px 22px',
          '--agy-btn-radius': '999px',
          '--agy-pill-radius': '999px',
          '--agy-glass-bg': 'rgba(32, 12, 23, 0.55)',
          '--agy-glass-sheen': 'linear-gradient(160deg, rgba(255,228,230,0.12), transparent 45%, rgba(253,186,116,0.05))',
          '--agy-glass-border': 'transparent',
          '--agy-glass-shadow': '0 18px 44px -14px rgba(0,0,0,0.7)',
          '--agy-blur': '20px',
          '--agy-btn-hover-bg': 'rgba(251, 113, 133, 0.22)',
          '--agy-btn-hover-border': 'rgba(253, 164, 175, 0.8)',
          '--agy-btn-hover-shadow': '0 0 16px -2px rgba(251,113,133,0.6)',
          '--agy-primary-bg': 'linear-gradient(135deg, #FECDD3 0%, #FB7185 50%, #F59E0B 100%)',
          '--agy-primary-color': '#FFFFFF',
          '--agy-primary-border': 'rgba(255, 228, 230, 0.75)',
          '--agy-primary-shadow': '0 6px 18px -4px rgba(251,113,133,0.65)',
          '--agy-display-font': "'Charter', 'Songti SC', 'Source Han Serif SC', Georgia, serif",
        },
        css: `
@keyframes agy-blossom { 0%,100% { transform: rotate(-8deg) scale(1); } 50% { transform: rotate(10deg) scale(1.08); } }
${ps(RIM, '::before')} {
  ${PSEUDO} inset: 0; border-radius: inherit; padding: 1.2px;
  background: linear-gradient(135deg, rgba(253,164,175,0.95), rgba(253,164,175,0.15) 45%, rgba(253,230,138,0.75)); ${MASK_RING}
}
${ps([SIDE, COMP, AGENT], '::after')} {
  ${PSEUDO} content: '✿'; top: 8px; right: 14px; font-size: 15px; line-height: 1; color: #FDA4AF;
  text-shadow: 0 0 8px rgba(251,113,133,0.8); animation: agy-blossom 6s ease-in-out infinite;
}
${AGENT} { border-color: transparent !important; }
${USER} { background-image: linear-gradient(135deg, rgba(251,113,133,0.34), rgba(253,186,116,0.16)) !important; border-color: rgba(253,164,175,0.55) !important; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2, .max-w-2xl h2 {
  font-family: var(--agy-display-font) !important;
  background: linear-gradient(120deg, #FFF1F2 25%, #FDA4AF 65%, #FDE68A 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
}
`,
      };
    }

    // -----------------------------------------------------------------------
    // 翠影竹林 — bamboo-stalk spines, leaf crests, leaf-shaped buttons
    // -----------------------------------------------------------------------
    case 'bamboo-grove': {
      const STALK = 'repeating-linear-gradient(180deg, #34D399 0 52px, #064E3B 52px 55px, #6EE7B7 55px 57px)';
      return {
        vars: {
          '--agy-radius': '16px',
          '--agy-bubble-radius': '22px 4px 22px 22px',
          '--agy-btn-radius': '12px 3px 12px 3px',
          '--agy-pill-radius': '14px 3px 14px 3px',
          '--agy-glass-bg': 'rgba(6, 24, 15, 0.56)',
          '--agy-glass-sheen': 'linear-gradient(165deg, rgba(167,243,208,0.10), transparent 45%)',
          '--agy-glass-border': 'rgba(110, 231, 183, 0.42)',
          '--agy-glass-shadow': 'inset 0 1px 0 rgba(236,253,245,0.14), 0 18px 40px -12px rgba(0,0,0,0.7)',
          '--agy-blur': '20px',
          '--agy-btn-hover-bg': 'rgba(16, 185, 129, 0.24)',
          '--agy-btn-hover-border': 'rgba(110, 231, 183, 0.8)',
          '--agy-btn-hover-shadow': '0 0 14px -2px rgba(16,185,129,0.6)',
          '--agy-primary-bg': 'linear-gradient(160deg, #A7F3D0 0%, #10B981 50%, #065F46 100%)',
          '--agy-primary-color': '#022C22',
          '--agy-primary-border': 'rgba(209, 250, 229, 0.7)',
          '--agy-primary-shadow': 'inset 0 1px 0 rgba(255,255,255,0.5), 0 6px 16px -4px rgba(16,185,129,0.6)',
          '--agy-display-font': "'Charter', 'Songti SC', 'Source Han Serif SC', Georgia, serif",
        },
        css: `
@keyframes agy-leaf-sway { 0%,100% { transform: rotate(-18deg); } 50% { transform: rotate(-6deg); } }
${sel([SIDE, COMP, AGENT])} { overflow: visible !important; }
${ps([RAIL, SIDE, AGENT], '::before')} {
  ${PSEUDO} top: 10px; bottom: 10px; left: -3px; width: 6px; border-radius: 3px;
  background: ${STALK}; box-shadow: 0 0 8px rgba(16,185,129,0.5);
}
${COMP}::before {
  ${PSEUDO} left: 16px; right: 16px; top: -3px; height: 6px; border-radius: 3px;
  background: repeating-linear-gradient(90deg, #34D399 0 84px, #064E3B 84px 87px, #6EE7B7 87px 89px); box-shadow: 0 0 8px rgba(16,185,129,0.5);
}
${ps([SIDE, COMP, AGENT], '::after')} {
  ${PSEUDO} top: -6px; right: 18px; width: 30px; height: 11px; border-radius: 0 100% 0 100%;
  background: linear-gradient(90deg, #065F46, #34D399 60%, #A7F3D0); transform-origin: left center;
  animation: agy-leaf-sway 5s ease-in-out infinite;
}
${USER} { background-image: linear-gradient(135deg, rgba(16,185,129,0.32), rgba(163,230,53,0.14)) !important; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2, .max-w-2xl h2 {
  font-family: var(--agy-display-font) !important;
  background: linear-gradient(120deg, #ECFDF5 20%, #6EE7B7 60%, #A3E635 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
}
`,
      };
    }

    // -----------------------------------------------------------------------
    // 丹青水墨 — hand-drawn ink rims, brush strokes, vermilion seals
    // -----------------------------------------------------------------------
    case 'ink-wash':
      return {
        vars: {
          '--agy-radius': '18px 6px 16px 8px / 8px 16px 6px 18px',
          '--agy-bubble-radius': '14px 4px 12px 6px / 6px 12px 4px 14px',
          '--agy-btn-radius': '3px',
          '--agy-pill-radius': '3px',
          '--agy-glass-bg': 'rgba(250, 246, 238, 0.66)',
          '--agy-glass-sheen': 'linear-gradient(170deg, rgba(255,255,255,0.4), transparent 50%)',
          '--agy-glass-border': 'rgba(28, 25, 23, 0.55)',
          '--agy-glass-shadow': '0 10px 30px -14px rgba(28,25,23,0.35)',
          '--agy-blur': '10px',
          '--agy-btn-hover-bg': '#1C1917',
          '--agy-btn-hover-border': '#1C1917',
          '--agy-btn-hover-color': '#FAF6EE',
          '--agy-btn-hover-shadow': 'none',
          '--agy-primary-bg': '#B91C1C',
          '--agy-primary-color': '#FFFBEB',
          '--agy-primary-border': '#7F1D1D',
          '--agy-primary-shadow': '0 0 0 2px rgba(185,28,28,0.18)',
          '--agy-display-font': "'Songti SC', 'Source Han Serif SC', 'STKaiti', Georgia, serif",
        },
        css: `
${sel([RAIL, SIDE, SETS, COMP, AGENT])} { border-width: 1.5px !important; overflow: visible !important; }
${ps([RAIL, SIDE, COMP, AGENT], '::before')} {
  ${PSEUDO} left: 10%; right: 6%; top: -2px; height: 4px; border-radius: 2px 8px 3px 10px;
  background: linear-gradient(90deg, transparent, rgba(28,25,23,0.85) 12%, rgba(28,25,23,0.95) 58%, rgba(28,25,23,0.25) 92%, transparent);
}
${ps([SIDE, COMP], '::after')} {
  ${PSEUDO} width: 20px; height: 20px; line-height: 20px; text-align: center; border-radius: 3px;
  font: 700 12px var(--agy-display-font); color: #FFFBEB; background: #B91C1C; transform: rotate(-6deg);
  box-shadow: 0 0 0 1.5px rgba(185,28,28,0.3);
}
${SIDE}::after { content: '墨'; right: 12px; bottom: 12px; }
${COMP}::after { content: '印'; right: 22px; top: -10px; }
${USER} { background-image: none !important; background-color: rgba(185,28,28,0.08) !important; border-color: rgba(185,28,28,0.45) !important; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2, .max-w-2xl h2 {
  font-family: var(--agy-display-font) !important; color: #1C1917 !important; letter-spacing: 0.08em !important;
}
`,
      };

    // -----------------------------------------------------------------------
    // 喜庆新春 — swinging lantern, 福 diamond, gold-coin buttons
    // -----------------------------------------------------------------------
    case 'spring-festival': {
      const BOX = [SIDE, SETS, COMP, AGENT, CARD];
      return {
        vars: {
          '--agy-radius': '16px',
          '--agy-bubble-radius': '16px 16px 4px 16px',
          '--agy-btn-radius': '10px',
          '--agy-pill-radius': '999px',
          '--agy-glass-bg': 'rgba(64, 8, 12, 0.62)',
          '--agy-glass-sheen': 'radial-gradient(ellipse at 50% 0%, rgba(253,224,71,0.12), transparent 60%)',
          '--agy-glass-border': 'rgba(251, 191, 36, 0.72)',
          '--agy-glass-shadow': 'inset 0 1px 0 rgba(254,240,138,0.2), 0 18px 44px -12px rgba(127,29,29,0.6)',
          '--agy-blur': '16px',
          '--agy-btn-hover-bg': 'rgba(220, 38, 38, 0.55)',
          '--agy-btn-hover-border': '#FBBF24',
          '--agy-btn-hover-shadow': '0 0 14px -2px rgba(251,191,36,0.7)',
          '--agy-primary-bg': 'radial-gradient(circle at 35% 30%, #FEF3C7 0%, #FBBF24 45%, #B45309 100%)',
          '--agy-primary-color': '#7F1D1D',
          '--agy-primary-border': '#FEF3C7',
          '--agy-primary-shadow': 'inset 0 1px 0 rgba(255,255,255,0.6), 0 6px 18px -4px rgba(251,191,36,0.7)',
          '--agy-display-font': "'Songti SC', 'Source Han Serif SC', Georgia, serif",
        },
        css: `
@keyframes agy-lantern { 0%,100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
${COMP} { overflow: visible !important; }
${ps(BOX, '::before')} {
  ${PSEUDO} inset: 0; border-radius: inherit;
  background: ${[...cornerBrackets(5, 14, 2, '#FDE047')].join(',')},
    radial-gradient(circle, #FDE047 0 2.5px, transparent 3px) left 3px top 3px/8px 8px no-repeat,
    radial-gradient(circle, #FDE047 0 2.5px, transparent 3px) right 3px bottom 3px/8px 8px no-repeat;
}
${ps([SIDE, AGENT, CARD], '::after')} { ${PSEUDO} inset: 4px; border: 1px dashed rgba(251,191,36,0.35); border-radius: 12px; }
${RAIL} { padding-top: 54px !important; }
${RAIL}::before {
  ${PSEUDO} top: 8px; left: calc(50% - 11px); width: 22px; height: 28px; border-radius: 45%;
  background: radial-gradient(ellipse at 50% 42%, #FF8A7A 0%, #DC2626 55%, #7F1D1D 100%);
  box-shadow: 0 0 16px rgba(239,68,68,0.8), inset 0 0 0 1px rgba(253,224,71,0.6);
  transform-origin: 50% -4px; animation: agy-lantern 3.2s ease-in-out infinite;
}
${RAIL}::after {
  ${PSEUDO} top: 4px; left: calc(50% - 7px); width: 14px; height: 46px; transform-origin: 50% 0; animation: agy-lantern 3.2s ease-in-out infinite;
  background:
    linear-gradient(#FBBF24, #FBBF24) center 2px/12px 3px no-repeat,
    linear-gradient(#FBBF24, #FBBF24) center 33px/10px 3px no-repeat,
    linear-gradient(#FDE047, #FDE047) center 36px/2px 9px no-repeat;
}
${COMP}::after {
  ${PSEUDO} content: '福'; z-index: 5; top: -12px; right: 22px; width: 22px; height: 22px; line-height: 20px; text-align: center;
  font: 700 12px var(--agy-display-font); color: #FDE047; background: #DC2626; border: 1.5px solid #FBBF24;
  transform: rotate(45deg); box-shadow: 0 0 12px rgba(220,38,38,0.7);
}
.agy-rail-btn[data-primary="true"] { border-radius: 50% !important; }
${USER} { background-image: linear-gradient(135deg, rgba(220,38,38,0.78), rgba(153,27,27,0.78)) !important; border: 1.5px solid #FBBF24 !important; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2, .max-w-2xl h2 {
  font-family: var(--agy-display-font) !important;
  background: linear-gradient(180deg, #FEF08A 0%, #FBBF24 55%, #F97316 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
}
`,
      };
    }

    // -----------------------------------------------------------------------
    // 红色党政 — red-header rules, gold star crest, formal square buttons
    // -----------------------------------------------------------------------
    case 'red-heritage': {
      const DOC = [SIDE, SETS, COMP, AGENT, CARD];
      return {
        vars: {
          '--agy-radius': '4px',
          '--agy-bubble-radius': '4px',
          '--agy-btn-radius': '3px',
          '--agy-pill-radius': '3px',
          '--agy-glass-bg': 'rgba(52, 8, 11, 0.68)',
          '--agy-glass-sheen': 'linear-gradient(180deg, rgba(254,249,195,0.06), transparent 30%)',
          '--agy-glass-border': 'rgba(234, 179, 8, 0.58)',
          '--agy-glass-shadow': '0 16px 40px -12px rgba(0,0,0,0.75)',
          '--agy-blur': '14px',
          '--agy-btn-hover-bg': 'rgba(220, 38, 38, 0.45)',
          '--agy-btn-hover-border': '#EAB308',
          '--agy-btn-hover-shadow': 'none',
          '--agy-primary-bg': 'linear-gradient(180deg, #DC2626, #991B1B)',
          '--agy-primary-color': '#FEF08A',
          '--agy-primary-border': '#EAB308',
          '--agy-primary-shadow': '0 4px 12px -4px rgba(220,38,38,0.7)',
          '--agy-display-font': "'Songti SC', 'Source Han Serif SC', Georgia, serif",
        },
        css: `
${ps(DOC, '::before')} {
  ${PSEUDO} left: 0; right: 0; top: 0; height: 7px; border-radius: 4px 4px 0 0;
  background: linear-gradient(#DC2626, #DC2626) 0 0/100% 3px no-repeat, linear-gradient(#EAB308, #EAB308) 0 5px/100% 1px no-repeat;
}
${ps(DOC, '::after')} { ${PSEUDO} left: 14px; right: 14px; bottom: 5px; height: 1px; background: linear-gradient(90deg, transparent, rgba(234,179,8,0.6), transparent); }
${RAIL} { padding-top: 42px !important; }
${RAIL}::before { ${PSEUDO} content: '★'; top: 10px; left: 0; right: 0; text-align: center; font-size: 18px; line-height: 1; color: #FACC15; text-shadow: 0 0 12px rgba(250,204,21,0.8); }
${RAIL}::after { ${PSEUDO} top: 34px; left: 10px; right: 10px; height: 1px; background: rgba(234,179,8,0.6); }
${USER} { background-image: linear-gradient(135deg, #B91C1C, #7F1D1D) !important; border: 1px solid #EAB308 !important; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2, .max-w-2xl h2 {
  font-family: var(--agy-display-font) !important; color: #FEF08A !important; -webkit-text-fill-color: #FEF08A !important; letter-spacing: 0.06em !important;
}
`,
      };
    }

    // -----------------------------------------------------------------------
    // 雨夜窗棂 — wet glass with beads & condensation, droplet buttons
    // -----------------------------------------------------------------------
    case 'rainy-glass': {
      const WET = [RAIL, SIDE, COMP, AGENT];
      const bead = (x, y, r) => `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.7) 0 ${r * 0.35}px, rgba(186,230,253,0.22) ${r * 0.5}px ${r}px, transparent ${r + 0.6}px)`;
      return {
        vars: {
          '--agy-radius': '24px',
          '--agy-bubble-radius': '24px 24px 8px 24px',
          '--agy-btn-radius': '999px',
          '--agy-pill-radius': '999px',
          '--agy-glass-bg': 'rgba(14, 26, 44, 0.40)',
          '--agy-glass-sheen': 'linear-gradient(170deg, rgba(255,255,255,0.16), rgba(255,255,255,0.02) 40%, rgba(255,255,255,0.06))',
          '--agy-glass-border': 'rgba(186, 230, 253, 0.40)',
          '--agy-glass-shadow': 'inset 0 1.5px 1px rgba(224,242,254,0.25), 0 18px 44px -12px rgba(0,0,0,0.6)',
          '--agy-blur': '26px',
          '--agy-btn-hover-bg': 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.35), rgba(56,189,248,0.18) 60%)',
          '--agy-btn-hover-border': 'rgba(186, 230, 253, 0.7)',
          '--agy-btn-hover-shadow': '0 6px 14px -4px rgba(56,189,248,0.5)',
          '--agy-primary-bg': 'radial-gradient(circle at 32% 28%, #E0F2FE 0%, #38BDF8 40%, #0369A1 100%)',
          '--agy-primary-color': '#FFFFFF',
          '--agy-primary-border': 'rgba(224, 242, 254, 0.75)',
          '--agy-primary-shadow': 'inset 0 -2px 4px rgba(3,105,161,0.5), 0 6px 16px -4px rgba(56,189,248,0.6)',
        },
        css: `
${ps(WET, '::before')} {
  ${PSEUDO} inset: 0; border-radius: inherit;
  background: ${[bead(12, 18, 4), bead(78, 9, 3), bead(91, 42, 5), bead(34, 64, 3), bead(66, 82, 4), bead(8, 88, 3), bead(52, 30, 2.5), bead(85, 70, 3)].join(',')};
}
${ps(WET, '::after')} { ${PSEUDO} left: 0; right: 0; bottom: 0; height: 38%; border-radius: 0 0 24px 24px; background: linear-gradient(to top, rgba(186,230,253,0.10), transparent); }
${RAIL}::after { border-radius: 0 0 24px 24px; }
${USER} { background-image: linear-gradient(135deg, rgba(56,189,248,0.30), rgba(14,165,233,0.14)) !important; }
[data-testid="home-greeting"] h1, [data-testid="home-greeting"] h2 {
  background: linear-gradient(120deg, #EBF5FF 20%, #7DD3FC 65%, #FBBF24 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;
}
`,
      };
    }

    default:
      return { vars: {}, css: '' };
  }
}

function defaultVars(isLight) {
  return {
    '--agy-radius': '18px',
    '--agy-bubble-radius': '18px 18px 6px 18px',
    '--agy-btn-radius': '12px',
    '--agy-pill-radius': '999px',
    '--agy-btn-clip': 'none',
    '--agy-glass-bg': isLight ? 'rgba(255,255,255,0.5)' : 'rgba(12,14,22,0.55)',
    '--agy-glass-sheen': 'linear-gradient(160deg, rgba(255,255,255,0.12), transparent 45%)',
    '--agy-glass-border': isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.18)',
    '--agy-glass-shadow': '0 18px 44px -12px rgba(0,0,0,0.5)',
    '--agy-blur': '20px',
    '--agy-btn-bg': 'transparent',
    '--agy-btn-border': 'transparent',
    '--agy-btn-color': 'var(--secondary-foreground)',
    '--agy-btn-hover-bg': 'var(--sidebar-secondary)',
    '--agy-btn-hover-border': 'var(--card-border)',
    '--agy-btn-hover-color': 'var(--foreground)',
    '--agy-btn-hover-shadow': 'none',
    '--agy-primary-bg': 'var(--primary)',
    '--agy-primary-color': 'var(--primary-foreground)',
    '--agy-primary-border': 'transparent',
    '--agy-primary-shadow': 'none',
    '--agy-display-font': 'var(--default-font-family)',
  };
}

function buildStudioCss(rawUiConfig) {
  const ui = normalizeUiConfig(rawUiConfig);
  const theme = getThemeById(ui.theme);

  if (!ui.enabled || !theme || !theme.tokens) {
    return '/* Antigravity Native Original Mode */\n#agy-bg-canvas, #agy-fx-canvas, #agy-frames-overlay, #agy-bg-image { display: none !important; }\n';
  }

  const isLight = theme.baseMode === 'light';
  const k = kit(theme.id);
  const vars = { ...defaultVars(isLight), ...k.vars };
  const isBottomDock = theme.dockStyle === 'bottom-tmux' || theme.dockStyle === 'bottom-orbital';
  const keepNewBtn = theme.id === 'prism-crystal';

  const varsCss = [
    ...Object.entries(theme.tokens).map(([key, v]) => `  ${key}: ${v} !important;`),
    ...Object.entries(vars).map(([key, v]) => `  ${key}: ${v};`),
    '  --onyx-frame: transparent !important;',
    '  --onyx-raised: var(--card) !important;',
    '  --onyx-selected: var(--sidebar-secondary) !important;',
  ].join('\n');

  const GLASS = `
  background-color: var(--agy-glass-bg) !important;
  background-image: var(--agy-glass-sheen) !important;
  -webkit-backdrop-filter: blur(var(--agy-blur)) saturate(180%) !important;
  backdrop-filter: blur(var(--agy-blur)) saturate(180%) !important;
  border: 1px solid var(--agy-glass-border) !important;
  box-shadow: var(--agy-glass-shadow) !important;`;

  const zenCss = ui.zenMode
    ? `
html[data-agy-zen="true"] [data-testid="sidebar-split"] > :first-child { display: none !important; }
html[data-agy-zen="true"] [data-testid="autoscroll-viewport"] > .mx-auto.w-full,
html[data-agy-zen="true"] [data-testid="agent-input-box"] .mx-auto { max-width: min(64rem, 92vw) !important; }
`
    : '';

  return `/* === Antigravity v7.0 Bespoke Skin Kit — ${theme.name} (${theme.id}) === */
:root {
  --app-font-scale: ${ui.fontScale} !important;
  --default-mono-font-family: 'JetBrains Mono', 'SF Mono', 'Fira Code', Menlo, Monaco, Consolas, monospace !important;
${varsCss}
}
html, body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; background-color: var(--shell) !important; }
#root, .agy-shell { position: relative; z-index: 1; }

/* ---------- 1. Transparent canvas & borderless chat stage ---------- */
body:not([data-has-browser-hole="true"]) .agy-shell,
body:not([data-has-browser-hole="true"]) .agy-inset-shell,
body:not([data-has-browser-hole="true"]) .agy-sheet,
body:not([data-has-browser-hole="true"]) .agy-sheet[data-sheet-inset] [data-main-content-body]:not([data-has-browser-hole="true"]) {
  background: transparent !important; border: none !important; box-shadow: none !important; clip-path: none !important;
}
body:not([data-has-browser-hole="true"]) .agy-sheet[data-sheet-inset] [data-main-content-body]:not([data-has-browser-hole="true"]) {
  width: 100% !important; height: 100% !important; flex: 1 1 auto !important; min-width: 0 !important;
}
.agy-sheet[data-sheet-inset] [data-main-content-body]::after { box-shadow: none !important; border: none !important; opacity: 0 !important; }
.agy-shell { padding: ${isBottomDock ? '0 16px 62px 16px' : '0 16px 16px 86px'} !important; }
.agy-inset-shell { --card-gap: 14px !important; --sash-line: var(--primary) !important; }
${keepNewBtn
    ? '[data-testid="sidebar-navigation-items"] > :not([data-testid="new-conversation-button"]), [data-testid="sidebar-split"] > :first-child [data-testid="settings-button"] { display: none !important; }'
    : '[data-testid="sidebar-navigation-items"], [data-testid="sidebar-split"] > :first-child [data-testid="settings-button"] { display: none !important; }'}

/* ---------- 2. Project panel: pixel-exact 48px top / 16px bottom ---------- */
[data-testid="sidebar-split"] > :first-child { padding: 0 14px 0 0 !important; background: transparent !important; }
${SIDE}, ${SETS} {
  position: relative !important; margin-top: 48px !important; height: calc(100% - 48px) !important;
  border-radius: var(--agy-radius) !important; overflow: hidden; ${GLASS}
}

/* ---------- 3. Glass blocks: messages, composer, cards ---------- */
[data-testid="autoscroll-viewport"] > .mx-auto.w-full,
[data-testid="agent-input-box"] .mx-auto { max-width: 58rem !important; }
${USER} {
  position: relative !important; ${GLASS}
  background-color: color-mix(in srgb, var(--primary) 18%, var(--agy-glass-bg)) !important;
  border-radius: var(--agy-bubble-radius) !important; padding: 12px 18px !important;
}
${AGENT} {
  position: relative !important; ${GLASS}
  border-radius: var(--agy-radius) !important; padding: 20px 24px !important; margin: 12px 0 14px !important; line-height: 1.72;
}
${COMP} { position: relative !important; border-radius: var(--agy-radius) !important; ${GLASS} }
${COMP} > .surface-composer-card,
body[data-agy-theme] ${COMP} > .surface-composer-card {
  background: transparent !important; border: none !important; box-shadow: none !important; outline: none !important;
  -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
}
${COMP}:focus-within { border-color: var(--primary) !important; }
.max-w-2xl { max-width: 56rem !important; }
.max-w-2xl .agy-card, [data-testid="artifact-card"], [data-testid="changed-files-card-header"] {
  ${GLASS} border-radius: var(--agy-radius) !important;
}
.max-w-2xl .agy-card > div { padding: 12px 18px !important; }

/* ---------- 4. Button language ---------- */
${NEWBTN}, ${SEND} {
  position: relative !important;
  background: var(--agy-primary-bg) !important; color: var(--agy-primary-color) !important;
  border: 1px solid var(--agy-primary-border) !important; box-shadow: var(--agy-primary-shadow) !important;
  clip-path: var(--agy-btn-clip);
}
${NEWBTN} { border-radius: var(--agy-btn-radius) !important; }
${NEWBTN} * { color: var(--agy-primary-color) !important; }
[data-testid="input-box-bottom-toolbar"] button:not([data-testid]):hover { background: var(--agy-btn-hover-bg) !important; }
[data-testid="thinking-collapsible-trigger"] {
  background: var(--agy-btn-hover-bg) !important; border: 1px solid var(--agy-glass-border) !important;
  border-radius: var(--agy-pill-radius) !important; padding: 4px 12px !important;
}

${k.css}
${zenCss}

/* ---------- 5. Code, project chevron, HUD ---------- */
${AGENT} pre:not(.monaco-editor pre):not(.xterm pre) { position: relative; border: none !important; box-shadow: none !important; background-color: transparent !important; }
${AGENT} :not(pre) > code:not([class*="monaco"]) {
  padding: 0.14em 0.42em !important; border-radius: 6px !important;
  background-color: color-mix(in srgb, var(--primary) 16%, transparent) !important; color: var(--code-foreground, var(--foreground)) !important;
}
[data-testid="project-header"] { position: relative; padding-right: 24px !important; }
[data-testid="project-header"]::after { content: '›'; position: absolute; right: 10px; top: 50%; transform: translateY(-50%); font-size: 14px; opacity: 0.55; transition: transform 160ms ease; }
[data-testid="project-header"][aria-expanded="true"]::after { transform: translateY(-50%) rotate(90deg); opacity: 0.95; color: var(--primary); }
[data-testid^="settings-nav-item-"] { border-radius: var(--agy-btn-radius) !important; }
[data-testid^="settings-nav-item-"].bg-sidebar-secondary,
[data-testid="conversation-list-sidebar"] .bg-sidebar-secondary,
[data-testid="conversation-list-sidebar"] [aria-current="page"] {
  background-color: color-mix(in srgb, var(--primary) 22%, transparent) !important; box-shadow: inset 3px 0 0 var(--primary);
}
#agy-composer-hud {
  display: inline-flex; align-items: center; gap: 5px; padding: 2px 8px; margin-right: 6px;
  max-width: 100%; flex-shrink: 1; min-width: 0; overflow: hidden;
  border-radius: var(--agy-pill-radius); background: var(--agy-btn-hover-bg); border: 1px solid var(--agy-glass-border);
  color: var(--secondary-foreground); font-size: 11px; font-weight: 500; white-space: nowrap; cursor: pointer;
}
#agy-composer-hud:hover { border-color: var(--primary); color: var(--foreground); }
.agy-hud-metric { display: inline-flex; align-items: center; gap: 3px; }
.agy-hud-val { color: var(--primary); font-weight: 700; font-variant-numeric: tabular-nums; }
.agy-hud-sep { opacity: 0.35; }
[data-testid="autoscroll-viewport"]::-webkit-scrollbar, [data-testid="conversation-list-sidebar"]::-webkit-scrollbar, .agy-bento-body::-webkit-scrollbar { width: 6px; height: 6px; }
[data-testid="autoscroll-viewport"]::-webkit-scrollbar-thumb, [data-testid="conversation-list-sidebar"]::-webkit-scrollbar-thumb, .agy-bento-body::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--primary) 35%, transparent); border-radius: 9999px; }

/* ---------- 6. Wallpaper / FX canvases ---------- */
#agy-bg-image {
  position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 0;
  background-color: var(--shell); background-size: cover; background-position: center; background-repeat: no-repeat;
}
/* Hide native bottom/top fades painted with --background (they show as dark/white bands over wallpapers) */
[style*="linear-gradient(to top, var(--background)"],
[style*="linear-gradient(to left, var(--background)"],
[data-testid="right-cluster-fade"] { display: none !important; }
#agy-bg-canvas { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 0; }
#agy-fx-canvas { position: fixed; inset: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 9980; opacity: ${ui.fxEnabled ? '0.74' : '0'}; }
#agy-frames-overlay { display: none !important; }
body[data-has-browser-hole="true"] #agy-bg-canvas, body[data-has-browser-hole="true"] #agy-fx-canvas, body[data-has-browser-hole="true"] #agy-bg-image { display: none !important; }
@keyframes agy-theme-flash { 0% { opacity: 0.42; transform: scale(0.96); } 100% { opacity: 0; transform: scale(1.06); } }
#agy-theme-transition { position: fixed; inset: 0; z-index: 10010; pointer-events: none; opacity: 0; background: radial-gradient(circle at 50% 50%, var(--primary), transparent 72%); }
#agy-theme-transition[data-flash="true"] { animation: agy-theme-flash 460ms cubic-bezier(0.16, 1, 0.3, 1) forwards; }

/* ---------- 7. Icon rail / docks ---------- */
${RAIL} {
  position: fixed; z-index: 9990; user-select: none; display: flex; align-items: center;
  font-family: var(--default-font-family, system-ui, sans-serif); border-radius: var(--agy-radius); ${GLASS}
}
${RAIL}[data-dock^="left-"] { top: 48px; left: 16px; bottom: 16px; width: 54px; flex-direction: column; padding: 12px 0; gap: 8px; }
${RAIL}[data-dock="bottom-tmux"] { left: 0; right: 0; bottom: 0; height: 36px; padding: 0 12px; gap: 8px; border-radius: 0 !important; border-width: 1px 0 0 0 !important; }
${RAIL}[data-dock="bottom-tmux"] .agy-rail-btn { width: auto; height: 24px; padding: 0 9px; font-size: 11px; border: 1px solid rgba(0,255,102,0.3); }
${RAIL}[data-dock="bottom-orbital"] { left: 50%; bottom: 12px; transform: translateX(-50%); height: 46px; padding: 0 14px; gap: 7px; border-radius: 999px !important; }
.agy-rail-spacer { flex: 1; }
${RAIL}[data-dock="bottom-orbital"] .agy-rail-spacer { flex: 0; width: 1px; height: 18px; background: var(--border); margin: 0 3px; }
.agy-rail-tmux-tag { font-size: 11px; font-weight: 700; color: #021207; background: #00FF66; padding: 2px 8px; letter-spacing: 0.04em; margin-right: 4px; }
.agy-rail-btn {
  position: relative; width: 38px; height: 38px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; -webkit-app-region: no-drag;
  border-radius: var(--agy-btn-radius); clip-path: var(--agy-btn-clip);
  background: var(--agy-btn-bg); border: 1px solid var(--agy-btn-border); color: var(--agy-btn-color);
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), background 140ms ease, color 140ms ease, border-color 140ms ease, box-shadow 140ms ease;
}
.agy-rail-btn svg { width: 18px; height: 18px; stroke: currentColor; stroke-width: 1.85; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.agy-rail-btn:hover {
  background: var(--agy-btn-hover-bg); border-color: var(--agy-btn-hover-border); color: var(--agy-btn-hover-color);
  box-shadow: var(--agy-btn-hover-shadow); transform: translateY(-2px) scale(1.06);
}
.agy-rail-btn[data-primary="true"] { background: var(--agy-primary-bg); color: var(--agy-primary-color); border-color: var(--agy-primary-border); box-shadow: var(--agy-primary-shadow); }
.agy-rail-btn[data-jewel="true"], .agy-rail-btn[data-active="true"] { color: var(--primary); background: var(--agy-btn-hover-bg); border-color: var(--agy-btn-hover-border); }
.agy-rail-badge { font-size: 11px; font-weight: 700; }

/* ---------- 8. Home launchpad ---------- */
#agy-home-launchpad { width: min(48rem, calc(100% - 32px)); margin: 16px auto 6px; display: flex; flex-direction: column; gap: 12px; z-index: 5; }
.agy-home-modebar { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 7px; }
.agy-home-mode-pill {
  padding: 5px 13px; border-radius: var(--agy-pill-radius); clip-path: var(--agy-btn-clip); cursor: pointer;
  background: var(--agy-glass-bg); border: 1px solid var(--agy-glass-border); color: var(--secondary-foreground);
  -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); font-size: 11.5px; font-weight: 600;
  transition: transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 140ms ease, color 140ms ease;
}
.agy-home-mode-pill:hover { color: var(--agy-btn-hover-color); background: var(--agy-btn-hover-bg); border-color: var(--agy-btn-hover-border); transform: translateY(-2px); }
.agy-home-mode-pill[data-active="true"] { background: var(--agy-primary-bg); color: var(--agy-primary-color); border-color: var(--agy-primary-border); box-shadow: var(--agy-primary-shadow); }
.agy-launchpad-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
${CARD} {
  position: relative; padding: 14px 16px; border-radius: var(--agy-radius); ${GLASS}
  display: flex; align-items: flex-start; gap: 11px; text-align: left; cursor: pointer;
  transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 140ms ease;
}
${CARD}:hover { border-color: var(--primary) !important; transform: translateY(-3px); }
.agy-launchpad-icon { width: 34px; height: 34px; border-radius: var(--agy-btn-radius); clip-path: var(--agy-btn-clip); background: var(--agy-btn-hover-bg); border: 1px solid var(--agy-glass-border); color: var(--primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.agy-launchpad-icon svg { width: 17px; height: 17px; stroke: currentColor; stroke-width: 2; fill: none; stroke-linecap: round; stroke-linejoin: round; }
.agy-launchpad-title { font-size: 13px; font-weight: 700; color: var(--foreground); display: flex; align-items: center; gap: 6px; }
.agy-launchpad-cmd { font-size: 10.5px; padding: 1px 6px; border-radius: var(--agy-pill-radius); background-color: var(--muted); color: var(--primary); font-family: var(--default-mono-font-family, monospace); }
.agy-launchpad-desc { font-size: 11.5px; color: var(--muted-foreground); margin-top: 2px; line-height: 1.4; }

/* ---------- 9. Gallery modal, quick nav, toast ---------- */
.agy-studio-backdrop { position: fixed; inset: 0; z-index: 9998; background: var(--scrim, rgba(0,0,0,0.62)); display: none; align-items: center; justify-content: center; padding: 20px; -webkit-app-region: no-drag; }
.agy-studio-backdrop[data-open="true"] { display: flex; }
.agy-universe-modal {
  width: min(880px, calc(100vw - 32px)); max-height: min(88vh, 780px); border-radius: 24px;
  background-color: ${isLight ? 'rgba(248,251,255,0.88)' : 'rgba(12,16,26,0.84)'}; -webkit-backdrop-filter: blur(28px) saturate(190%); backdrop-filter: blur(28px) saturate(190%);
  border: 1px solid var(--agy-glass-border); box-shadow: 0 32px 90px -16px rgba(0,0,0,0.72);
  color: var(--foreground); font-family: var(--default-font-family, system-ui, sans-serif); display: flex; flex-direction: column; overflow: hidden;
}
.agy-bento-header { padding: 18px 24px; border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; }
.agy-bento-body { flex: 1; overflow-y: auto; padding: 20px 24px; display: flex; flex-direction: column; gap: 16px; }
.agy-universe-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.agy-universe-card { padding: 14px; border-radius: 16px; border: 1px solid var(--card-border); background-color: color-mix(in srgb, var(--card) 70%, transparent); cursor: pointer; text-align: left; display: flex; gap: 13px; align-items: center; transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 140ms ease; }
.agy-universe-card:hover { border-color: var(--primary); transform: translateY(-2px); }
.agy-universe-card[data-active="true"] { border-color: var(--primary); box-shadow: 0 0 0 1.5px var(--primary); }
.agy-mini-world { width: 92px; height: 62px; border-radius: 10px; overflow: hidden; flex-shrink: 0; position: relative; border: 1px solid rgba(255,255,255,0.16); display: flex; }
.agy-universe-controls { display: grid; grid-template-columns: 1.15fr 1.25fr; gap: 12px; }
.agy-bento-box { padding: 13px 16px; border-radius: 15px; background-color: color-mix(in srgb, var(--card) 70%, transparent); border: 1px solid var(--card-border); display: flex; flex-direction: column; gap: 9px; }
.agy-studio-Segmented { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 4px; padding: 3px; border-radius: 10px; background-color: color-mix(in srgb, var(--shell) 60%, transparent); border: 1px solid var(--border); }
.agy-studio-seg-btn { padding: 6px 8px; border-radius: 7px; font-size: 12px; font-weight: 600; color: var(--muted-foreground); background: transparent; border: none; cursor: pointer; }
.agy-studio-seg-btn[data-active="true"] { color: var(--primary-foreground); background-color: var(--primary); }
.agy-studio-toggle-row { display: flex; align-items: center; justify-content: space-between; font-size: 12.5px; }
.agy-studio-switch { width: 36px; height: 20px; border-radius: 999px; background-color: color-mix(in srgb, var(--foreground) 20%, transparent); position: relative; cursor: pointer; border: none; }
.agy-studio-switch[data-on="true"] { background-color: var(--primary); }
.agy-studio-switch::after { content: ''; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 999px; background: #FFF; transition: transform 140ms ease; }
.agy-studio-switch[data-on="true"]::after { transform: translateX(16px); }
.agy-bento-footer { padding: 12px 24px; border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; font-size: 12px; color: var(--muted-foreground); }
.agy-code-copy-btn { position: absolute; top: 8px; right: 8px; z-index: 5; padding: 3px 9px; border-radius: var(--agy-btn-radius); font-size: 11px; font-weight: 600; color: var(--secondary-foreground); background-color: var(--agy-glass-bg); border: 1px solid var(--agy-glass-border); cursor: pointer; opacity: 0; transition: opacity 120ms ease; }
pre:hover > .agy-code-copy-btn, .agy-code-copy-btn[data-copied="true"] { opacity: 1; }
.agy-code-copy-btn[data-copied="true"] { color: var(--success, #10B981); }
.agy-quick-nav { position: fixed; right: 24px; bottom: 114px; z-index: 48; display: none; flex-direction: column; gap: 6px; }
.agy-quick-nav[data-visible="true"] { display: flex; }
body[data-has-browser-hole="true"] .agy-quick-nav { display: none !important; }
.agy-quick-nav-btn {
  width: 34px; height: 34px; border-radius: var(--agy-pill-radius); clip-path: var(--agy-btn-clip); cursor: pointer;
  background: var(--agy-glass-bg); border: 1px solid var(--agy-glass-border); color: var(--secondary-foreground);
  -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); transition: transform 160ms ease, background 140ms ease;
}
.agy-quick-nav-btn:hover { background: var(--agy-primary-bg); color: var(--agy-primary-color); transform: scale(1.08); }
.agy-studio-toast {
  position: fixed; top: 52px; left: 50%; z-index: 10005; transform: translate(-50%, -14px); padding: 7px 18px; border-radius: var(--agy-pill-radius);
  background-color: var(--agy-glass-bg); -webkit-backdrop-filter: blur(20px); backdrop-filter: blur(20px); border: 1px solid var(--primary);
  color: var(--foreground); font-size: 12.5px; font-weight: 700; pointer-events: none; opacity: 0;
  transition: opacity 180ms ease, transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.agy-studio-toast[data-show="true"] { opacity: 1; transform: translate(-50%, 0); }
${ui.customCss ? `\n/* === User Custom CSS === */\n${ui.customCss}\n` : ''}
`;
}

module.exports = {
  buildStudioCss,
};
