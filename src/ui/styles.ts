import { CV_TEMPLATES_CSS } from '../shared/cv-render';

export const FONTS_LINK = `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400&display=swap" rel="stylesheet" />`;

export const BASE_TOKENS_CSS = `
:root {
  --bg: #F6F2EA;
  --desk: #E8E1D4;
  --surface: #FFFFFF;
  --surface-alt: #EFE9DD;
  --ink: #1E1D1A;
  --muted: #625D52;
  --line: #D8CEBC;
  --line-soft: #E8E0D1;
  --accent: #1B5E4A;
  --accent-hover: #144838;
  --accent-soft: #E6F0EC;
  --wa: #166534;
  --wa-hover: #14532D;
  --warn: #8A5200;
  --warn-bg: #FBF3E0;
  --warn-line: #E8CF96;
  --err: #8F1D1D;
  --err-bg: #FEECEC;
  --err-line: #F2BDBD;
  --radius: 4px;
  --shadow-paper: 0 22px 54px rgba(30, 29, 26, 0.14), 0 3px 10px rgba(30, 29, 26, 0.06);
  --font-display: 'Amiri', Georgia, serif;
  --font-body: 'IBM Plex Sans Arabic', 'Inter', system-ui, sans-serif;
}
html[dir="ltr"] {
  --font-display: 'Instrument Serif', Georgia, serif;
  --font-body: 'Inter', system-ui, sans-serif;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 16px;
  line-height: 1.7;
  -webkit-font-smoothing: antialiased;
}
button, input, textarea, select { font: inherit; color: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
a { color: inherit; }
.ltr-iso { direction: ltr; unicode-bidi: isolate; display: inline-block; }

.container {
  width: 100%;
  max-width: 1160px;
  margin-inline: auto;
  padding-inline: 24px;
}

.site-header {
  border-bottom: 1px solid var(--line);
  background: var(--bg);
}
.header-inner {
  min-height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.brand {
  display: inline-flex;
  align-items: baseline;
  gap: 10px;
  text-decoration: none;
  color: var(--ink);
}
.brand-ar {
  font-family: 'Amiri', Georgia, serif;
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
}
.brand-en {
  font-family: 'Inter', sans-serif;
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  color: var(--muted);
}
.lang-btn {
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid var(--line);
  background: transparent;
  border-radius: var(--radius);
  cursor: pointer;
  font-size: 13.5px;
  font-weight: 500;
  transition: border-color 0.15s ease, background 0.15s ease;
}
.lang-btn:hover { border-color: var(--ink); background: var(--surface-alt); }

.btn-primary {
  min-height: 48px;
  padding: 10px 22px;
  background: var(--accent);
  color: #FFFFFF;
  border: none;
  border-radius: var(--radius);
  text-decoration: none;
  font-weight: 600;
  font-size: 15.5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1.4;
  max-width: 100%;
  cursor: pointer;
  transition: background 0.15s ease;
}
.btn-primary:hover { background: var(--accent-hover); }
.btn-primary:disabled { opacity: 0.52; cursor: not-allowed; }

.btn-secondary {
  min-height: 44px;
  padding: 8px 16px;
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1.4;
  max-width: 100%;
  cursor: pointer;
}
.btn-secondary:hover { border-color: var(--ink); background: var(--surface-alt); }
.btn-secondary:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-wa {
  min-height: 46px;
  padding: 10px 18px;
  background: var(--wa);
  color: #FFFFFF;
  border: none;
  border-radius: var(--radius);
  text-decoration: none;
  font-weight: 600;
  font-size: 14.5px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  line-height: 1.4;
  max-width: 100%;
  cursor: pointer;
}
.btn-wa:hover { background: var(--wa-hover); }

.btn-danger {
  min-height: 36px;
  padding: 0 12px;
  background: var(--err-bg);
  color: var(--err);
  border: 1px solid var(--err-line);
  border-radius: var(--radius);
  font-weight: 600;
  font-size: 12.5px;
  cursor: pointer;
}
.btn-danger:hover { background: #FBDCDC; }

/* True A4 Preview Stage (explicitly isolated LTR & perfectly centered) */
.a4-desk {
  background: var(--desk);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 20px;
  direction: ltr;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  overflow: hidden;
  width: 100%;
}
.a4-scale-box {
  position: relative;
  flex-shrink: 0;
  margin-inline: auto;
}
.a4-page {
  width: 794px;
  height: 1123px;
  background: #FFFFFF;
  box-shadow: var(--shadow-paper);
  position: absolute;
  top: 0;
  left: 0;
  overflow: hidden;
  direction: ltr;
  text-align: left;
  user-select: none;
  transform-origin: top left;
}
.a4-page.is-overflowing {
  box-shadow: var(--shadow-paper), inset 0 -5px 0 #C27803;
}
.a4-page.allow-select { user-select: text; }

/* Subtle non-destructive watermark layer */
.wm-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 8;
  overflow: hidden;
}
.wm-diag {
  position: absolute;
  inset: -140px;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  place-items: center;
  transform: rotate(-28deg);
  opacity: 0.048;
  font-family: 'Inter', sans-serif;
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #111;
}
.wm-footer-ribbon {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(30, 29, 26, 0.055);
  border-top: 1px dashed rgba(30, 29, 26, 0.16);
  text-align: center;
  font-family: 'Inter', sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: rgba(30, 29, 26, 0.58);
  padding: 6px 0;
}

.notice-box {
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 13.5px;
  line-height: 1.55;
  border: 1px solid var(--line);
  background: var(--surface);
}
.notice-warn {
  background: var(--warn-bg);
  color: var(--warn);
  border-color: var(--warn-line);
}
.notice-err {
  background: var(--err-bg);
  color: var(--err);
  border-color: var(--err-line);
}
.notice-ok {
  background: var(--accent-soft);
  color: var(--accent);
  border-color: #B7D4C8;
}

${CV_TEMPLATES_CSS}
`;
