import {
  ACCENT_PALETTES,
  CAREER_TRACK_LABELS,
  FONT_STYLE_LABELS,
  TEMPLATE_LABELS,
} from '../shared/schema';
import { BASE_TOKENS_CSS, FONTS_LINK } from './styles';

function safeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

export function renderAdminPage(authenticated: boolean): string {
  const metaJson = safeJson({
    templates: TEMPLATE_LABELS,
    accents: ACCENT_PALETTES,
    fonts: FONT_STYLE_LABELS,
    tracks: CAREER_TRACK_LABELS,
  });

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>لوحة التحكم — سيرتي</title>
  ${FONTS_LINK}
  <style>
    ${BASE_TOKENS_CSS}
    body { font-size: 14.5px; line-height: 1.55; }

    .admin-header {
      position: sticky;
      top: 0;
      z-index: 30;
      border-bottom: 1px solid var(--line);
      background: rgba(246, 242, 234, 0.96);
      backdrop-filter: blur(8px);
    }
    .admin-header-inner {
      max-width: 1280px;
      margin-inline: auto;
      padding: 10px 20px;
      min-height: 62px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .header-brand-grp { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .header-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .status-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      border: 1px solid var(--line);
      background: var(--surface);
      color: var(--muted);
      white-space: nowrap;
    }
    .status-chip.live { background: var(--accent-soft); color: var(--accent); border-color: #B7D4C8; }
    .status-chip.paused { background: var(--err-bg); color: var(--err); border-color: var(--err-line); }
    .status-chip.auto { background: var(--warn-bg); color: var(--warn); border-color: var(--warn-line); }
    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: currentColor;
      flex-shrink: 0;
    }

    .admin-wrap {
      max-width: 1280px;
      margin: 20px auto 72px;
      padding-inline: 20px;
    }
    .login-card {
      max-width: 400px;
      margin: 72px auto;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 26px;
      display: grid;
      gap: 14px;
    }
    .field-input, .field-textarea, .field-select {
      width: 100%;
      padding: 8px 11px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: #FFFEFC;
      font-size: 13.5px;
      line-height: 1.45;
      min-height: 38px;
    }
    .field-textarea { min-height: 74px; resize: vertical; }
    .num-tab { font-variant-numeric: tabular-nums; }

    /* Single-row accessible tabs */
    .tabs-bar {
      display: flex;
      align-items: center;
      overflow-x: auto;
      border-bottom: 1px solid var(--line);
      margin-bottom: 20px;
      gap: 4px;
      scrollbar-width: none;
      scroll-snap-type: inline proximity;
    }
    .tabs-bar::-webkit-scrollbar { display: none; }
    .tab-btn {
      position: relative;
      flex: none;
      scroll-snap-align: start;
      min-height: 44px;
      padding: 8px 16px;
      border: none;
      background: transparent;
      color: var(--muted);
      font-weight: 600;
      font-size: 14px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
      transition: color 0.15s ease;
    }
    .tab-btn:hover { color: var(--ink); }
    .tab-btn[aria-selected="true"] {
      color: var(--accent);
    }
    .tab-btn[aria-selected="true"]::after {
      content: "";
      position: absolute;
      inset: auto 0 0;
      border-block-end: 3px solid var(--accent);
    }
    .tab-pill {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      border-radius: 999px;
      background: var(--warn-bg);
      color: var(--warn);
      border: 1px solid var(--warn-line);
      font-size: 11px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
    .panel-body {
      display: grid;
      gap: 18px;
    }

    /* Toolbars & filters */
    .toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .range-pills, .filter-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .pill-btn {
      min-height: 34px;
      padding: 0 12px;
      border: 1px solid var(--line);
      background: var(--surface);
      color: var(--muted);
      border-radius: var(--radius);
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .pill-btn:hover { border-color: var(--ink); color: var(--ink); }
    .pill-btn.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #FFFFFF;
    }
    .sm-btn { min-height: 34px; padding: 0 11px; font-size: 12px; }
    .xs-btn { min-height: 30px; padding: 0 9px; font-size: 11.5px; }

    /* KPI grid */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
      gap: 12px;
    }
    .kpi-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 15px 16px;
      display: grid;
      gap: 5px;
      text-align: start;
      align-content: start;
    }
    .kpi-card.is-clickable {
      cursor: pointer;
      transition: border-color 0.15s ease, transform 0.12s ease;
    }
    .kpi-card.is-clickable:hover { border-color: var(--accent); transform: translateY(-1px); }
    .kpi-card.has-pending { border-color: var(--warn-line); background: #FFFBF2; }
    .kpi-label { font-size: 12px; font-weight: 600; color: var(--muted); }
    .kpi-val {
      font-size: 28px;
      font-weight: 700;
      line-height: 1.15;
      color: var(--ink);
      font-variant-numeric: tabular-nums;
    }
    .kpi-sub { font-size: 11.5px; color: var(--muted); font-variant-numeric: tabular-nums; }

    /* Cards & 2-col layout */
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 18px;
      display: grid;
      gap: 14px;
      min-width: 0;
      align-content: start;
    }
    .card-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      flex-wrap: wrap;
      border-bottom: 1px solid var(--line-soft);
      padding-bottom: 8px;
    }
    .card-head h2 { margin: 0; font-size: 16px; font-weight: 700; }
    .card-note { font-size: 12px; color: var(--muted); }

    /* SVG chart */
    .chart-wrap { width: 100%; overflow-x: auto; direction: ltr; }
    .chart-svg { display: block; width: 100%; min-width: 480px; height: auto; }
    .chart-legend {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      font-size: 12px;
      color: var(--muted);
    }
    .legend-item { display: inline-flex; align-items: center; gap: 6px; }
    .legend-swatch { width: 11px; height: 11px; border-radius: 2px; display: inline-block; }

    /* Horizontal bars (funnel, breakdowns, steps) */
    .bar-list { display: grid; gap: 9px; }
    .bar-row { display: grid; gap: 4px; }
    .bar-meta {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      font-size: 12.5px;
    }
    .bar-label { color: var(--ink); font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .bar-num { color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; font-size: 12px; }
    .bar-track {
      height: 8px;
      background: var(--surface-alt);
      border-radius: 999px;
      overflow: hidden;
    }
    .bar-fill {
      height: 100%;
      background: var(--accent);
      border-radius: 999px;
      min-width: 2px;
    }
    .bar-fill.alt { background: #1E3A5F; }
    .bar-fill.warn { background: #B7791F; }
    .bar-fill.err { background: var(--err); }
    .sub-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
    .mini-heading { margin: 0 0 8px; font-size: 12.5px; font-weight: 700; color: var(--muted); }

    /* Filters bar inside Orders */
    .filters-bar {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 12px;
    }
    .search-input { flex: 1 1 220px; min-width: 180px; }
    .filter-select { width: auto; min-width: 145px; }

    /* Tables */
    .table-wrap {
      overflow-x: auto;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
    }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td {
      padding: 11px 12px;
      border-bottom: 1px solid var(--line-soft);
      text-align: start;
      vertical-align: top;
    }
    th { background: var(--surface-alt); font-weight: 700; white-space: nowrap; font-size: 12.5px; }
    tr:last-child td { border-bottom: none; }
    tbody tr:hover { background: #FCFBF7; }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 700;
      white-space: nowrap;
    }
    .b-pending { background: var(--warn-bg); color: var(--warn); }
    .b-approved { background: var(--accent-soft); color: var(--accent); }
    .b-expired { background: var(--err-bg); color: var(--err); }
    .b-neutral { background: var(--surface-alt); color: var(--ink); }
    .badge-row { display: flex; flex-wrap: wrap; gap: 4px; }
    .actions { display: flex; gap: 5px; flex-wrap: wrap; }
    .muted-xs { font-size: 11.5px; color: var(--muted); }
    .note-snippet {
      margin-top: 4px;
      font-size: 11.5px;
      color: var(--warn);
      background: var(--warn-bg);
      padding: 2px 6px;
      border-radius: 3px;
      display: inline-block;
      max-width: 240px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .swatch-dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      border: 1px solid rgba(0, 0, 0, 0.16);
      vertical-align: middle;
      margin-inline-end: 4px;
    }

    /* Settings form */
    .settings-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    .field-lbl { display: grid; gap: 5px; font-size: 12.5px; font-weight: 600; }
    .field-lbl small { font-weight: 400; color: var(--muted); font-size: 11.5px; }
    .toggle-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px 12px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--bg);
      cursor: pointer;
    }
    .toggle-row input[type="checkbox"] {
      width: 18px;
      height: 18px;
      margin-top: 2px;
      accent-color: var(--accent);
      flex-shrink: 0;
    }
    .toggle-row strong { display: block; font-size: 13.5px; }
    .toggle-row span { display: block; font-size: 12px; color: var(--muted); }

    .health-kv {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .kv-box {
      padding: 10px 12px;
      border: 1px solid var(--line-soft);
      border-radius: var(--radius);
      background: var(--bg);
    }
    .kv-box span { display: block; font-size: 11.5px; color: var(--muted); }
    .kv-box strong { display: block; font-size: 14px; font-variant-numeric: tabular-nums; margin-top: 2px; }

    .feed-list { display: grid; gap: 6px; max-height: 360px; overflow-y: auto; }
    .feed-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 10px;
      padding: 8px 10px;
      border: 1px solid var(--line-soft);
      border-radius: var(--radius);
      background: var(--bg);
      font-size: 12.5px;
      flex-wrap: wrap;
    }

    /* Native dialogs (Modern Web Guidance) */
    dialog {
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--surface);
      color: var(--ink);
      padding: 0;
      width: min(760px, calc(100vw - 24px));
      max-height: calc(100dvh - 32px);
      box-shadow: 0 24px 64px rgba(20, 19, 17, 0.28);
    }
    dialog[open] { display: flex; flex-direction: column; }
    dialog.confirm-dialog { width: min(440px, calc(100vw - 24px)); }
    dialog:modal { overscroll-behavior: contain; }
    dialog::backdrop {
      background: rgba(20, 19, 17, 0.56);
      backdrop-filter: blur(2px);
      overflow: hidden;
      overscroll-behavior: contain;
    }
    .dlg-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      padding: 14px 18px;
      border-bottom: 1px solid var(--line);
      background: var(--bg);
      flex-shrink: 0;
    }
    .dlg-head h1 { margin: 0; font-size: 18px; font-weight: 700; }
    .dlg-body {
      padding: 18px;
      overflow-y: auto;
      display: grid;
      gap: 16px;
    }
    .dlg-foot {
      padding: 12px 18px;
      border-top: 1px solid var(--line);
      background: var(--bg);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      flex-shrink: 0;
    }
    .cv-preview-grid {
      display: flex;
      gap: 14px;
      align-items: flex-start;
      flex-wrap: wrap;
    }
    .cv-photo-sm {
      width: 68px;
      height: 68px;
      border-radius: 6px;
      object-fit: cover;
      border: 1px solid var(--line);
      flex-shrink: 0;
    }
    .cv-counts { display: flex; flex-wrap: wrap; gap: 6px; }
    .summary-box {
      padding: 10px 12px;
      border: 1px solid var(--line-soft);
      background: var(--bg);
      border-radius: var(--radius);
      font-size: 12.5px;
      direction: ltr;
      text-align: left;
      line-height: 1.5;
    }

    /* Accessible manual popover toast region */
    .toast-region {
      position: fixed;
      inset-block-end: 20px;
      inset-inline-start: 20px;
      z-index: 60;
      display: grid;
      gap: 8px;
      max-width: min(360px, calc(100vw - 32px));
      pointer-events: none;
    }
    .toast-item {
      pointer-events: auto;
      position: fixed;
      inset: auto;
      inset-block-end: 20px;
      inset-inline-start: 20px;
      margin: 0;
      max-width: min(360px, calc(100vw - 32px));
      background: var(--ink);
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: var(--radius);
      padding: 10px 12px;
      font-size: 13px;
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.24);
    }
    .toast-item:is(:popover-open, .\\:popover-open) { display: flex; }
    .toast-item.is-err { background: var(--err); }
    .toast-item.is-ok { background: var(--accent); }
    .toast-close {
      background: transparent;
      border: 1px solid rgba(255,255,255,0.35);
      color: #FFFFFF;
      border-radius: 3px;
      min-height: 24px;
      padding: 0 7px;
      font-size: 12px;
      cursor: pointer;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @media (max-width: 920px) {
      .admin-wrap { padding-inline: 12px; }
      .grid-2, .settings-grid, .sub-grid, .health-kv { grid-template-columns: 1fr; }
      .kpi-val { font-size: 24px; }
      .card { padding: 14px; }
    }
  </style>
</head>
<body>
  <header class="admin-header">
    <div class="admin-header-inner">
      <div class="header-brand-grp">
        <a class="brand" href="/"><span class="brand-ar">سيرتي</span><span class="brand-en">Admin</span></a>
        ${
          authenticated
            ? `<span class="status-chip" id="hdrServiceChip"><span class="dot"></span><span id="hdrServiceText">جاري التحميل...</span></span>
               <span class="status-chip" id="hdrModeChip" style="display:none"></span>`
            : ''
        }
      </div>
      <div class="header-actions">
        <a class="btn-secondary sm-btn" href="/" target="_blank" rel="noopener">عرض الموقع</a>
        ${
          authenticated
            ? `<button class="lang-btn" id="logoutBtn" type="button" style="min-height:34px;font-size:12.5px">تسجيل الخروج</button>`
            : ''
        }
      </div>
    </div>
  </header>

  <main class="admin-wrap">
    ${
      !authenticated
        ? `
      <form class="login-card" id="loginForm">
        <h1 style="margin:0;font-size:22px">دخول لوحة الإدارة</h1>
        <p class="muted-xs" style="margin:0">لوحة متابعة الزوار، تجارب الاستوديو، الطلبات، وإعدادات سيرتي.</p>
        <div id="loginErr" class="notice-box notice-err" style="display:none"></div>
        <label class="field-lbl" for="pw">كلمة المرور
          <input class="field-input" id="pw" type="password" required autocomplete="current-password" />
        </label>
        <button class="btn-primary" type="submit">دخول</button>
      </form>
      <script>
        document.getElementById('loginForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const err = document.getElementById('loginErr');
          err.style.display = 'none';
          const res = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: document.getElementById('pw').value }),
          });
          if (res.ok) { location.reload(); return; }
          const data = await res.json().catch(() => ({}));
          err.textContent = data.error || 'كلمة المرور غير صحيحة';
          err.style.display = 'block';
        });
      </script>
    `
        : `
      <div class="tabs-bar" id="adminTablist" role="tablist" focusgroup="tablist nomemory" aria-label="أقسام لوحة التحكم">
        <button type="button" class="tab-btn" role="tab" id="tab-overview" data-tab="overview" aria-selected="true" focusgroupstart>نظرة عامة والزوار</button>
        <button type="button" class="tab-btn" role="tab" id="tab-orders" data-tab="orders" aria-selected="false">
          الطلبات <span class="tab-pill" id="ordersPendingPill" style="display:none">0</span>
        </button>
        <button type="button" class="tab-btn" role="tab" id="tab-studio" data-tab="studio" aria-selected="false">تجارب الاستوديو</button>
        <button type="button" class="tab-btn" role="tab" id="tab-service" data-tab="service" aria-selected="false">الخدمة والتحكم</button>
      </div>

      <!-- TAB 1: Overview & Visitors -->
      <div role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" tabindex="0">
        <div class="panel-body">
          <div class="toolbar">
            <div>
              <h1 style="margin:0;font-size:22px">الإحصائيات والزوار</h1>
              <p class="muted-xs" style="margin:2px 0 0">تُستثنى زياراتك كأدمن والروبوتات تلقائيًا، وتُحسب الأيام بتوقيت القاهرة.</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <div class="range-pills" id="rangePills" role="group" aria-label="الفترة الزمنية">
                <button type="button" class="pill-btn" data-days="1">اليوم</button>
                <button type="button" class="pill-btn active" data-days="7">7 أيام</button>
                <button type="button" class="pill-btn" data-days="14">14 يوم</button>
                <button type="button" class="pill-btn" data-days="30">30 يوم</button>
                <button type="button" class="pill-btn" data-days="90">90 يوم</button>
              </div>
              <button type="button" class="btn-secondary sm-btn" id="refreshAllBtn">تحديث</button>
            </div>
          </div>

          <div class="kpi-grid" id="overviewKpis"></div>

          <div class="card">
            <div class="card-head">
              <h2>النشاط اليومي</h2>
              <div class="chart-legend">
                <span class="legend-item"><span class="legend-swatch" style="background:#1B5E4A"></span>زوار</span>
                <span class="legend-item"><span class="legend-swatch" style="background:#1E3A5F"></span>تجارب استوديو</span>
                <span class="legend-item"><span class="legend-swatch" style="background:#B7791F"></span>طلبات</span>
              </div>
            </div>
            <div class="chart-wrap" id="trendChart"></div>
          </div>

          <div class="grid-2">
            <div class="card">
              <div class="card-head">
                <h2>رحلة المستخدم داخل سيرتي</h2>
                <span class="card-note" id="funnelRateNote">—</span>
              </div>
              <div class="bar-list" id="funnelBars"></div>
            </div>

            <div class="card">
              <div class="card-head">
                <h2>شعبية القوالب والمجالات</h2>
                <span class="card-note">تجارب الاستوديو / الطلبات</span>
              </div>
              <div>
                <p class="mini-heading">القوالب الـ 5</p>
                <div class="bar-list" id="templateBars"></div>
              </div>
              <div style="border-top:1px solid var(--line-soft);padding-top:12px">
                <p class="mini-heading">أكثر المجالات اختيارًا</p>
                <div class="bar-list" id="trackBars"></div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-head">
              <h2>مصادر الزيارات والجمهور</h2>
              <span class="card-note" id="audienceRangeNote">—</span>
            </div>
            <div class="sub-grid">
              <div>
                <p class="mini-heading">مصادر الإحالة (Referrers)</p>
                <div class="bar-list" id="referrerBars"></div>
                <div id="utmWrap" style="margin-top:12px;display:none">
                  <p class="mini-heading">حملات UTM</p>
                  <div class="bar-list" id="utmBars"></div>
                </div>
              </div>
              <div>
                <p class="mini-heading">الدول</p>
                <div class="bar-list" id="countryBars"></div>
              </div>
              <div>
                <p class="mini-heading">الأجهزة</p>
                <div class="bar-list" id="deviceBars"></div>
              </div>
              <div>
                <p class="mini-heading">أكثر الصفحات زيارة</p>
                <div class="bar-list" id="pageBars"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: Orders & Control -->
      <div role="tabpanel" id="panel-orders" aria-labelledby="tab-orders" hidden="until-found">
        <div class="panel-body">
          <div class="toolbar">
            <div>
              <h1 style="margin:0;font-size:22px">إدارة الطلبات</h1>
              <p class="muted-xs" style="margin:2px 0 0" id="ordersCountLine">جاري التحميل...</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn-secondary sm-btn" id="refreshOrdersBtn" type="button">تحديث القائمة</button>
              <button class="btn-secondary sm-btn" id="quickCleanupBtn" type="button">تنظيف المنتهي</button>
            </div>
          </div>

          <div class="filters-bar">
            <input class="field-input search-input" id="orderSearch" type="search" placeholder="ابحث بالاسم، الإيميل، الهاتف، أو التوكن..." aria-label="بحث في الطلبات" />
            <div class="filter-chips" id="orderStatusFilters">
              <button type="button" class="pill-btn active" data-status="all">الكل</button>
              <button type="button" class="pill-btn" data-status="pending">بانتظار التفعيل</button>
              <button type="button" class="pill-btn" data-status="approved">مفعّل</button>
              <button type="button" class="pill-btn" data-status="expired">منتهي</button>
            </div>
            <select class="field-select filter-select" id="orderTplFilter" aria-label="تصفية بالقالب">
              <option value="all">كل القوالب</option>
              <option value="harvard">Harvard Classic</option>
              <option value="tech">Clean Tech</option>
              <option value="modern">Minimalist Modern</option>
              <option value="executive">Executive Banner</option>
              <option value="swiss">Swiss Corporate</option>
            </select>
            <select class="field-select filter-select" id="orderSort" aria-label="ترتيب الطلبات">
              <option value="newest">الأحدث إنشاءً</option>
              <option value="expiring">الأقرب للانتهاء</option>
              <option value="oldest">الأقدم إنشاءً</option>
              <option value="low_quota">الأقل تحميلات متبقية</option>
            </select>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>الاسم / التواصل</th>
                  <th>القالب والمحتوى</th>
                  <th>الحالة والصلاحية</th>
                  <th>المتبقي</th>
                  <th>الإنشاء</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody id="ordersBody">
                <tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px">جاري التحميل...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB 3: Studio Trials & Behavior -->
      <div role="tabpanel" id="panel-studio" aria-labelledby="tab-studio" hidden="until-found">
        <div class="panel-body">
          <div class="toolbar">
            <div>
              <h1 style="margin:0;font-size:22px">تجارب الاستوديو وسلوك المستخدمين</h1>
              <p class="muted-xs" style="margin:2px 0 0">بيانات سلوكية مجهولة بالكامل بدون حفظ أي نصوص CV أو بيانات شخصية غير مرسلة.</p>
            </div>
          </div>

          <div class="kpi-grid" id="studioKpis"></div>

          <div class="grid-2">
            <div class="card">
              <div class="card-head">
                <h2>الوصول لكل خطوة (Drop-off)</h2>
                <span class="card-note">نسبة من دخلوا الاستوديو</span>
              </div>
              <div class="bar-list" id="stepBars"></div>
            </div>

            <div class="card">
              <div class="card-head">
                <h2>إشارات التخصيص وتجربة الاستخدام</h2>
              </div>
              <div class="sub-grid">
                <div>
                  <p class="mini-heading">استخدام الميزات</p>
                  <div class="bar-list" id="uxFeatureBars"></div>
                </div>
                <div>
                  <p class="mini-heading">الألوان المختارة</p>
                  <div class="bar-list" id="accentBars"></div>
                  <p class="mini-heading" style="margin-top:12px">الخطوط المختارة</p>
                  <div class="bar-list" id="fontBars"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-head">
              <h2>أحدث جلسات الاستوديو (آخر 40)</h2>
              <div class="filter-chips" id="sessionFilters">
                <button type="button" class="pill-btn active" data-sfilter="all">الكل</button>
                <button type="button" class="pill-btn" data-sfilter="abandoned">جرّبوا ولم يرسلوا</button>
                <button type="button" class="pill-btn" data-sfilter="submitted">أرسلوا طلب</button>
                <button type="button" class="pill-btn" data-sfilter="friction">واجهوا تحذير عربي/A4</button>
              </div>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>الوقت والمدة</th>
                    <th>الجهاز / الدولة</th>
                    <th>المجال والقوالب</th>
                    <th>التقدم والجاهزية</th>
                    <th>السلوك</th>
                    <th>النتيجة</th>
                  </tr>
                </thead>
                <tbody id="sessionsBody">
                  <tr><td colspan="6" style="text-align:center;color:var(--muted);padding:24px">جاري التحميل...</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 4: Service Controls & Health -->
      <div role="tabpanel" id="panel-service" aria-labelledby="tab-service" hidden="until-found">
        <div class="panel-body">
          <div class="grid-2">
            <form class="card" id="settingsForm">
              <div class="card-head">
                <h2>التحكم المباشر في الخدمة</h2>
                <span class="card-note">يتطبق فورًا على الزوار الجدد</span>
              </div>

              <label class="toggle-row">
                <input type="checkbox" id="set_acceptingOrders" />
                <span>
                  <strong>استقبال الطلبات الجديدة</strong>
                  <span>عند الإيقاف يظهر للزائر تنبيه الصيانة ويُمنع إنشاء طلبات جديدة.</span>
                </span>
              </label>

              <label class="toggle-row">
                <input type="checkbox" id="set_autoApproveOrders" />
                <span>
                  <strong>التفعيل التلقائي الفوري (بدون واتساب)</strong>
                  <span>يُفعّل أي طلب جديد فور إرساله مباشرة بالمدة والحصص الافتراضية.</span>
                </span>
              </label>

              <div class="settings-grid">
                <label class="field-lbl">مدة الصلاحية (بالساعات)
                  <input class="field-input num-tab" id="set_accessWindowHours" type="number" min="1" max="720" required />
                  <small>الافتراضي 72 ساعة (3 أيام).</small>
                </label>
                <label class="field-lbl">رقم واتساب الاستقبال
                  <input class="field-input" dir="ltr" style="text-align:left" id="set_whatsappNumber" type="text" placeholder="201069160401" />
                  <small>بصيغة دولية بدون + (مثال: 2010...).</small>
                </label>
                <label class="field-lbl">تحميلات PDF الافتراضية
                  <input class="field-input num-tab" id="set_defaultPdfDownloads" type="number" min="1" max="20" required />
                </label>
                <label class="field-lbl">تحميلات Word الافتراضية
                  <input class="field-input num-tab" id="set_defaultDocxDownloads" type="number" min="1" max="20" required />
                </label>
              </div>

              <label class="field-lbl">رسالة التوقف المؤقت (عربي)
                <textarea class="field-textarea" id="set_pausedMessageAr" maxlength="240"></textarea>
              </label>
              <label class="field-lbl">رسالة التوقف المؤقت (إنجليزي)
                <textarea class="field-textarea" dir="ltr" style="text-align:left" id="set_pausedMessageEn" maxlength="240"></textarea>
              </label>

              <label class="toggle-row">
                <input type="checkbox" id="set_announcementEnabled" />
                <span>
                  <strong>إظهار شريط إعلان أعلى الموقع</strong>
                  <span>يظهر شريط أنيق أسفل الهيدر في الرئيسية والاستوديو.</span>
                </span>
              </label>

              <label class="field-lbl">نص الإعلان (عربي)
                <input class="field-input" id="set_announcementAr" type="text" maxlength="220" placeholder="مثال: الأداة مجانية بالكامل طوال هذا الأسبوع!" />
              </label>
              <label class="field-lbl">نص الإعلان (إنجليزي)
                <input class="field-input" dir="ltr" style="text-align:left" id="set_announcementEn" type="text" maxlength="220" placeholder="e.g. Completely free all week!" />
              </label>

              <div id="settingsStatus" class="notice-box" style="display:none"></div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button class="btn-primary sm-btn" id="saveSettingsBtn" type="submit" style="min-height:40px;padding-inline:20px">حفظ الإعدادات</button>
              </div>
            </form>

            <div style="display:grid;gap:16px;align-content:start">
              <div class="card">
                <div class="card-head">
                  <h2>صحة الخدمة والصيانة</h2>
                  <span class="card-note" id="generatedAtNote">—</span>
                </div>
                <div class="health-kv" id="healthKv"></div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button type="button" class="btn-secondary sm-btn" id="runCleanupBtn">تنظيف الطلبات المنتهية الآن</button>
                  <button type="button" class="btn-secondary sm-btn" id="pruneAnalyticsBtn">حذف إحصائيات أقدم من 30 يوم</button>
                </div>
              </div>

              <div class="card">
                <div class="card-head">
                  <h2>أحدث أحداث الخدمة (آخر 25)</h2>
                  <span class="card-note">تبقى محفوظة بعد حذف الطلبات</span>
                </div>
                <div class="feed-list" id="eventsFeed"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Native Order Control & CV Inspector Modal -->
      <dialog id="orderModal" closedby="any" aria-labelledby="orderModalTitle">
        <div class="dlg-head">
          <h1 id="orderModalTitle">تفاصيل والتحكم في الطلب</h1>
          <form method="dialog"><button type="submit" class="btn-secondary xs-btn" aria-label="إغلاق">إغلاق</button></form>
        </div>
        <div class="dlg-body" id="orderModalBody">
          <p class="muted-xs" style="margin:0">جاري تحميل بيانات الطلب...</p>
        </div>
        <div class="dlg-foot">
          <button type="button" class="btn-danger" id="modalDeleteBtn" style="display:none">حذف الطلب نهائيًا</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <form method="dialog"><button type="submit" class="btn-secondary sm-btn">إغلاق</button></form>
            <button type="button" class="btn-primary sm-btn" id="modalSaveBtn" style="display:none;min-height:36px">حفظ التعديلات</button>
          </div>
        </div>
      </dialog>

      <!-- Native Confirmation Modal (replaces confirm/alert) -->
      <dialog id="confirmModal" class="confirm-dialog" aria-labelledby="confirmTitle">
        <div class="dlg-head">
          <h1 id="confirmTitle">تأكيد الإجراء</h1>
        </div>
        <div class="dlg-body">
          <p id="confirmMsg" style="margin:0;line-height:1.6"></p>
        </div>
        <div class="dlg-foot" style="justify-content:flex-end">
          <form method="dialog" style="display:flex;gap:8px">
            <button type="submit" value="cancel" class="btn-secondary sm-btn" autofocus>إلغاء</button>
            <button type="submit" value="confirm" class="btn-danger" id="confirmOkBtn" style="min-height:34px">تأكيد</button>
          </form>
        </div>
      </dialog>

      <!-- Accessible Manual Popover Toast Region -->
      <div class="toast-region" role="region" aria-label="إشعارات لوحة التحكم">
        <div id="adminToast" class="toast-item" popover="manual">
          <span id="adminToastText"></span>
          <button type="button" class="toast-close" popovertarget="adminToast" popovertargetaction="hide" aria-label="إغلاق الإشعار">✕</button>
        </div>
      </div>
      <p class="sr-only">إشعارات الحالة</p>
      <div id="ariaLiveFallback" class="sr-only" aria-live="polite"></div>

      <script>
        const META = ${metaJson};
        const STATUS_AR = { pending: 'بانتظار التفعيل', approved: 'مفعّل', expired: 'منتهي' };
        const DEVICE_AR = { mobile: 'موبايل', desktop: 'ديسكتوب', tablet: 'تابلت' };
        const PAGE_AR = { '/': 'الرئيسية', '/studio': 'الاستوديو', '/order': 'صفحة الطلب' };
        const EVENT_AR = {
          order_created: 'طلب جديد',
          order_approved: 'تفعيل يدوي',
          order_auto_approved: 'تفعيل تلقائي',
          order_deleted: 'حذف طلب',
          download_pdf: 'تحميل PDF',
          download_docx: 'تحميل Word',
          export_error: 'خطأ تصدير',
          cron_cleanup: 'تنظيف تلقائي (Cron)',
          manual_cleanup: 'تنظيف يدوي',
        };
        const REGION_NAMES = (typeof Intl !== 'undefined' && Intl.DisplayNames)
          ? new Intl.DisplayNames(['ar'], { type: 'region' })
          : null;

        let currentRange = 7;
        let dashboardData = null;
        let allOrders = [];
        let orderStatusFilter = 'all';
        let sessionFilter = 'all';
        let activeOrderToken = null;
        let activeOrderData = null;
        let toastTimer = 0;

        function esc(s) {
          return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
        }
        function fmtDate(ms) {
          if (!ms) return '—';
          return new Date(ms).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' });
        }
        function fmtShortDay(dayKey) {
          if (!dayKey) return '';
          const parts = dayKey.split('-');
          return parts.length === 3 ? (parts[2] + '/' + parts[1]) : dayKey;
        }
        function fmtDuration(sec) {
          const s = Math.max(0, Math.round(sec || 0));
          if (s < 60) return s + ' ث';
          const m = Math.floor(s / 60);
          const rem = s % 60;
          return m + ' د ' + (rem ? (rem + ' ث') : '');
        }
        function fmtRemaining(ms) {
          if (!ms) return '';
          const diff = ms - Date.now();
          if (diff <= 0) return 'انتهت';
          const hours = Math.floor(diff / 3600000);
          const mins = Math.floor((diff % 3600000) / 60000);
          if (hours >= 24) return 'متبقي ' + Math.floor(hours / 24) + ' ي ' + (hours % 24) + ' س';
          if (hours > 0) return 'متبقي ' + hours + ' س ' + mins + ' د';
          return 'متبقي ' + mins + ' د';
        }
        function normalizeWaPhone(phone) {
          let digits = String(phone || '').replace(/\\D/g, '');
          if (!digits) return '';
          if (digits.startsWith('00')) digits = digits.slice(2);
          else if (/^01\\d{9}$/.test(digits)) digits = '20' + digits;
          return (digits.length >= 8 && digits.length <= 18) ? digits : '';
        }
        function countryLabel(code) {
          if (!code || code === 'XX') return 'غير معروف / محلي';
          try {
            const name = REGION_NAMES ? REGION_NAMES.of(code) : code;
            return name ? (name + ' (' + code + ')') : code;
          } catch {
            return code;
          }
        }
        function tplLabel(id) {
          return (META.templates[id] && META.templates[id].en) ? META.templates[id].en : (id || '—');
        }
        function trackLabel(id) {
          return (META.tracks[id] && META.tracks[id].ar) ? META.tracks[id].ar : (id || '—');
        }
        function accentLabel(id) {
          if (id === 'default') return 'افتراضي القالب';
          return (META.accents[id] && META.accents[id].ar) ? META.accents[id].ar : id;
        }
        function fontLabel(id) {
          return (META.fonts[id] && META.fonts[id].ar) ? META.fonts[id].ar : id;
        }

        // Light-dismiss fallback for browsers without <dialog closedby>
        if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
          const outside = (e, dlg) => {
            const r = dlg.getBoundingClientRect();
            return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
          };
          document.querySelectorAll('dialog[closedby="any"]').forEach((dlg) => {
            let pressedOut = false;
            dlg.addEventListener('pointerdown', (e) => { pressedOut = outside(e, dlg); });
            dlg.addEventListener('pointerup', (e) => { if (pressedOut && outside(e, dlg)) dlg.close(); });
          });
        }

        // Accessible Toast (manual popover + ariaNotify/live fallback, suppressed when a modal is open)
        function showToast(msg, kind) {
          const anyModal = Boolean(document.querySelector('dialog[open]'));
          if (anyModal) return;
          const el = document.getElementById('adminToast');
          const txt = document.getElementById('adminToastText');
          txt.textContent = msg;
          el.className = 'toast-item' + (kind === 'err' ? ' is-err' : kind === 'ok' ? ' is-ok' : '');
          try {
            if (typeof el.showPopover === 'function') el.showPopover();
            else el.classList.add(':popover-open');
          } catch {
            el.classList.add(':popover-open');
          }
          if (typeof document.ariaNotify === 'function') {
            document.ariaNotify(msg);
          } else {
            const live = document.getElementById('ariaLiveFallback');
            live.textContent = '';
            setTimeout(() => { live.textContent = msg; }, 20);
          }
          if (toastTimer) clearTimeout(toastTimer);
          toastTimer = setTimeout(() => {
            try {
              if (!el.contains(document.activeElement)) {
                if (typeof el.hidePopover === 'function') el.hidePopover();
                else el.classList.remove(':popover-open');
              }
            } catch {}
          }, 4200);
        }

        // Native confirmation dialog replacing confirm()
        function askConfirm(title, message, okText) {
          return new Promise((resolve) => {
            const dlg = document.getElementById('confirmModal');
            document.getElementById('confirmTitle').textContent = title;
            document.getElementById('confirmMsg').textContent = message;
            document.getElementById('confirmOkBtn').textContent = okText || 'تأكيد';
            dlg.returnValue = '';
            const onClose = () => {
              const val = dlg.returnValue;
              dlg.returnValue = '';
              dlg.removeEventListener('close', onClose);
              resolve(val === 'confirm');
            };
            dlg.addEventListener('close', onClose);
            dlg.showModal();
          });
        }

        // Accessible Tabs (supports focusgroup + arrow fallback + hidden="until-found")
        const tabBtns = Array.from(document.querySelectorAll('#adminTablist .tab-btn'));
        const tabPanels = {
          overview: document.getElementById('panel-overview'),
          orders: document.getElementById('panel-orders'),
          studio: document.getElementById('panel-studio'),
          service: document.getElementById('panel-service'),
        };
        function selectTab(name, focusTab) {
          tabBtns.forEach((btn) => {
            const active = btn.getAttribute('data-tab') === name;
            btn.setAttribute('aria-selected', active ? 'true' : 'false');
            btn.toggleAttribute('focusgroupstart', active);
            if (active) {
              btn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
              if (focusTab) btn.focus();
            }
          });
          Object.keys(tabPanels).forEach((k) => {
            const p = tabPanels[k];
            const show = k === name;
            if (show) {
              p.removeAttribute('hidden');
              p.setAttribute('tabindex', '0');
            } else {
              p.hidden = 'until-found';
              p.removeAttribute('tabindex');
            }
          });
          if (name === 'orders' && !allOrders.length) loadOrders();
        }
        const hasNativeFocusGroup = Object.hasOwn(HTMLElement.prototype, 'focusGroup');
        tabBtns.forEach((btn, idx) => {
          btn.addEventListener('click', () => selectTab(btn.getAttribute('data-tab'), false));
          if (!hasNativeFocusGroup) {
            btn.addEventListener('keydown', (e) => {
              const isRtl = document.documentElement.dir === 'rtl';
              let nextIdx = -1;
              if (e.key === 'ArrowRight') nextIdx = isRtl ? idx - 1 : idx + 1;
              else if (e.key === 'ArrowLeft') nextIdx = isRtl ? idx + 1 : idx - 1;
              else if (e.key === 'Home') nextIdx = 0;
              else if (e.key === 'End') nextIdx = tabBtns.length - 1;
              if (nextIdx >= 0) {
                e.preventDefault();
                const target = tabBtns[(nextIdx + tabBtns.length) % tabBtns.length];
                selectTab(target.getAttribute('data-tab'), true);
              }
            });
          }
        });
        Object.keys(tabPanels).forEach((k) => {
          tabPanels[k].addEventListener('beforematch', () => selectTab(k, false));
        });

        // Rendering helpers
        function renderBarRows(containerId, items, emptyText, cls) {
          const el = document.getElementById(containerId);
          if (!items || !items.length) {
            el.innerHTML = '<p class="muted-xs" style="margin:0">' + esc(emptyText || 'لا توجد بيانات في هذه الفترة.') + '</p>';
            return;
          }
          const maxVal = Math.max(1, ...items.map((x) => x.value || 0));
          el.innerHTML = items.map((it) => {
            const pct = it.pct !== undefined ? it.pct : Math.round(((it.value || 0) / maxVal) * 100);
            const right = it.rightText !== undefined ? it.rightText : String(it.value || 0);
            return '<div class="bar-row">' +
              '<div class="bar-meta"><span class="bar-label">' + it.labelHtml + '</span><span class="bar-num">' + esc(right) + '</span></div>' +
              '<div class="bar-track"><div class="bar-fill ' + (it.cls || cls || '') + '" style="width:' + Math.max(0, Math.min(100, pct)) + '%"></div></div>' +
            '</div>';
          }).join('');
        }

        function renderTrendChart(series) {
          const wrap = document.getElementById('trendChart');
          if (!series || !series.length) {
            wrap.innerHTML = '<p class="muted-xs" style="margin:0">لا توجد بيانات للعرض.</p>';
            return;
          }
          const W = 760;
          const H = 220;
          const padL = 36;
          const padR = 14;
          const padT = 16;
          const padB = 34;
          const chartW = W - padL - padR;
          const chartH = H - padT - padB;
          const maxVal = Math.max(3, ...series.flatMap((d) => [d.visitors, d.studioSessions, d.orders]));
          const stepW = chartW / series.length;
          const barW = Math.max(2, Math.min(14, (stepW - 8) / 3));
          const labelEvery = series.length > 21 ? Math.ceil(series.length / 10) : (series.length > 10 ? 2 : 1);

          let grid = '';
          for (let g = 0; g <= 3; g++) {
            const v = Math.round((maxVal * g) / 3);
            const y = padT + chartH - (chartH * g) / 3;
            grid += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#E8E0D1" stroke-width="1" />';
            grid += '<text x="' + (padL - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#625D52">' + v + '</text>';
          }

          let bars = '';
          series.forEach((d, i) => {
            const gx = padL + i * stepW + (stepW - barW * 3 - 4) / 2;
            const hV = (d.visitors / maxVal) * chartH;
            const hS = (d.studioSessions / maxVal) * chartH;
            const hO = (d.orders / maxVal) * chartH;
            const tip = esc(d.day + ' — زوار: ' + d.visitors + ' | استوديو: ' + d.studioSessions + ' | طلبات: ' + d.orders + ' | تحميلات: ' + d.downloads);
            bars += '<g><title>' + tip + '</title>' +
              '<rect x="' + gx.toFixed(1) + '" y="' + (padT + chartH - hV).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(0, hV).toFixed(1) + '" rx="2" fill="#1B5E4A" />' +
              '<rect x="' + (gx + barW + 2).toFixed(1) + '" y="' + (padT + chartH - hS).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(0, hS).toFixed(1) + '" rx="2" fill="#1E3A5F" />' +
              '<rect x="' + (gx + (barW + 2) * 2).toFixed(1) + '" y="' + (padT + chartH - hO).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + Math.max(0, hO).toFixed(1) + '" rx="2" fill="#B7791F" />' +
            '</g>';
            if (i % labelEvery === 0 || i === series.length - 1) {
              const tx = padL + i * stepW + stepW / 2;
              bars += '<text x="' + tx.toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10.5" fill="#625D52">' + esc(fmtShortDay(d.day)) + '</text>';
            }
          });

          wrap.innerHTML = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="رسم بياني للزوار وتجارب الاستوديو والطلبات">' + grid + bars + '</svg>';
        }

        function renderHeaderStatus(settings, pendingCount) {
          const chip = document.getElementById('hdrServiceChip');
          const txt = document.getElementById('hdrServiceText');
          const modeChip = document.getElementById('hdrModeChip');
          if (settings.acceptingOrders) {
            chip.className = 'status-chip live';
            txt.textContent = 'الخدمة مفتوحة';
          } else {
            chip.className = 'status-chip paused';
            txt.textContent = 'الطلبات متوقفة';
          }
          modeChip.style.display = 'inline-flex';
          if (settings.autoApproveOrders) {
            modeChip.className = 'status-chip auto';
            modeChip.textContent = 'تفعيل تلقائي';
          } else {
            modeChip.className = 'status-chip';
            modeChip.textContent = 'تفعيل يدوي';
          }

          const pill = document.getElementById('ordersPendingPill');
          if (pendingCount > 0) {
            pill.textContent = String(pendingCount);
            pill.style.display = 'inline-flex';
          } else {
            pill.style.display = 'none';
          }
        }

        function renderDashboard(data) {
          dashboardData = data;
          const k = data.kpis;
          renderHeaderStatus(data.settings, k.livePendingOrders);

          const rangeLabel = data.rangeDays === 1 ? 'اليوم' : ('آخر ' + data.rangeDays + ' يوم');
          document.getElementById('audienceRangeNote').textContent = rangeLabel;
          document.getElementById('funnelRateNote').textContent = 'نسبة التحويل: ' + k.conversionRate + '%';
          document.getElementById('generatedAtNote').textContent = 'آخر تحديث: ' + fmtDate(data.generatedAt);

          document.getElementById('overviewKpis').innerHTML =
            '<div class="kpi-card"><span class="kpi-label">الزوار اليوم</span><span class="kpi-val">' + k.visitorsToday + '</span><span class="kpi-sub">' + k.pageviewsToday + ' مشاهدة اليوم</span></div>' +
            '<div class="kpi-card"><span class="kpi-label">الزوار (' + esc(rangeLabel) + ')</span><span class="kpi-val">' + k.uniqueVisitors + '</span><span class="kpi-sub">' + k.pageviews + ' مشاهدة · الكلي: ' + k.allTimeVisitors + '</span></div>' +
            '<div class="kpi-card"><span class="kpi-label">دخلوا الاستوديو</span><span class="kpi-val">' + k.studioSessions + '</span><span class="kpi-sub">تفاعل فعلي: ' + k.engagedSessions + ' (' + k.engagementRate + '%)</span></div>' +
            '<button type="button" class="kpi-card is-clickable ' + (k.livePendingOrders > 0 ? 'has-pending' : '') + '" id="jumpPendingBtn">' +
              '<span class="kpi-label">طلبات بانتظار التفعيل</span><span class="kpi-val">' + k.livePendingOrders + '</span><span class="kpi-sub">مفعّل الآن: ' + k.liveApprovedOrders + ' · اضغط للمراجعة</span>' +
            '</button>' +
            '<div class="kpi-card"><span class="kpi-label">الطلبات (' + esc(rangeLabel) + ')</span><span class="kpi-val">' + k.ordersCreatedRange + '</span><span class="kpi-sub">تفعيل: ' + k.ordersApprovedRange + ' · الكلي: ' + k.ordersCreatedAllTime + '</span></div>' +
            '<div class="kpi-card"><span class="kpi-label">التحميلات (' + esc(rangeLabel) + ')</span><span class="kpi-val">' + (k.downloadsPdfRange + k.downloadsDocxRange) + '</span><span class="kpi-sub">PDF: ' + k.downloadsPdfRange + ' · Word: ' + k.downloadsDocxRange + ' · الكلي: ' + (k.downloadsPdfAllTime + k.downloadsDocxAllTime) + '</span></div>';

          document.getElementById('jumpPendingBtn')?.addEventListener('click', () => {
            orderStatusFilter = 'pending';
            document.querySelectorAll('#orderStatusFilters .pill-btn').forEach((b) => {
              b.classList.toggle('active', b.getAttribute('data-status') === 'pending');
            });
            selectTab('orders', false);
            renderOrdersTable();
          });

          renderTrendChart(data.dailySeries);

          // Funnel
          const funnelBase = Math.max(1, ...data.funnel.map((f) => f.count));
          renderBarRows('funnelBars', data.funnel.map((f, i) => ({
            labelHtml: esc(f.label),
            value: f.count,
            pct: Math.round((f.count / funnelBase) * 100),
            rightText: f.count + (i > 0 && funnelBase > 0 ? (' (' + Math.round((f.count / funnelBase) * 100) + '%)') : ''),
            cls: i === 4 ? 'warn' : i >= 5 ? '' : 'alt',
          })), 'لا توجد بيانات بعد.');

          // Templates
          const maxTpl = Math.max(1, ...data.breakdowns.templates.map((t) => Math.max(t.studioCount, t.orderCount)));
          renderBarRows('templateBars', data.breakdowns.templates.map((t) => ({
            labelHtml: '<span class="ltr-iso">' + esc(tplLabel(t.id)) + '</span>',
            value: t.studioCount,
            pct: Math.round((t.studioCount / maxTpl) * 100),
            rightText: t.studioCount + ' تجربة · ' + t.orderCount + ' طلب',
          })), 'لا توجد بيانات قوالب.');

          // Tracks
          renderBarRows('trackBars', data.breakdowns.tracks.map((tr) => ({
            labelHtml: esc(trackLabel(tr.id)),
            value: tr.count,
            cls: 'alt',
          })), 'لا توجد بيانات مجالات.');

          // Audience breakdowns
          renderBarRows('referrerBars', data.breakdowns.referrers.map((r) => ({
            labelHtml: r.key === 'direct' ? 'مباشر (Direct)' : ('<span class="ltr-iso">' + esc(r.key) + '</span>'),
            value: r.count,
          })), 'لا توجد زيارات بعد.');

          const utmWrap = document.getElementById('utmWrap');
          if (data.breakdowns.utms.length) {
            utmWrap.style.display = 'block';
            renderBarRows('utmBars', data.breakdowns.utms.map((u) => ({
              labelHtml: '<span class="ltr-iso">' + esc(u.key) + '</span>',
              value: u.count,
              cls: 'warn',
            })));
          } else {
            utmWrap.style.display = 'none';
          }

          renderBarRows('countryBars', data.breakdowns.countries.map((c) => ({
            labelHtml: esc(countryLabel(c.key)),
            value: c.count,
            cls: 'alt',
          })), 'لا توجد زيارات بعد.');

          renderBarRows('deviceBars', data.breakdowns.devices.map((dv) => ({
            labelHtml: esc(DEVICE_AR[dv.key] || dv.key),
            value: dv.count,
          })), 'لا توجد زيارات بعد.');

          renderBarRows('pageBars', data.breakdowns.pages.map((p) => ({
            labelHtml: esc(PAGE_AR[p.key] || p.key) + ' <span class="muted-xs ltr-iso">(' + esc(p.key) + ')</span>',
            value: p.count,
            cls: 'alt',
          })), 'لا توجد مشاهدات بعد.');

          // Studio tab
          const ux = data.breakdowns.uxSignals;
          const stTotal = Math.max(1, ux.totalSessions);
          document.getElementById('studioKpis').innerHTML =
            '<div class="kpi-card"><span class="kpi-label">نسبة التفاعل الحقيقي</span><span class="kpi-val">' + k.engagementRate + '%</span><span class="kpi-sub">' + k.engagedSessions + ' من ' + ux.totalSessions + ' جلسة</span></div>' +
            '<div class="kpi-card"><span class="kpi-label">متوسط مدة التجربة</span><span class="kpi-val">' + esc(fmtDuration(ux.avgDurationSec)) + '</span><span class="kpi-sub">متوسط الجاهزية: ' + ux.avgCompletionScore + ' / 5</span></div>' +
            '<div class="kpi-card"><span class="kpi-label">التعبئة الذكية / فارغ</span><span class="kpi-val">' + ux.quickFill + ' / ' + ux.startedBlank + '</span><span class="kpi-sub">استخدموا الاقتراحات: ' + ux.usedSuggestions + '</span></div>' +
            '<div class="kpi-card"><span class="kpi-label">لغة الاستوديو (AR / EN)</span><span class="kpi-val">' + ux.langAr + ' / ' + ux.langEn + '</span><span class="kpi-sub">تحويل اسم عربي: ' + ux.usedTranslit + '</span></div>' +
            '<div class="kpi-card"><span class="kpi-label">تحذيرات العربي</span><span class="kpi-val">' + ux.hitArabicError + '</span><span class="kpi-sub">' + Math.round((ux.hitArabicError / stTotal) * 100) + '% من الجلسات</span></div>' +
            '<div class="kpi-card"><span class="kpi-label">تحذيرات تجاوز A4</span><span class="kpi-val">' + ux.hitOverflowWarn + '</span><span class="kpi-sub">' + Math.round((ux.hitOverflowWarn / stTotal) * 100) + '% من الجلسات</span></div>';

          const stepNames = ['1. اختيار المجال', '2. البيانات الشخصية', '3. الملخص', '4. الخبرة', '5. التعليم', '6. المهارات'];
          renderBarRows('stepBars', data.breakdowns.stepsReached.map((s, idx) => ({
            labelHtml: esc(stepNames[idx] || ('خطوة ' + s.step)),
            value: s.count,
            pct: Math.round((s.count / stTotal) * 100),
            rightText: s.count + ' (' + Math.round((s.count / stTotal) * 100) + '%)',
            cls: idx >= 4 ? '' : 'alt',
          })), 'لا توجد جلسات استوديو في هذه الفترة.');

          renderBarRows('uxFeatureBars', [
            { labelHtml: 'أدخلوا بيانات شخصية', value: ux.enteredPersonalInfo, pct: Math.round((ux.enteredPersonalInfo / stTotal) * 100), rightText: String(ux.enteredPersonalInfo) },
            { labelHtml: 'استخدموا اقتراحات جاهزة', value: ux.usedSuggestions, pct: Math.round((ux.usedSuggestions / stTotal) * 100), rightText: String(ux.usedSuggestions) },
            { labelHtml: 'تعبئة ذكية (Quick Fill)', value: ux.quickFill, pct: Math.round((ux.quickFill / stTotal) * 100), rightText: String(ux.quickFill) },
            { labelHtml: 'فتحوا المعاينة / التكبير', value: ux.openedPreview, pct: Math.round((ux.openedPreview / stTotal) * 100), rightText: String(ux.openedPreview), cls: 'alt' },
            { labelHtml: 'حوّلوا اسم عربي لإنجليزي', value: ux.usedTranslit, pct: Math.round((ux.usedTranslit / stTotal) * 100), rightText: String(ux.usedTranslit), cls: 'alt' },
            { labelHtml: 'رفعوا صورة شخصية', value: ux.uploadedPhoto, pct: Math.round((ux.uploadedPhoto / stTotal) * 100), rightText: String(ux.uploadedPhoto), cls: 'warn' },
            { labelHtml: 'واجهوا تحذير عربي', value: ux.hitArabicError, pct: Math.round((ux.hitArabicError / stTotal) * 100), rightText: String(ux.hitArabicError), cls: 'err' },
            { labelHtml: 'واجهوا تجاوز صفحة A4', value: ux.hitOverflowWarn, pct: Math.round((ux.hitOverflowWarn / stTotal) * 100), rightText: String(ux.hitOverflowWarn), cls: 'warn' },
          ]);

          renderBarRows('accentBars', data.breakdowns.accents.map((a) => {
            const hex = META.accents[a.key] ? META.accents[a.key].hex : '#999999';
            return {
              labelHtml: '<span class="swatch-dot" style="background:' + esc(hex) + '"></span>' + esc(accentLabel(a.key)),
              value: a.count,
            };
          }), 'لا توجد بيانات ألوان.');

          renderBarRows('fontBars', data.breakdowns.fonts.map((f) => ({
            labelHtml: esc(fontLabel(f.key)),
            value: f.count,
            cls: 'alt',
          })), 'لا توجد بيانات خطوط.');

          renderSessionsTable();

          // Service Health & Settings
          fillSettingsForm(data.settings);
          const h = data.serviceHealth;
          document.getElementById('healthKv').innerHTML =
            '<div class="kv-box"><span>آخر تنظيف تلقائي (Cron)</span><strong>' + (h.lastCronCleanup ? (esc(fmtDate(h.lastCronCleanup.createdAt)) + ' (' + h.lastCronCleanup.deletedPending + '/' + h.lastCronCleanup.deletedExpired + ')') : 'لم يعمل بعد') + '</strong></div>' +
            '<div class="kv-box"><span>آخر تنظيف يدوي</span><strong>' + (h.lastManualCleanup ? (esc(fmtDate(h.lastManualCleanup.createdAt)) + ' (' + h.lastManualCleanup.deletedPending + '/' + h.lastManualCleanup.deletedExpired + ')') : 'لا يوجد') + '</strong></div>' +
            '<div class="kv-box"><span>متوسط سرعة التصدير (CPU)</span><strong>PDF: ' + h.avgPdfCpuMs + 'ms · Word: ' + h.avgDocxCpuMs + 'ms</strong></div>' +
            '<div class="kv-box"><span>أخطاء التصدير</span><strong style="color:' + (h.exportErrorsAllTime > 0 ? 'var(--err)' : 'var(--accent)') + '">' + k.exportErrorsRange + ' بالفترة · ' + h.exportErrorsAllTime + ' الكلي</strong></div>' +
            '<div class="kv-box"><span>صفوف جدول الطلبات</span><strong>' + h.tableCounts.orders + '</strong></div>' +
            '<div class="kv-box"><span>صفوف الزيارات / الجلسات / الأحداث</span><strong>' + h.tableCounts.pageVisits + ' / ' + h.tableCounts.studioSessions + ' / ' + h.tableCounts.serviceEvents + '</strong></div>';

          const feed = document.getElementById('eventsFeed');
          if (!h.recentEvents.length) {
            feed.innerHTML = '<p class="muted-xs" style="margin:0">لا توجد أحداث خدمة مسجلة بعد.</p>';
          } else {
            feed.innerHTML = h.recentEvents.map((ev) => {
              const details = [];
              if (ev.template) details.push(tplLabel(ev.template));
              if (ev.cpuMs !== null) details.push(ev.cpuMs + 'ms');
              if (ev.meta && (ev.meta.deletedPending !== undefined || ev.meta.deletedExpired !== undefined)) {
                details.push('حذف: ' + (ev.meta.deletedPending || 0) + ' معلق / ' + (ev.meta.deletedExpired || 0) + ' منتهي');
              }
              return '<div class="feed-row">' +
                '<div><strong>' + esc(EVENT_AR[ev.eventType] || ev.eventType) + '</strong>' + (details.length ? (' <span class="muted-xs">— ' + esc(details.join(' · ')) + '</span>') : '') + '</div>' +
                '<span class="muted-xs">' + esc(fmtDate(ev.createdAt)) + '</span>' +
              '</div>';
            }).join('');
          }
        }

        function renderSessionsTable() {
          const tbody = document.getElementById('sessionsBody');
          const all = (dashboardData && dashboardData.recentSessions) || [];
          const rows = all.filter((s) => {
            if (sessionFilter === 'abandoned') return !s.submittedOrder && !s.isEditMode;
            if (sessionFilter === 'submitted') return s.submittedOrder;
            if (sessionFilter === 'friction') return s.hitArabicError || s.hitOverflowWarn;
            return true;
          });
          if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:24px">لا توجد جلسات مطابقة للفلتر.</td></tr>';
            return;
          }
          tbody.innerHTML = rows.map((s) => {
            const badges = [];
            if (s.usedQuickFill) badges.push('<span class="badge b-approved">تعبئة ذكية</span>');
            if (s.startedBlank) badges.push('<span class="badge b-neutral">فارغ</span>');
            if (s.usedTranslit) badges.push('<span class="badge b-neutral">تحويل اسم</span>');
            if (s.usedSuggestions) badges.push('<span class="badge b-neutral">اقتراحات</span>');
            if (s.uploadedPhoto) badges.push('<span class="badge b-neutral">صورة</span>');
            if (s.openedPreview) badges.push('<span class="badge b-neutral">معاينة</span>');
            if (s.hitArabicError) badges.push('<span class="badge b-expired">تحذير عربي</span>');
            if (s.hitOverflowWarn) badges.push('<span class="badge b-pending">تجاوز A4</span>');
            if (s.isEditMode) badges.push('<span class="badge b-neutral">تعديل طلب</span>');

            const outcome = s.submittedOrder
              ? (s.orderToken
                  ? '<button type="button" class="btn-secondary xs-btn" data-open-order="' + esc(s.orderToken) + '">أرسل طلب ✓</button>'
                  : '<span class="badge b-approved">أرسل طلب</span>')
              : '<span class="muted-xs">لم يرسل</span>';

            return '<tr>' +
              '<td>' + esc(fmtDate(s.lastSeenAt)) + '<br><span class="muted-xs">المدة: ' + esc(fmtDuration(s.durationSec)) + ' · تفاعل: ' + s.interactionCount + '</span></td>' +
              '<td>' + esc(DEVICE_AR[s.device] || s.device) + ' · ' + esc(s.uiLang.toUpperCase()) + '<br><span class="muted-xs">' + esc(countryLabel(s.country)) + '</span></td>' +
              '<td><strong>' + esc(trackLabel(s.careerTrack)) + '</strong><br><span class="muted-xs ltr-iso">' + esc(s.templatesTried.join(', ')) + '</span></td>' +
              '<td class="num-tab">خطوة ' + s.maxStep + '/6<br><span class="muted-xs">جاهزية: ' + s.completionScore + '/5</span></td>' +
              '<td><div class="badge-row">' + (badges.length ? badges.join('') : '<span class="muted-xs">تصفح فقط</span>') + '</div></td>' +
              '<td>' + outcome + '</td>' +
            '</tr>';
          }).join('');

          tbody.querySelectorAll('[data-open-order]').forEach((btn) => {
            btn.addEventListener('click', () => openOrderModal(btn.getAttribute('data-open-order')));
          });
        }

        function fillSettingsForm(s) {
          document.getElementById('set_acceptingOrders').checked = Boolean(s.acceptingOrders);
          document.getElementById('set_autoApproveOrders').checked = Boolean(s.autoApproveOrders);
          document.getElementById('set_accessWindowHours').value = String(s.accessWindowHours || 72);
          document.getElementById('set_defaultPdfDownloads').value = String(s.defaultPdfDownloads || 3);
          document.getElementById('set_defaultDocxDownloads').value = String(s.defaultDocxDownloads || 3);
          document.getElementById('set_whatsappNumber').value = s.whatsappNumber || '';
          document.getElementById('set_pausedMessageAr').value = s.pausedMessageAr || '';
          document.getElementById('set_pausedMessageEn').value = s.pausedMessageEn || '';
          document.getElementById('set_announcementEnabled').checked = Boolean(s.announcementEnabled);
          document.getElementById('set_announcementAr').value = s.announcementAr || '';
          document.getElementById('set_announcementEn').value = s.announcementEn || '';
        }

        // Orders loading, filtering & actions
        async function loadDashboard() {
          const res = await fetch('/api/admin/dashboard?days=' + currentRange);
          if (res.status === 401) { location.reload(); return; }
          if (!res.ok) {
            showToast('تعذر تحميل الإحصائيات.', 'err');
            return;
          }
          const data = await res.json();
          renderDashboard(data);
        }

        async function loadOrders() {
          const tbody = document.getElementById('ordersBody');
          const res = await fetch('/api/admin/orders');
          if (res.status === 401) { location.reload(); return; }
          if (!res.ok) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--err);padding:24px">تعذر تحميل الطلبات.</td></tr>';
            return;
          }
          const data = await res.json();
          allOrders = data.orders || [];
          const counts = data.counts || { total: allOrders.length, pending: 0, approved: 0, expired: 0 };
          document.getElementById('ordersCountLine').textContent =
            'الإجمالي: ' + counts.total + ' · بانتظار التفعيل: ' + counts.pending + ' · مفعّل: ' + counts.approved + ' · منتهي: ' + counts.expired;
          if (dashboardData) renderHeaderStatus(dashboardData.settings, counts.pending);
          renderOrdersTable();
        }

        function getFilteredOrders() {
          const q = (document.getElementById('orderSearch').value || '').trim().toLowerCase();
          const tplF = document.getElementById('orderTplFilter').value;
          const sortBy = document.getElementById('orderSort').value;
          const list = allOrders.filter((o) => {
            if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
            if (tplF !== 'all' && o.template !== tplF) return false;
            if (q) {
              const hay = [o.fullName, o.email, o.phone, o.title, o.token, o.adminNote].join(' ').toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          });
          list.sort((a, b) => {
            if (sortBy === 'oldest') return a.created_at - b.created_at;
            if (sortBy === 'expiring') {
              const ax = a.expires_at || Number.MAX_SAFE_INTEGER;
              const bx = b.expires_at || Number.MAX_SAFE_INTEGER;
              return ax - bx;
            }
            if (sortBy === 'low_quota') {
              return (a.pdf_downloads_left + a.docx_downloads_left) - (b.pdf_downloads_left + b.docx_downloads_left);
            }
            return b.created_at - a.created_at;
          });
          return list;
        }

        function renderOrdersTable() {
          const tbody = document.getElementById('ordersBody');
          const rows = getFilteredOrders();
          if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:28px">لا توجد طلبات مطابقة حاليًا.</td></tr>';
            return;
          }
          tbody.innerHTML = rows.map((o) => {
            const link = location.origin + '/order/' + o.token;
            const winH = (dashboardData && dashboardData.settings && dashboardData.settings.accessWindowHours) || 72;
            const waText = encodeURIComponent('أهلًا ' + (o.fullName || '') + '، تم تفعيل طلب سيرتي الخاص بك.\\nيمكنك التعديل وتحميل PDF وWord لمدة ' + winH + ' ساعة من هنا:\\n' + link);
            const cleanPhone = normalizeWaPhone(o.phone);
            const waHref = cleanPhone ? ('https://wa.me/' + cleanPhone + '?text=' + waText) : '';
            const accentHex = (META.accents[o.accent] && META.accents[o.accent].hex) || '#111111';
            const rem = o.status === 'approved' && o.expires_at ? fmtRemaining(o.expires_at) : '';
            return '<tr>' +
              '<td><strong>' + esc(o.fullName || 'بدون اسم') + '</strong>' +
                (o.title ? '<br><span class="muted-xs ltr-iso">' + esc(o.title) + '</span>' : '') +
                '<br><span class="muted-xs ltr-iso">' + esc(o.email || o.phone) + '</span>' +
                (o.hasPhoto ? ' <span class="badge b-neutral" style="font-size:10.5px">صورة</span>' : '') +
                (o.adminNote ? '<br><span class="note-snippet" title="' + esc(o.adminNote) + '">ملاحظة: ' + esc(o.adminNote) + '</span>' : '') +
              '</td>' +
              '<td><span class="swatch-dot" style="background:' + esc(accentHex) + '"></span><span class="ltr-iso">' + esc(tplLabel(o.template)) + '</span>' +
                '<br><span class="muted-xs">خبرة ' + o.expCount + ' · تعليم ' + o.eduCount + ' · مهارات ' + o.skillCount + '</span></td>' +
              '<td><span class="badge b-' + esc(o.status) + '">' + esc(STATUS_AR[o.status] || o.status) + '</span>' +
                (rem ? '<br><span class="muted-xs">' + esc(rem) + '</span>' : '') + '</td>' +
              '<td class="ltr-iso num-tab">PDF: ' + o.pdf_downloads_left + '<br>DOCX: ' + o.docx_downloads_left + '</td>' +
              '<td class="muted-xs">' + esc(fmtDate(o.created_at)) + (o.expires_at ? '<br>ينتهي: ' + esc(fmtDate(o.expires_at)) : '') + '</td>' +
              '<td><div class="actions">' +
                (o.status === 'pending' ? '<button type="button" class="btn-primary xs-btn" data-approve="' + esc(o.token) + '">تفعيل</button>' : '') +
                '<button type="button" class="btn-secondary xs-btn" data-inspect="' + esc(o.token) + '">تحكم وتفاصيل</button>' +
                (waHref ? '<a class="btn-wa xs-btn" href="' + waHref + '" target="_blank" rel="noopener">واتساب</a>' : '') +
                '<a class="btn-secondary xs-btn" href="/order/' + esc(o.token) + '" target="_blank" rel="noopener">فتح</a>' +
                '<button type="button" class="btn-secondary xs-btn" data-copy="' + esc(link) + '">نسخ</button>' +
                '<button type="button" class="btn-danger" style="min-height:30px;padding:0 8px;font-size:11.5px" data-delete="' + esc(o.token) + '">حذف</button>' +
              '</div></td>' +
            '</tr>';
          }).join('');

          tbody.querySelectorAll('[data-approve]').forEach((btn) => {
            btn.addEventListener('click', async () => {
              btn.disabled = true;
              const res = await fetch('/api/admin/orders/' + btn.getAttribute('data-approve') + '/approve', { method: 'POST' });
              if (res.ok) {
                showToast('تم تفعيل الطلب بنجاح.', 'ok');
                await Promise.all([loadOrders(), loadDashboard()]);
              } else {
                btn.disabled = false;
                showToast('تعذر تفعيل الطلب.', 'err');
              }
            });
          });
          tbody.querySelectorAll('[data-inspect]').forEach((btn) => {
            btn.addEventListener('click', () => openOrderModal(btn.getAttribute('data-inspect')));
          });
          tbody.querySelectorAll('[data-delete]').forEach((btn) => {
            btn.addEventListener('click', async () => {
              const ok = await askConfirm('حذف الطلب', 'هل تريد حذف هذا الطلب وبياناته نهائيًا؟ لا يمكن التراجع.', 'حذف نهائي');
              if (!ok) return;
              const res = await fetch('/api/admin/orders/' + btn.getAttribute('data-delete'), { method: 'DELETE' });
              if (res.ok) {
                showToast('تم حذف الطلب.', 'ok');
                await Promise.all([loadOrders(), loadDashboard()]);
              } else {
                showToast('تعذر حذف الطلب.', 'err');
              }
            });
          });
          tbody.querySelectorAll('[data-copy]').forEach((btn) => {
            btn.addEventListener('click', async () => {
              try {
                await navigator.clipboard.writeText(btn.getAttribute('data-copy'));
                btn.textContent = 'تم';
                setTimeout(() => { btn.textContent = 'نسخ'; }, 1400);
              } catch {
                showToast('تعذر النسخ التلقائي.', 'err');
              }
            });
          });
        }

        // Order Control & CV Inspector Modal
        async function openOrderModal(token) {
          activeOrderToken = token;
          activeOrderData = null;
          const dlg = document.getElementById('orderModal');
          const body = document.getElementById('orderModalBody');
          const saveBtn = document.getElementById('modalSaveBtn');
          const delBtn = document.getElementById('modalDeleteBtn');
          saveBtn.style.display = 'none';
          delBtn.style.display = 'none';
          body.innerHTML = '<p class="muted-xs" style="margin:0">جاري تحميل بيانات الطلب...</p>';
          if (!dlg.open) dlg.showModal();

          const res = await fetch('/api/admin/orders/' + token);
          if (!res.ok) {
            body.innerHTML = '<div class="notice-box notice-err">الطلب غير موجود أو تم حذفه.</div>';
            return;
          }
          const o = await res.json();
          activeOrderData = o;
          const cv = o.cv || {};
          const link = location.origin + '/order/' + o.token;
          const cleanPhone = normalizeWaPhone(cv.phone || '');
          const winH = (dashboardData && dashboardData.settings && dashboardData.settings.accessWindowHours) || 72;
          const defPdf = (dashboardData && dashboardData.settings && dashboardData.settings.defaultPdfDownloads) || 3;
          const defDocx = (dashboardData && dashboardData.settings && dashboardData.settings.defaultDocxDownloads) || 3;
          const waApprove = cleanPhone
            ? ('https://wa.me/' + cleanPhone + '?text=' + encodeURIComponent('أهلًا ' + (cv.fullName || '') + '، تم تفعيل طلب سيرتي الخاص بك.\\nيمكنك التعديل وتحميل PDF وWord لمدة ' + winH + ' ساعة من هنا:\\n' + link))
            : '';
          const waFollow = cleanPhone
            ? ('https://wa.me/' + cleanPhone + '?text=' + encodeURIComponent('أهلًا ' + (cv.fullName || '') + '، هل كل شيء واضح في سيرتك على سيرتي أو تحتاج أي مساعدة؟\\n' + link))
            : '';

          body.innerHTML =
            '<div id="modalInlineMsg" class="notice-box" style="display:none"></div>' +
            '<div class="cv-preview-grid">' +
              (o.photoDataUrl ? '<img class="cv-photo-sm" src="' + esc(o.photoDataUrl) + '" alt="صورة المستخدم" />' : '') +
              '<div dir="ltr" style="flex:1;min-width:200px;display:grid;gap:3px;text-align:left">' +
                '<h2 style="margin:0;font-size:19px">' + esc(cv.fullName || 'بدون اسم') + '</h2>' +
                (cv.title ? '<p style="margin:0;font-weight:600;color:var(--accent)">' + esc(cv.title) + '</p>' : '') +
                '<p class="muted-xs" style="margin:0">' + esc([cv.location, cv.phone, cv.email].filter(Boolean).join(' | ')) + '</p>' +
                (cv.links ? '<p class="muted-xs" style="margin:0">' + esc(cv.links) + '</p>' : '') +
              '</div>' +
            '</div>' +
            '<div class="cv-counts">' +
              '<span class="badge b-' + esc(o.status) + '">' + esc(STATUS_AR[o.status] || o.status) + '</span>' +
              '<span class="badge b-neutral ltr-iso">' + esc(tplLabel(o.template)) + '</span>' +
              '<span class="badge b-neutral">خبرة: ' + ((cv.experience || []).length) + '</span>' +
              '<span class="badge b-neutral">مشاريع: ' + ((cv.projects || []).length) + '</span>' +
              '<span class="badge b-neutral">تعليم: ' + ((cv.education || []).length) + '</span>' +
              '<span class="badge b-neutral">مهارات: ' + ((cv.skills || []).length) + '</span>' +
              '<span class="badge b-neutral">شهادات: ' + ((cv.certifications || []).length) + '</span>' +
            '</div>' +
            (cv.summary ? '<div class="summary-box">' + esc(cv.summary) + '</div>' : '') +
            '<div class="actions">' +
              '<a class="btn-secondary sm-btn" href="/order/' + esc(o.token) + '" target="_blank" rel="noopener">صفحة المتابعة</a>' +
              '<a class="btn-secondary sm-btn" href="/studio?order=' + esc(o.token) + '" target="_blank" rel="noopener">تعديل في الاستوديو</a>' +
              '<a class="btn-primary sm-btn" style="min-height:34px" href="/api/admin/orders/' + esc(o.token) + '/export/pdf">تحميل PDF للأدمن</a>' +
              '<a class="btn-secondary sm-btn" href="/api/admin/orders/' + esc(o.token) + '/export/docx">تحميل Word للأدمن</a>' +
              (waApprove ? '<a class="btn-wa sm-btn" style="min-height:34px" href="' + waApprove + '" target="_blank" rel="noopener">واتساب تفعيل</a>' : '') +
              (waFollow ? '<a class="btn-secondary sm-btn" href="' + waFollow + '" target="_blank" rel="noopener">واتساب متابعة</a>' : '') +
            '</div>' +
            '<p class="muted-xs" style="margin:-8px 0 0">تحميلات الأدمن لا تنقص من رصيد المستخدم.</p>' +
            '<div style="border-top:1px solid var(--line-soft);padding-top:14px;display:grid;gap:12px">' +
              '<div class="settings-grid">' +
                '<label class="field-lbl">حالة الطلب' +
                  '<select class="field-select" id="m_status">' +
                    '<option value="pending"' + (o.status === 'pending' ? ' selected' : '') + '>بانتظار التفعيل</option>' +
                    '<option value="approved"' + (o.status === 'approved' ? ' selected' : '') + '>مفعّل</option>' +
                    '<option value="expired"' + (o.status === 'expired' ? ' selected' : '') + '>منتهي</option>' +
                  '</select>' +
                '</label>' +
                '<div class="field-lbl">تمديد الصلاحية بسرعة' +
                  '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
                    '<button type="button" class="btn-secondary sm-btn" data-extend="24">+24 ساعة</button>' +
                    '<button type="button" class="btn-secondary sm-btn" data-extend="72">+72 ساعة</button>' +
                  '</div>' +
                  '<small>ينتهي حاليًا: ' + esc(fmtDate(o.expiresAt)) + '</small>' +
                '</div>' +
                '<label class="field-lbl">تحميلات PDF المتبقية' +
                  '<input class="field-input num-tab" id="m_pdf" type="number" min="0" max="50" value="' + o.pdfDownloadsLeft + '" />' +
                '</label>' +
                '<label class="field-lbl">تحميلات Word المتبقية' +
                  '<input class="field-input num-tab" id="m_docx" type="number" min="0" max="50" value="' + o.docxDownloadsLeft + '" />' +
                '</label>' +
              '</div>' +
              '<div><button type="button" class="btn-secondary xs-btn" id="m_resetQuota">إعادة الرصيد للافتراضي (' + defPdf + ' PDF / ' + defDocx + ' Word)</button></div>' +
              '<label class="field-lbl">ملاحظة داخلية للأدمن (لا يراها العميل)' +
                '<textarea class="field-textarea" id="m_note" maxlength="500" placeholder="مثال: طلب تعديل عنوان، تم التواصل على واتساب...">' + esc(o.adminNote || '') + '</textarea>' +
              '</label>' +
            '</div>';

          saveBtn.style.display = 'inline-flex';
          delBtn.style.display = 'inline-flex';

          document.getElementById('m_resetQuota').addEventListener('click', () => {
            document.getElementById('m_pdf').value = String(defPdf);
            document.getElementById('m_docx').value = String(defDocx);
          });
          body.querySelectorAll('[data-extend]').forEach((btn) => {
            btn.addEventListener('click', async () => {
              const hours = Number(btn.getAttribute('data-extend'));
              const r = await fetch('/api/admin/orders/' + o.token, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ extendHours: hours }),
              });
              if (r.ok) {
                await Promise.all([loadOrders(), loadDashboard()]);
                await openOrderModal(o.token);
              }
            });
          });
        }

        document.getElementById('modalSaveBtn').addEventListener('click', async () => {
          if (!activeOrderToken) return;
          const btn = document.getElementById('modalSaveBtn');
          const msg = document.getElementById('modalInlineMsg');
          btn.disabled = true;
          const payload = {
            status: document.getElementById('m_status').value,
            pdfDownloadsLeft: Number(document.getElementById('m_pdf').value),
            docxDownloadsLeft: Number(document.getElementById('m_docx').value),
            adminNote: document.getElementById('m_note').value,
          };
          const res = await fetch('/api/admin/orders/' + activeOrderToken, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          btn.disabled = false;
          if (!res.ok) {
            msg.className = 'notice-box notice-err';
            msg.textContent = 'تعذر حفظ التعديلات.';
            msg.style.display = 'block';
            return;
          }
          msg.className = 'notice-box notice-ok';
          msg.textContent = 'تم حفظ تعديلات الطلب بنجاح.';
          msg.style.display = 'block';
          await Promise.all([loadOrders(), loadDashboard()]);
        });

        document.getElementById('modalDeleteBtn').addEventListener('click', async () => {
          if (!activeOrderToken) return;
          const dlg = document.getElementById('orderModal');
          dlg.close();
          const ok = await askConfirm('حذف الطلب نهائيًا', 'سيُحذف الطلب وبياناته وملاحظاته نهائيًا.', 'حذف');
          if (!ok) return;
          const res = await fetch('/api/admin/orders/' + activeOrderToken, { method: 'DELETE' });
          if (res.ok) {
            showToast('تم حذف الطلب نهائيًا.', 'ok');
            await Promise.all([loadOrders(), loadDashboard()]);
          } else {
            showToast('تعذر حذف الطلب.', 'err');
          }
        });

        // Filters & buttons wiring
        document.querySelectorAll('#rangePills .pill-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            currentRange = Number(btn.getAttribute('data-days') || '7');
            document.querySelectorAll('#rangePills .pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
            loadDashboard();
          });
        });
        document.getElementById('refreshAllBtn').addEventListener('click', () => Promise.all([loadDashboard(), loadOrders()]));
        document.getElementById('refreshOrdersBtn').addEventListener('click', loadOrders);

        document.querySelectorAll('#orderStatusFilters .pill-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            orderStatusFilter = btn.getAttribute('data-status') || 'all';
            document.querySelectorAll('#orderStatusFilters .pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
            renderOrdersTable();
          });
        });
        document.getElementById('orderSearch').addEventListener('input', renderOrdersTable);
        document.getElementById('orderTplFilter').addEventListener('change', renderOrdersTable);
        document.getElementById('orderSort').addEventListener('change', renderOrdersTable);

        document.querySelectorAll('#sessionFilters .pill-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            sessionFilter = btn.getAttribute('data-sfilter') || 'all';
            document.querySelectorAll('#sessionFilters .pill-btn').forEach((b) => b.classList.toggle('active', b === btn));
            renderSessionsTable();
          });
        });

        // Settings form save
        document.getElementById('settingsForm').addEventListener('submit', async (e) => {
          e.preventDefault();
          const btn = document.getElementById('saveSettingsBtn');
          const st = document.getElementById('settingsStatus');
          st.style.display = 'none';
          btn.disabled = true;
          const payload = {
            acceptingOrders: document.getElementById('set_acceptingOrders').checked,
            autoApproveOrders: document.getElementById('set_autoApproveOrders').checked,
            accessWindowHours: Number(document.getElementById('set_accessWindowHours').value),
            defaultPdfDownloads: Number(document.getElementById('set_defaultPdfDownloads').value),
            defaultDocxDownloads: Number(document.getElementById('set_defaultDocxDownloads').value),
            whatsappNumber: document.getElementById('set_whatsappNumber').value,
            pausedMessageAr: document.getElementById('set_pausedMessageAr').value,
            pausedMessageEn: document.getElementById('set_pausedMessageEn').value,
            announcementEnabled: document.getElementById('set_announcementEnabled').checked,
            announcementAr: document.getElementById('set_announcementAr').value,
            announcementEn: document.getElementById('set_announcementEn').value,
          };
          const res = await fetch('/api/admin/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          btn.disabled = false;
          if (!res.ok) {
            st.className = 'notice-box notice-err';
            st.textContent = 'تعذر حفظ الإعدادات.';
            st.style.display = 'block';
            return;
          }
          const data = await res.json();
          st.className = 'notice-box notice-ok';
          st.textContent = 'تم حفظ إعدادات الخدمة وتطبيقها فورًا.';
          st.style.display = 'block';
          showToast('تم حفظ الإعدادات بنجاح.', 'ok');
          if (dashboardData) {
            dashboardData.settings = data.settings;
            renderHeaderStatus(data.settings, dashboardData.kpis.livePendingOrders);
          }
        });

        async function runCleanupAction(pruneDays) {
          const title = pruneDays ? 'حذف الإحصائيات القديمة' : 'تنظيف الطلبات المنتهية';
          const msg = pruneDays
            ? ('هل تريد حذف الطلبات المنتهية وأي زيارات/جلسات أقدم من ' + pruneDays + ' يوم؟')
            : 'سيتم حذف الطلبات المنتهية والمعلّقة المتجاوزة لمدة الصلاحية فقط.';
          const ok = await askConfirm(title, msg, 'تشغيل التنظيف');
          if (!ok) return;
          const res = await fetch('/api/admin/cleanup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(pruneDays ? { pruneAnalyticsDays: pruneDays } : {}),
          });
          if (!res.ok) {
            showToast('تعذر تشغيل التنظيف.', 'err');
            return;
          }
          const data = await res.json();
          let summary = 'تم حذف ' + (data.deletedPending || 0) + ' معلق و' + (data.deletedExpired || 0) + ' منتهي';
          if (data.analyticsPruned) {
            summary += ' · إحصائيات: ' + (data.analyticsPruned.deletedVisits || 0) + ' زيارة و' + (data.analyticsPruned.deletedSessions || 0) + ' جلسة';
          }
          showToast(summary + '.', 'ok');
          await Promise.all([loadDashboard(), loadOrders()]);
        }

        document.getElementById('quickCleanupBtn').addEventListener('click', () => runCleanupAction(null));
        document.getElementById('runCleanupBtn').addEventListener('click', () => runCleanupAction(null));
        document.getElementById('pruneAnalyticsBtn').addEventListener('click', () => runCleanupAction(30));

        document.getElementById('logoutBtn').addEventListener('click', async () => {
          await fetch('/api/admin/logout', { method: 'POST' });
          location.reload();
        });

        // Initial load
        Promise.all([loadDashboard(), loadOrders()]);
      </script>
    `
    }
  </main>
</body>
</html>`;
}
