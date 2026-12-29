import {
  ACCENT_IDS,
  ACCENT_PALETTES,
  DEFAULT_CV,
  escapeHtml,
  FONT_STYLE_IDS,
  FONT_STYLE_LABELS,
  MAX_PHOTO_BYTES,
  TEMPLATE_DEFAULT_ACCENT,
  TEMPLATE_IDS,
  TEMPLATE_LABELS,
  type TemplateId,
} from '../shared/schema';
import {
  ARABIC_NAME_MAP,
  CAREER_TRACKS,
  CITY_SUGGESTIONS,
  DEGREE_SUGGESTIONS,
  EDU_DATE_SUGGESTIONS,
  EXP_DATE_SUGGESTIONS,
  GRADE_SUGGESTIONS,
  LANGUAGE_ADDONS,
  LANGUAGE_PRESETS,
  SKILL_AR_MAP,
  UNIVERSITY_SUGGESTIONS,
} from '../shared/suggestions';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '../lib/analytics';
import { BASE_TOKENS_CSS, FONTS_LINK } from './styles';

function safeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

export function renderStudioPage(
  initialTpl: TemplateId,
  orderToken: string | null,
  origin: string,
  settings: SiteSettings = DEFAULT_SITE_SETTINGS,
): string {
  const defaultCvJson = safeJson(DEFAULT_CV);
  const labelsJson = safeJson(TEMPLATE_LABELS);
  const serviceCfgJson = safeJson({
    acceptingOrders: settings.acceptingOrders,
    autoApproveOrders: settings.autoApproveOrders,
    pausedMessageAr: settings.pausedMessageAr,
    pausedMessageEn: settings.pausedMessageEn,
    accessWindowHours: settings.accessWindowHours,
    defaultPdfDownloads: settings.defaultPdfDownloads,
    defaultDocxDownloads: settings.defaultDocxDownloads,
  });
  const hasAnnouncement =
    settings.announcementEnabled && Boolean(settings.announcementAr.trim() || settings.announcementEn.trim());
  const annAr = settings.announcementAr.trim() || settings.announcementEn.trim();
  const annEn = settings.announcementEn.trim() || settings.announcementAr.trim();

  const pdfQ = settings.defaultPdfDownloads;
  const docxQ = settings.defaultDocxDownloads;
  const winHours = settings.accessWindowHours;
  const winAr = winHours % 24 === 0 ? `${winHours / 24} أيام` : `${winHours} ساعة`;
  const winEn = winHours % 24 === 0 ? `${winHours / 24} days` : `${winHours} hours`;
  const orderSubAr = settings.autoApproveOrders
    ? `يتفعّل طلبك تلقائيًا فور الإرسال وتحمّل فورًا (${pdfQ} PDF + ${docxQ} Word لمدة ${winAr}).`
    : `يتم إنشاء رابط متابعة خاص + رسالة واتساب جاهزة لتفعيل التحميل مجانًا (${pdfQ} PDF + ${docxQ} Word لمدة ${winAr}).`;
  const orderSubEn = settings.autoApproveOrders
    ? `Your order activates automatically on submit (${pdfQ} PDF + ${docxQ} Word for ${winEn}).`
    : `Generates a private tracking link + WhatsApp message for free manual activation (${pdfQ} PDF + ${docxQ} Word for ${winEn}).`;
  const submitAr = settings.autoApproveOrders
    ? 'إرسال الطلب والتفعيل الفوري مجانًا'
    : 'إرسال الطلب وتفعيله مجانًا عبر واتساب';
  const submitEn = settings.autoApproveOrders
    ? 'Submit & activate instantly for free'
    : 'Submit & activate for free on WhatsApp';

  const themeCfgJson = safeJson({
    templateIds: TEMPLATE_IDS,
    accentIds: ACCENT_IDS,
    palettes: ACCENT_PALETTES,
    fontIds: FONT_STYLE_IDS,
    fontLabels: FONT_STYLE_LABELS,
    defaultAccent: TEMPLATE_DEFAULT_ACCENT,
  });
  const safeOrderToken = orderToken ? safeJson(orderToken) : 'null';
  const suggestionsPayload = safeJson({
    tracks: CAREER_TRACKS,
    cities: CITY_SUGGESTIONS,
    degrees: DEGREE_SUGGESTIONS,
    universities: UNIVERSITY_SUGGESTIONS,
    grades: GRADE_SUGGESTIONS,
    eduDates: EDU_DATE_SUGGESTIONS,
    expDates: EXP_DATE_SUGGESTIONS,
    languagePresets: LANGUAGE_PRESETS,
    languageAddons: LANGUAGE_ADDONS,
    arabicNameMap: ARABIC_NAME_MAP,
    skillArMap: SKILL_AR_MAP,
  });

  const seoMeta = orderToken
    ? `<meta name="robots" content="noindex, nofollow" />`
    : `<link rel="canonical" href="${origin}/studio" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="استوديو سيرتي (Seerty) — تصميم CV متوافق مع ATS في دقائق" />
  <meta property="og:description" content="مجاني حاليًا — خطوات سهلة مع اقتراحات إنجليزية جاهزة بترجمة عربية لكل خانة ومعاينة A4 حية." />
  <meta property="og:url" content="${origin}/studio" />
  <meta property="og:image" content="${origin}/og-image.svg" />
  <meta name="twitter:card" content="summary_large_image" />`;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>استوديو سيرتي (Seerty) — تصميم CV متوافق مع ATS</title>
  <meta name="description" content="أنشئ سيرتك الذاتية الإنجليزية من صفحة واحدة A4 في دقائق مع اقتراحات إنجليزية جاهزة بترجمة عربية ومعاينة حية." />
  ${seoMeta}
  ${FONTS_LINK}
  <style>
    ${BASE_TOKENS_CSS}
    body { font-size: 14.5px; line-height: 1.6; }
    .site-banner {
      background: var(--accent-soft);
      border-bottom: 1px solid #B7D4C8;
      color: var(--accent);
      font-size: 13px;
      font-weight: 600;
      padding: 8px 16px;
      text-align: center;
      line-height: 1.45;
    }

    .studio-bar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(246, 242, 234, 0.96);
      border-bottom: 1px solid var(--line);
      backdrop-filter: blur(8px);
    }
    .bar-inner {
      max-width: 1440px;
      margin-inline: auto;
      padding: 8px 20px;
      min-height: 62px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .bar-start { display: flex; align-items: center; gap: 12px; }
    .back-link {
      text-decoration: none;
      font-size: 13px;
      font-weight: 500;
      color: var(--muted);
      border: 1px solid var(--line);
      padding: 6px 12px;
      border-radius: var(--radius);
      min-height: 36px;
      display: inline-flex;
      align-items: center;
    }
    .back-link:hover { color: var(--ink); border-color: var(--ink); }
    .brand-sm { font-family: 'Amiri', Georgia, serif; font-size: 24px; font-weight: 700; line-height: 1; }
    .tpl-switcher {
      display: inline-flex;
      flex-wrap: wrap;
      justify-content: center;
      border: 1px solid var(--line);
      background: var(--surface);
      border-radius: var(--radius);
      padding: 3px;
      gap: 2px;
    }
    .tpl-btn {
      min-height: 34px;
      padding: 0 11px;
      border: none;
      background: transparent;
      border-radius: 3px;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--muted);
      cursor: pointer;
      white-space: nowrap;
    }
    .tpl-btn:hover { color: var(--ink); background: var(--bg); }
    .tpl-btn.active { background: var(--accent); color: #FFFFFF; font-weight: 600; }

    /* Controlled Theme Customization Strip */
    .theme-bar {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 8px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px 14px;
      flex-wrap: wrap;
      font-size: 12px;
    }
    .theme-group {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
    }
    .theme-lbl {
      font-weight: 700;
      color: var(--muted);
      font-size: 11.5px;
      white-space: nowrap;
    }
    .swatch-row { display: inline-flex; align-items: center; gap: 6px; }
    .swatch-btn {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 2px solid #FFFFFF;
      box-shadow: 0 0 0 1px rgba(30, 29, 26, 0.22);
      cursor: pointer;
      padding: 0;
      transition: transform 0.12s ease, box-shadow 0.12s ease;
    }
    .swatch-btn:hover { transform: scale(1.1); }
    .swatch-btn.active {
      box-shadow: 0 0 0 2px var(--ink);
      transform: scale(1.06);
    }
    .font-row { display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap; }
    .font-pill {
      min-height: 28px;
      padding: 0 9px;
      border: 1px solid var(--line);
      background: var(--bg);
      color: var(--ink);
      border-radius: 3px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .font-pill:hover { border-color: var(--accent); }
    .font-pill.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #FFFFFF;
    }
    .theme-reset-btn {
      background: none;
      border: none;
      padding: 2px 4px;
      font-size: 11.5px;
      font-weight: 600;
      color: var(--muted);
      text-decoration: underline;
      text-underline-offset: 3px;
      cursor: pointer;
    }
    .theme-reset-btn:hover { color: var(--ink); }

    .mobile-tabs {
      display: none;
      padding: 10px 16px 0;
      max-width: 1440px;
      margin-inline: auto;
    }
    .mobile-tab-bar {
      display: grid;
      grid-template-columns: 1fr 1fr;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      padding: 3px;
      gap: 3px;
    }
    .mob-tab {
      min-height: 40px;
      border: none;
      background: transparent;
      border-radius: 3px;
      font-weight: 600;
      font-size: 13.5px;
      cursor: pointer;
      color: var(--muted);
    }
    .mob-tab.active { background: var(--accent); color: #FFFFFF; }

    .workspace {
      max-width: 1440px;
      margin-inline: auto;
      padding: 18px 20px 60px;
      display: grid;
      grid-template-columns: minmax(360px, 510px) minmax(0, 1fr);
      gap: 24px;
      align-items: start;
    }

    /* Editor column */
    .editor { display: grid; gap: 12px; min-width: 0; }

    .draft-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      font-size: 12px;
      color: var(--muted);
      padding: 0 2px;
      flex-wrap: wrap;
    }
    .link-btn {
      background: none;
      border: none;
      padding: 0;
      color: var(--muted);
      text-decoration: underline;
      text-underline-offset: 3px;
      cursor: pointer;
      font-size: 12px;
    }
    .link-btn:hover { color: var(--ink); }

    /* Stepper / Progress card */
    .stepper-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 12px 14px;
      display: grid;
      gap: 10px;
    }
    .stepper-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .progress-label {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--ink);
    }
    .progress-track {
      height: 5px;
      background: var(--surface-alt);
      border-radius: 999px;
      overflow: hidden;
    }
    .progress-fill {
      height: 100%;
      background: var(--accent);
      border-radius: 999px;
      width: 0%;
      transition: width 0.25s ease;
    }
    .mode-toggle {
      min-height: 28px;
      padding: 0 10px;
      border: 1px solid var(--line);
      background: var(--bg);
      border-radius: var(--radius);
      font-size: 11.5px;
      font-weight: 600;
      color: var(--muted);
      cursor: pointer;
    }
    .mode-toggle:hover { border-color: var(--accent); color: var(--accent); }
    .step-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .step-pill {
      min-height: 32px;
      padding: 0 10px;
      border: 1px solid var(--line);
      background: var(--bg);
      border-radius: var(--radius);
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
    }
    .step-pill:hover { border-color: var(--ink); color: var(--ink); }
    .step-pill.done { border-color: #B7D4C8; background: var(--accent-soft); color: var(--accent); }
    .step-pill.active { background: var(--accent); border-color: var(--accent); color: #FFFFFF; }
    .step-pill .pill-check { font-size: 11px; line-height: 1; }

    /* Step cards */
    .ed-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 16px;
      display: grid;
      gap: 12px;
      min-width: 0;
    }
    .workspace[data-mode="step"] .ed-card[data-step]:not(.is-current) {
      display: none;
    }
    .ed-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      border-bottom: 1px solid var(--line-soft);
      padding-bottom: 9px;
      flex-wrap: wrap;
    }
    .ed-head h2 { margin: 0; font-size: 16px; font-weight: 700; line-height: 1.35; }
    .step-sub { margin: 2px 0 0; font-size: 12.5px; color: var(--muted); line-height: 1.5; }
    .step-badge {
      font-size: 11px;
      font-weight: 700;
      color: var(--accent);
      background: var(--accent-soft);
      border: 1px solid #B7D4C8;
      padding: 2px 8px;
      border-radius: 999px;
      white-space: nowrap;
    }

    .step-nav {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding-top: 10px;
      margin-top: 4px;
      border-top: 1px solid var(--line-soft);
      flex-wrap: wrap;
    }
    .step-nav .btn-primary, .step-nav .btn-secondary {
      min-height: 40px;
      padding: 0 18px;
      font-size: 13.5px;
    }
    .workspace[data-mode="all"] .step-nav { display: none; }

    /* Track grid (Step 1) */
    .track-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
    .track-grid > .track-card:last-child:nth-child(odd) {
      grid-column: 1 / -1;
    }
    .track-card {
      text-align: start;
      padding: 11px 12px;
      border: 1px solid var(--line);
      background: #FFFEFC;
      border-radius: var(--radius);
      cursor: pointer;
      display: grid;
      gap: 3px;
      transition: border-color 0.15s ease, background 0.15s ease, transform 0.12s ease;
    }
    .track-card:hover { border-color: var(--accent); background: var(--bg); transform: translateY(-1px); }
    .track-card.active {
      border-color: var(--accent);
      background: var(--accent-soft);
      box-shadow: inset 0 0 0 1px var(--accent);
    }
    .track-card strong { font-size: 13.5px; color: var(--ink); line-height: 1.3; }
    .track-card.active strong { color: var(--accent); }
    .track-card span { font-size: 11.5px; color: var(--muted); line-height: 1.4; }
    .quickstart-actions { display: grid; gap: 8px; margin-top: 4px; }
    .quickstart-actions .btn-primary { min-height: 46px; font-size: 14px; padding-inline: 16px; }
    .quickstart-actions .btn-secondary { min-height: 40px; font-size: 13px; }
    .quickstart-note {
      font-size: 11.5px;
      color: var(--muted);
      background: var(--bg);
      border: 1px solid var(--line-soft);
      border-radius: var(--radius);
      padding: 8px 10px;
      line-height: 1.5;
    }

    /* Fields & helpers */
    .field { display: grid; gap: 5px; min-width: 0; }
    .field label {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--ink);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .req-mark { font-size: 11px; color: var(--accent); font-weight: 600; }
    .ats-tip {
      font-size: 11.5px;
      color: var(--muted);
      line-height: 1.45;
      margin: 0;
    }
    .field input, .field textarea, .field select, .track-mini-select {
      width: 100%;
      padding: 8px 10px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: #FFFEFC;
      font-size: 13.5px;
      line-height: 1.45;
      direction: ltr;
      text-align: left;
    }
    .track-mini-select {
      width: auto;
      min-width: 150px;
      max-width: 100%;
      padding: 5px 8px;
      font-size: 12px;
      direction: inherit;
      text-align: start;
      background: var(--bg);
    }
    .field textarea { min-height: 82px; resize: vertical; }
    .field input.has-ar, .field textarea.has-ar {
      border-color: var(--err);
      background: #FFF7F7;
    }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

    /* Transliteration helper */
    .translit-bar {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      background: var(--accent-soft);
      border: 1px solid #B7D4C8;
      border-radius: var(--radius);
      padding: 8px 10px;
      font-size: 12.5px;
      color: var(--accent);
    }
    .translit-bar.show { display: flex; }
    .translit-bar strong { direction: ltr; unicode-bidi: isolate; font-family: 'Inter', sans-serif; color: var(--ink); }
    .chip-apply-btn {
      min-height: 30px;
      padding: 0 11px;
      background: var(--accent);
      color: #FFFFFF;
      border: none;
      border-radius: var(--radius);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .chip-apply-btn:hover { background: var(--accent-hover); }

    /* Chips & suggestions */
    .sug-block {
      display: grid;
      gap: 6px;
      background: var(--bg);
      border: 1px solid var(--line-soft);
      border-radius: var(--radius);
      padding: 10px;
    }
    .sug-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .sug-title {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--muted);
    }
    .chip-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .chip {
      border: 1px solid var(--line);
      background: var(--surface);
      color: var(--ink);
      border-radius: var(--radius);
      padding: 4px 9px;
      font-size: 11.5px;
      line-height: 1.35;
      cursor: pointer;
      display: inline-flex;
      flex-direction: column;
      align-items: flex-start;
      text-align: start;
      transition: border-color 0.14s ease, background 0.14s ease, color 0.14s ease;
    }
    .chip:hover { border-color: var(--accent); background: var(--accent-soft); }
    .chip.active {
      border-color: var(--accent);
      background: var(--accent);
      color: #FFFFFF;
    }
    .chip-inline {
      flex-direction: row;
      align-items: center;
      gap: 5px;
      padding: 5px 10px;
    }
    .chip-en { font-family: 'Inter', sans-serif; direction: ltr; unicode-bidi: isolate; font-weight: 600; font-size: 11.5px; }
    .chip-ar { font-size: 10.5px; color: var(--muted); }
    .chip.active .chip-ar { color: rgba(255, 255, 255, 0.88); }

    /* Summary preset cards */
    .summary-list { display: grid; gap: 8px; }
    .summary-card {
      text-align: start;
      width: 100%;
      border: 1px solid var(--line);
      background: var(--surface);
      border-radius: var(--radius);
      padding: 10px 12px;
      cursor: pointer;
      display: grid;
      gap: 5px;
      transition: border-color 0.15s ease, background 0.15s ease;
    }
    .summary-card:hover { border-color: var(--accent); background: #FAFDFC; }
    .summary-card.active {
      border-color: var(--accent);
      background: var(--accent-soft);
      box-shadow: inset 0 0 0 1px var(--accent);
    }
    .summary-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 700;
      color: var(--accent);
    }
    .summary-en {
      font-family: 'Inter', sans-serif;
      font-size: 12px;
      line-height: 1.5;
      color: var(--ink);
      direction: ltr;
      text-align: left;
      margin: 0;
    }
    .summary-ar {
      font-size: 11.5px;
      color: var(--muted);
      line-height: 1.45;
      margin: 0;
    }

    /* Bullet suggestions inside experience cards */
    .bullet-list { display: grid; gap: 5px; max-height: 290px; overflow-y: auto; padding-inline-end: 2px; }
    .bullet-chip {
      width: 100%;
      text-align: start;
      border: 1px solid var(--line);
      background: var(--surface);
      border-radius: var(--radius);
      padding: 7px 9px;
      cursor: pointer;
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 2px 8px;
      align-items: start;
      transition: border-color 0.14s ease, background 0.14s ease;
    }
    .bullet-chip:hover { border-color: var(--accent); background: #FAFDFC; }
    .bullet-chip.active { border-color: var(--accent); background: var(--accent-soft); }
    .bullet-mark {
      font-weight: 700;
      font-size: 13px;
      color: var(--accent);
      grid-row: span 2;
      line-height: 1.3;
    }
    .bullet-en {
      font-family: 'Inter', sans-serif;
      font-size: 11.5px;
      line-height: 1.4;
      color: var(--ink);
      direction: ltr;
      text-align: left;
    }
    .bullet-ar {
      font-size: 11px;
      line-height: 1.35;
      color: var(--muted);
    }

    /* Collapsible optional drawers */
    details.opt-drawer {
      border: 1px solid var(--line);
      background: var(--bg);
      border-radius: var(--radius);
      padding: 10px 12px;
    }
    details.opt-drawer > summary {
      cursor: pointer;
      font-size: 13px;
      font-weight: 700;
      color: var(--ink);
      list-style: none;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    details.opt-drawer > summary::-webkit-details-marker { display: none; }
    details.opt-drawer > summary::after {
      content: '+';
      font-size: 16px;
      color: var(--accent);
      font-weight: 700;
    }
    details.opt-drawer[open] > summary {
      padding-bottom: 9px;
      margin-bottom: 10px;
      border-bottom: 1px solid var(--line-soft);
    }
    details.opt-drawer[open] > summary::after { content: '−'; }
    .drawer-body { display: grid; gap: 11px; }

    .entry-box {
      border: 1px solid var(--line);
      background: var(--bg);
      border-radius: var(--radius);
      padding: 12px;
      display: grid;
      gap: 9px;
    }
    .entry-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--ink);
      border-bottom: 1px solid var(--line-soft);
      padding-bottom: 6px;
    }
    .add-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .add-btn {
      min-height: 39px;
      padding: 0 12px;
      border: 1px dashed var(--line);
      background: transparent;
      border-radius: var(--radius);
      font-size: 12.5px;
      font-weight: 600;
      color: var(--accent);
      cursor: pointer;
    }
    .add-btn:hover { border-color: var(--accent); background: var(--accent-soft); }
    .add-btn-soft {
      border-style: solid;
      border-color: #B7D4C8;
      background: var(--accent-soft);
    }
    .remove-btn {
      border: none;
      background: transparent;
      color: var(--err);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      padding: 2px 6px;
    }

    .photo-row {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .photo-thumb {
      width: 52px;
      height: 52px;
      border-radius: 4px;
      object-fit: cover;
      border: 1px solid var(--line);
      background: var(--surface-alt);
    }

    /* Alert inline action */
    .alert-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .alert-action {
      min-height: 32px;
      padding: 0 11px;
      border: 1px solid currentColor;
      background: rgba(255,255,255,0.75);
      color: inherit;
      border-radius: var(--radius);
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }
    .alert-action:hover { background: #FFFFFF; }

    /* Sticky Preview Column */
    .preview-col {
      position: sticky;
      top: 76px;
      display: grid;
      gap: 10px;
      min-width: 0;
    }
    .ats-bar {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 9px 13px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      font-size: 12px;
    }
    .ats-checks { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; }
    .chk { font-weight: 600; color: var(--accent); }
    .chk.warn { color: var(--warn); }
    .chk.err { color: var(--err); }
    .preview-tools { display: flex; align-items: center; gap: 8px; }
    .fill-pill { font-size: 11.5px; color: var(--muted); font-weight: 600; font-variant-numeric: tabular-nums; direction: ltr; }
    .zoom-btn {
      min-height: 28px;
      padding: 0 10px;
      font-size: 11.5px;
      font-weight: 600;
      border: 1px solid var(--line);
      background: var(--bg);
      border-radius: 3px;
      cursor: pointer;
    }
    .zoom-btn:hover { border-color: var(--ink); }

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
    .order-box {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 14px 16px;
      display: grid;
      gap: 11px;
      transition: border-color 0.25s ease, box-shadow 0.25s ease;
    }
    .order-box.is-highlighted {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(27, 94, 74, 0.22);
    }
    .mobile-sticky-cta {
      display: none;
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 45;
      background: rgba(255, 255, 255, 0.96);
      border-top: 1px solid var(--line);
      padding: 10px 14px;
      backdrop-filter: blur(8px);
      box-shadow: 0 -6px 20px rgba(30, 29, 26, 0.08);
    }
    .mobile-sticky-cta .btn-primary {
      width: 100%;
      min-height: 44px;
      font-size: 14px;
    }
    .order-box-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .order-summary strong { display: block; font-size: 15px; color: var(--ink); line-height: 1.3; }
    .order-summary span { font-size: 12px; color: var(--muted); }
    .readiness-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .ready-chip {
      font-size: 11.5px;
      font-weight: 600;
      padding: 2px 9px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: var(--bg);
      color: var(--muted);
    }
    .ready-chip.ok {
      border-color: #B7D4C8;
      background: var(--accent-soft);
      color: var(--accent);
    }

    /* Fullscreen Zoom 100% modal */
    .zoom-modal {
      position: fixed;
      inset: 0;
      background: rgba(20, 19, 17, 0.8);
      z-index: 100;
      display: none;
      flex-direction: column;
      padding: 18px;
      overflow: auto;
      backdrop-filter: blur(4px);
    }
    .zoom-modal.open { display: flex; }
    .zoom-modal-bar {
      max-width: 820px;
      width: 100%;
      margin: 0 auto 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #F6F2EA;
      font-size: 13.5px;
      font-weight: 600;
    }
    .zoom-close {
      min-height: 36px;
      padding: 0 14px;
      border: 1px solid rgba(255,255,255,0.35);
      background: transparent;
      color: #FFFFFF;
      border-radius: 4px;
      cursor: pointer;
    }
    .zoom-modal-stage {
      display: flex;
      justify-content: center;
      padding-bottom: 30px;
      direction: ltr;
    }
    .zoom-modal-stage .a4-page { position: relative; transform: none !important; }

    @media (max-width: 980px) {
      .bar-inner { padding: 6px 12px; min-height: 44px; gap: 6px; }
      .back-link { padding: 4px 9px; min-height: 32px; font-size: 12px; }
      .brand-sm { font-size: 20px; }
      .studio-bar .lang-btn { min-height: 32px; padding: 0 10px; font-size: 12px; }
      .mobile-tabs { display: block; padding: 8px 14px 0; }
      .workspace { grid-template-columns: 1fr; padding-top: 10px; padding-inline: 14px; }
      .preview-col { position: static; padding-bottom: 84px; }
      .workspace[data-view="edit"] .preview-col { display: none; }
      .workspace[data-view="preview"] .editor { display: none; }
      .tpl-switcher {
        order: 3;
        width: 100%;
        flex-wrap: nowrap;
        justify-content: flex-start;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        padding: 2px;
      }
      .tpl-switcher::-webkit-scrollbar { display: none; }
      .tpl-btn { flex: 0 0 auto; min-height: 30px; padding: 0 10px; font-size: 11.5px; }
      .two-col, .track-grid, .add-row { grid-template-columns: 1fr; }
      .order-box #submitBtn { display: none; }
      .workspace[data-view="preview"] .mobile-sticky-cta { display: flex; }
    }
  </style>
</head>
<body>
  <header class="studio-bar">
    <div class="bar-inner">
      <div class="bar-start">
        <a class="back-link" href="/" data-i18n="back_home">← الرئيسية</a>
        <span class="brand-sm">سيرتي</span>
      </div>
      <div class="tpl-switcher" role="tablist" aria-label="CV Templates">
        <button class="tpl-btn" type="button" data-tpl="harvard">Harvard Classic</button>
        <button class="tpl-btn" type="button" data-tpl="tech">Clean Tech</button>
        <button class="tpl-btn" type="button" data-tpl="modern">Minimalist Modern</button>
        <button class="tpl-btn" type="button" data-tpl="executive">Executive Banner</button>
        <button class="tpl-btn" type="button" data-tpl="swiss">Swiss Corporate</button>
      </div>
      <button class="lang-btn" id="langBtn" type="button">English</button>
    </div>
  </header>
  ${hasAnnouncement ? `<div class="site-banner" role="status" data-i18n="banner_text">${escapeHtml(annAr)}</div>` : ''}

  <div class="mobile-tabs">
    <div class="mobile-tab-bar">
      <button class="mob-tab active" type="button" data-view="edit" data-i18n="tab_edit">تعديل البيانات</button>
      <button class="mob-tab" type="button" data-view="preview" data-i18n="tab_preview">معاينة A4</button>
    </div>
  </div>

  <main class="workspace" id="workspace" data-view="edit" data-mode="step">
    <section class="editor" aria-label="CV Editor">
      <div class="draft-actions">
        <span id="saveStatus" data-i18n="autosave_note">الحفظ التلقائي مفعّل في متصفحك</span>
        <div style="display:flex;gap:12px">
          <button class="link-btn" id="resetSampleBtn" type="button" data-i18n="reset_sample">استرجاع نموذج كامل</button>
          <button class="link-btn" id="clearAllBtn" type="button" data-i18n="clear_all">تفريغ الحقول</button>
        </div>
      </div>

      <!-- Progress & Stepper -->
      <div class="stepper-card">
        <div class="stepper-top">
          <span class="progress-label" id="progressLabel">اكتمل 0 من 5 خطوات أساسية</span>
          <button class="mode-toggle" id="modeToggleBtn" type="button" data-i18n="mode_all">عرض كل الأقسام</button>
        </div>
        <div class="progress-track"><div class="progress-fill" id="progressFill"></div></div>
        <div class="step-pills" id="stepPills" role="tablist"></div>
      </div>

      <div id="arAlert" class="notice-box notice-err" style="display:none">
        <div class="alert-row">
          <span data-i18n="ar_blocked">تم اكتشاف حروف عربية داخل بيانات الـ CV. أنظمة ATS وملف PDF هنا مخصصان للإنجليزية فقط.</span>
          <button class="alert-action" id="jumpArabicBtn" type="button" data-i18n="jump_arabic">انتقل لأول خانة بها عربي</button>
        </div>
      </div>
      <div id="statusToast" class="notice-box notice-ok" style="display:none"></div>
      <div id="editBanner" class="notice-box notice-ok" style="display:none"></div>

      <!-- STEP 1: Career Track Quick Start -->
      <div class="ed-card is-current" data-step="1">
        <div class="ed-head">
          <div>
            <h2 data-i18n="s1_heading">1. اختَر مجالك لنجهز لك اقتراحات إنجليزية جاهزة</h2>
            <p class="step-sub" data-i18n="s1_sub">لو أول مرة تعمل CV أو الإنجليزي صعب شوية، اختَر مجالك واضغط تعبئة ذكية وهتخلّص في دقيقتين.</p>
          </div>
          <span class="step-badge" data-i18n="s1_badge">البداية السريعة</span>
        </div>

        <div class="track-grid" id="trackGrid"></div>

        <div class="quickstart-actions">
          <button class="btn-primary" id="quickFillBtn" type="button" data-i18n="quick_fill_btn">تعبئة ذكية لمجالي وعدّل بياناتك (الأسرع — دقيقتين)</button>
          <button class="btn-secondary" id="startBlankTrackBtn" type="button" data-i18n="start_blank_btn">ابدأ ببيانات فارغة مع اقتراحات مجالي ←</button>
        </div>
        <p class="quickstart-note" data-i18n="quick_fill_note">
          التعبئة الذكية تضيف لك مسمى وظيفي وملخص ونقاط خبرة ومهارات جاهزة بالإنجليزية كمثال قابل للتعديل، ولا تضع أبدًا اسم أو رقم أو إيميل وهمي.
        </p>
      </div>

      <!-- STEP 2: Personal & Contact Essentials -->
      <div class="ed-card" data-step="2">
        <div class="ed-head">
          <div>
            <h2 data-i18n="s2_heading">2. بياناتك الشخصية والتواصل</h2>
            <p class="step-sub" data-i18n="s2_sub">اكتب بياناتك الأساسية فقط. لو كتبت اسمك بالعربي هيظهر لك اقتراح جاهز بالإنجليزي بضغطة واحدة.</p>
          </div>
          <span class="step-badge" data-i18n="badge_required">أساسي</span>
        </div>

        <div class="field">
          <label for="f_fullName">
            <span data-i18n="lbl_name">الاسم الكامل (إنجليزي)</span>
            <span class="req-mark" data-i18n="mark_req">مطلوب</span>
          </label>
          <input id="f_fullName" type="text" placeholder="e.g. Ahmed Mohamed Ali" />
          <div class="translit-bar" id="nameTranslitBar">
            <span><span data-i18n="translit_prefix">اقتراح اسمك بالإنجليزي:</span> <strong id="translitSuggestion"></strong></span>
            <button class="chip-apply-btn" id="applyTranslitBtn" type="button" data-i18n="use_name">استخدم هذا الاسم</button>
          </div>
        </div>

        <div class="field">
          <label for="f_title" data-i18n="lbl_role">المسمى الوظيفي المطلوب</label>
          <input id="f_title" type="text" placeholder="e.g. Junior Accountant" />
          <div class="sug-block">
            <div class="sug-head">
              <span class="sug-title" data-i18n="sug_titles">اقتراحات سريعة لمجالك (اضغط للاختيار):</span>
            </div>
            <div class="chip-row" id="titleChips"></div>
          </div>
        </div>

        <div class="two-col">
          <div class="field">
            <label for="f_phone">
              <span data-i18n="lbl_phone">رقم الهاتف / واتساب</span>
              <span class="req-mark" data-i18n="mark_one_of">أحدهما مطلوب</span>
            </label>
            <input id="f_phone" type="text" placeholder="+20 10..." />
          </div>
          <div class="field">
            <label for="f_email">
              <span data-i18n="lbl_email">البريد الإلكتروني</span>
              <span class="req-mark" data-i18n="mark_one_of">أحدهما مطلوب</span>
            </label>
            <input id="f_email" type="email" placeholder="name@example.com" />
          </div>
        </div>

        <div class="field">
          <label for="f_location" data-i18n="lbl_loc">المدينة والدولة</label>
          <input id="f_location" type="text" placeholder="Cairo, Egypt" />
          <div class="chip-row" id="cityChips"></div>
          <p class="ats-tip" data-i18n="tip_loc">اكتب المدينة والدولة فقط بدون عنوان شارع تفصيلي.</p>
        </div>

        <details class="opt-drawer" id="personalOptDrawer">
          <summary data-i18n="opt_personal_drawer">إضافات اختيارية: صورة شخصية وروابط LinkedIn</summary>
          <div class="drawer-body">
            <div class="field">
              <label for="f_photo" data-i18n="lbl_photo">صورة شخصية (اختياري)</label>
              <div class="photo-row">
                <img class="photo-thumb" id="photoThumb" alt="" style="display:none" />
                <label for="f_photo" class="btn-secondary" style="min-height:36px;padding:0 14px;font-size:12.5px" data-i18n="pick_photo">اختر صورة من جهازك</label>
                <input id="f_photo" class="sr-only" type="file" accept="image/jpeg,image/png" />
                <button class="remove-btn" id="removePhotoBtn" type="button" style="display:none" data-i18n="remove_photo">إزالة الصورة</button>
              </div>
              <p class="ats-tip" data-i18n="tip_photo">اختياري (JPEG أو PNG فقط). للوظائف الدولية أو أنظمة ATS الصارمة يُفضّل تركها فارغة؛ وهي شائعة في مصر والخليج.</p>
              <p id="photoErr" class="ats-tip" style="color:var(--err);display:none"></p>
            </div>
            <div class="field">
              <label for="f_links" data-i18n="lbl_links">روابط (LinkedIn / GitHub / Portfolio)</label>
              <input id="f_links" type="text" placeholder="linkedin.com/in/your-name | github.com/user" />
              <p class="ats-tip" data-i18n="tip_links">ضع رابط LinkedIn أو معرض أعمالك (ولو عندك أكثر من رابط افصل بينهم بعلامة | أو سطر جديد).</p>
            </div>
          </div>
        </details>

        <div class="step-nav">
          <button class="btn-secondary" type="button" data-go-step="1" data-i18n="prev_btn">السابق</button>
          <button class="btn-primary" type="button" data-go-step="3" data-i18n="next_summary">التالي: الملخص المهني ←</button>
        </div>
      </div>

      <!-- STEP 3: Summary -->
      <div class="ed-card" data-step="3">
        <div class="ed-head">
          <div>
            <h2 data-i18n="s3_heading">3. نبذة مختصرة عنك (Summary)</h2>
            <p class="step-sub" data-i18n="s3_sub">مش عارف تكتب إيه؟ اختَر جملة جاهزة من الاقتراحات بالأسفل وهتتكتب فورًا وتقدر تعدّل فيها.</p>
          </div>
          <span class="step-badge" data-i18n="badge_fast">ضغطة واحدة</span>
        </div>

        <div class="sug-block">
          <div class="sug-head">
            <span class="sug-title" data-i18n="sug_summary_title">ملخصات جاهزة بالإنجليزية مع معناها بالعربي:</span>
            <select class="track-mini-select" id="summaryTrackSelect" aria-label="Career Track"></select>
          </div>
          <div class="summary-list" id="summaryPresets"></div>
        </div>

        <div class="field">
          <label for="f_summary" data-i18n="lbl_summary_field">النص الذي سيظهر في الـ CV (إنجليزي)</label>
          <textarea id="f_summary" placeholder="2-3 concise sentences matching your target job..."></textarea>
          <p class="ats-tip" data-i18n="tip_summary">2–3 سطور فقط تكفي وتظهر احترافية أكثر أمام مدير التوظيف.</p>
        </div>

        <div class="step-nav">
          <button class="btn-secondary" type="button" data-go-step="2" data-i18n="prev_btn">السابق</button>
          <button class="btn-primary" type="button" data-go-step="4" data-i18n="next_exp">التالي: الخبرة والتدريب ←</button>
        </div>
      </div>

      <!-- STEP 4: Experience -->
      <div class="ed-card" data-step="4">
        <div class="ed-head">
          <div>
            <h2 data-i18n="s4_heading">4. الخبرة العملية أو التدريب (Experience)</h2>
            <p class="step-sub" data-i18n="s4_sub">اضغط على الجمل الإنجليزية المقترحة داخل أي خبرة عشان تضيفها بدون ما تعاني في الصياغة.</p>
          </div>
          <span class="step-badge" data-i18n="badge_optional">مرن</span>
        </div>

        <div class="notice-box notice-ok" data-i18n="fresh_reassurance">
          لسه متخرج أو معندكش شغل سابق؟ عادي جدًا! تقدر تضيف <strong>تدريب صيفي (Internship)</strong> أو عمل تطوعي، أو تتخطى الخطوة دي وتروح للتعليم مباشرة.
        </div>

        <div class="sug-head">
          <span class="sug-title" data-i18n="sug_track_lbl">مجال الاقتراحات:</span>
          <select class="track-mini-select" id="expTrackSelect" aria-label="Career Track"></select>
        </div>

        <div id="expList" style="display:grid;gap:10px"></div>

        <div class="add-row">
          <button class="add-btn" id="addExpBtn" type="button" data-i18n="add_exp">+ إضافة خبرة عملية</button>
          <button class="add-btn add-btn-soft" id="addInternBtn" type="button" data-i18n="add_intern">+ إضافة تدريب صيفي (Internship)</button>
        </div>

        <div class="step-nav">
          <button class="btn-secondary" type="button" data-go-step="3" data-i18n="prev_btn">السابق</button>
          <button class="btn-primary" type="button" data-go-step="5" data-i18n="next_edu">التالي: التعليم ←</button>
        </div>
      </div>

      <!-- STEP 5: Education -->
      <div class="ed-card" data-step="5">
        <div class="ed-head">
          <div>
            <h2 data-i18n="s5_heading">5. التعليم والمؤهل الدراسي (Education)</h2>
            <p class="step-sub" data-i18n="s5_sub">اختَر كليتك وجامعتك وسنة التخرج والتقدير بضغطة واحدة من القوائم الجاهزة.</p>
          </div>
          <span class="step-badge" data-i18n="badge_recommended">مهم</span>
        </div>

        <datalist id="uniDatalist"></datalist>
        <div id="eduList" style="display:grid;gap:10px"></div>
        <button class="add-btn" id="addEduBtn" type="button" data-i18n="add_edu">+ إضافة مؤهل دراسي</button>

        <div class="step-nav">
          <button class="btn-secondary" type="button" data-go-step="4" data-i18n="prev_btn">السابق</button>
          <button class="btn-primary" type="button" data-go-step="6" data-i18n="next_skills">التالي: المهارات واللغات ←</button>
        </div>
      </div>

      <!-- STEP 6: Skills, Languages & Optional Extras -->
      <div class="ed-card" data-step="6">
        <div class="ed-head">
          <div>
            <h2 data-i18n="s6_heading">6. المهارات واللغات وإضافات اختيارية</h2>
            <p class="step-sub" data-i18n="s6_sub">اضغط على المهارات المناسبة لك وهتتضاف فورًا في الـ CV بشكل مرتب ومناسب لأنظمة ATS.</p>
          </div>
          <span class="step-badge" data-i18n="badge_final">الخطوة الأخيرة</span>
        </div>

        <!-- Skills presets -->
        <div class="sug-block">
          <div class="sug-head">
            <span class="sug-title" data-i18n="sug_skills_title">اختر مهاراتك بضغطة واحدة:</span>
            <select class="track-mini-select" id="skillsTrackSelect" aria-label="Career Track"></select>
          </div>
          <div id="skillPresetGroups" style="display:grid;gap:8px"></div>
          <button class="add-btn add-btn-soft" id="applyAllSkillsBtn" type="button" data-i18n="apply_all_skills">أضف مهارات مجالي الأساسية</button>
        </div>

        <div id="skillsList" style="display:grid;gap:10px"></div>
        <button class="add-btn" id="addSkillBtn" type="button" data-i18n="add_skill">+ إضافة مجموعة مهارات يدويًا</button>

        <!-- Languages -->
        <div class="field" style="border-top:1px solid var(--line-soft);padding-top:12px">
          <label for="f_languages" data-i18n="lbl_langs">اللغات (Languages)</label>
          <div class="chip-row" id="langPresetChips"></div>
          <input id="f_languages" type="text" placeholder="Arabic (Native), English (Very Good)" />
        </div>

        <!-- Optional Projects drawer -->
        <details class="opt-drawer" id="projectsDrawer">
          <summary data-i18n="opt_proj_drawer">المشاريع ومشروع التخرج (اختياري)</summary>
          <div class="drawer-body">
            <div class="sug-block">
              <span class="sug-title" data-i18n="sug_proj_title">أمثلة مشاريع جاهزة لتعديلها:</span>
              <div class="chip-row" id="projectStarterChips"></div>
            </div>
            <div id="projList" style="display:grid;gap:10px"></div>
            <button class="add-btn" id="addProjBtn" type="button" data-i18n="add_proj">+ إضافة مشروع فارغ</button>
          </div>
        </details>

        <!-- Optional Certifications drawer -->
        <details class="opt-drawer" id="certsDrawer">
          <summary data-i18n="opt_certs_drawer">الكورسات والشهادات (اختياري)</summary>
          <div class="drawer-body">
            <div class="sug-block">
              <span class="sug-title" data-i18n="sug_certs_title">كورسات شائعة في مجالك (اضغط للإضافة/الإزالة):</span>
              <div class="chip-row" id="certPresetChips"></div>
            </div>
            <div class="field">
              <label for="f_certs" data-i18n="lbl_certs">شهادات (سطر لكل شهادة)</label>
              <textarea id="f_certs" style="min-height:66px" placeholder="Google Data Analytics Certificate (2025)"></textarea>
            </div>
          </div>
        </details>

        <div class="step-nav">
          <button class="btn-secondary" type="button" data-go-step="5" data-i18n="prev_btn">السابق</button>
          <button class="btn-primary" id="reviewFinalBtn" type="button" data-i18n="review_btn">راجع الشكل النهائي وحمّل الـ CV ←</button>
        </div>
      </div>
    </section>

    <section class="preview-col" aria-label="Live A4 Preview">
      <div class="ats-bar">
        <div class="ats-checks" id="atsChecks"></div>
        <div class="preview-tools">
          <span class="fill-pill" id="fillPill">A4: 0%</span>
          <button class="zoom-btn" id="zoomBtn" type="button" data-i18n="zoom_btn">تكبير 100%</button>
        </div>
      </div>

      <div class="theme-bar" id="themeBar" aria-label="Theme customization">
        <div class="theme-group">
          <span class="theme-lbl" data-i18n="theme_accent">لون الهوية:</span>
          <div class="swatch-row" id="accentSwatches"></div>
        </div>
        <div class="theme-group">
          <span class="theme-lbl" data-i18n="theme_font">الخط:</span>
          <div class="font-row" id="fontPills"></div>
          <button class="theme-reset-btn" id="resetThemeBtn" type="button" style="display:none" data-i18n="theme_reset">إعادة للافتراضي</button>
        </div>
      </div>

      <div id="sampleNotice" class="notice-box" style="display:none" data-i18n="sample_notice">
        معاينة نموذج توضيحي — ابدأ الكتابة أو اختَر «تعبئة ذكية لمجالي» لتظهر بياناتك هنا.
      </div>

      <div id="overflowWarn" class="notice-box notice-warn" style="display:none">
        <div class="alert-row">
          <span data-i18n="overflow_warn">تنبيه: المحتوى تجاوز حدود صفحة A4 واحدة. اختصر بعض النقاط أو اختر قالب Clean Tech الكثيف.</span>
          <button class="alert-action" id="switchTechBtn" type="button" data-i18n="switch_tech_btn">بدّل لقالب Clean Tech (يستوعب أكثر)</button>
        </div>
      </div>

      <div class="a4-desk" id="a4Desk">
        <div class="a4-scale-box" id="a4ScaleBox">
          <div class="a4-page" id="a4Page">
            <div id="cvMount"></div>
            <div class="wm-layer">
              <div class="wm-diag"><span>SEERTY</span><span>PREVIEW</span><span>SEERTY</span><span>PREVIEW</span></div>
              <div class="wm-footer-ribbon">SEERTY — PREVIEW ONLY (REMOVED AFTER ACTIVATION)</div>
            </div>
          </div>
        </div>
      </div>

      <div class="order-box" id="orderBox">
        <div id="pausedNotice" class="notice-box notice-warn" style="display:none"></div>
        <div class="readiness-row" id="readinessRow"></div>
        <div id="submitErr" class="notice-box notice-err" style="display:none"></div>
        <div class="order-box-top">
          <div class="order-summary">
            <strong id="orderTitle" data-i18n="order_heading">جاهز للنسخة النظيفة؟ (مجانًا حاليًا)</strong>
            <span id="orderSub" data-i18n="order_sub">${escapeHtml(orderSubAr)}</span>
          </div>
          <button class="btn-primary" id="submitBtn" type="button" data-i18n="submit_order">${escapeHtml(submitAr)}</button>
        </div>
      </div>

      <div class="mobile-sticky-cta">
        <button class="btn-primary" id="mobileSubmitBtn" type="button" data-i18n="submit_order">${escapeHtml(submitAr)}</button>
      </div>
    </section>
  </main>

  <div class="zoom-modal" id="zoomModal" role="dialog" aria-modal="true" aria-label="A4 100% Preview">
    <div class="zoom-modal-bar">
      <span id="zoomLabel">A4 — 100% (794 × 1123 px)</span>
      <button class="zoom-close" id="zoomClose" type="button" data-i18n="close_btn">إغلاق</button>
    </div>
    <div class="zoom-modal-stage">
      <div class="a4-page" id="zoomPage"></div>
    </div>
  </div>

  <script>
    const DEFAULT_CV = ${defaultCvJson};
    const TPL_LABELS = ${labelsJson};
    const THEME_CFG = ${themeCfgJson};
    const SERVICE_CFG = ${serviceCfgJson};
    const EDIT_ORDER_TOKEN = ${safeOrderToken};
    const MAX_PHOTO_BYTES = ${MAX_PHOTO_BYTES};
    const SUG = ${suggestionsPayload};
    const STORAGE_KEY = 'seerty_draft_v2';
    const AR_RE = /[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]/;

    const UI_DICT = {
      ar: {
        dir: 'rtl', btn: 'English',
        back_home: '← الرئيسية',
        tab_edit: 'تعديل البيانات', tab_preview: 'معاينة A4',
        autosave_note: 'الحفظ التلقائي مفعّل في متصفحك',
        reset_sample: 'استرجاع نموذج كامل', clear_all: 'تفريغ الحقول',
        mode_all: 'عرض كل الأقسام', mode_step: 'خطوة بخطوة',
        ar_blocked: 'تم اكتشاف حروف عربية داخل بيانات الـ CV. أنظمة ATS وملف PDF هنا مخصصان للإنجليزية فقط.',
        jump_arabic: 'انتقل لأول خانة بها عربي',
        s1_heading: '1. اختَر مجالك لنجهز لك اقتراحات إنجليزية جاهزة',
        s1_sub: 'لو أول مرة تعمل CV أو الإنجليزي صعب شوية، اختَر مجالك واضغط تعبئة ذكية وهتخلّص في دقيقتين.',
        s1_badge: 'البداية السريعة',
        quick_fill_btn: 'تعبئة ذكية لمجالي وعدّل بياناتك (الأسرع — دقيقتين)',
        start_blank_btn: 'ابدأ ببيانات فارغة مع اقتراحات مجالي ←',
        quick_fill_note: 'التعبئة الذكية تضيف لك مسمى وظيفي وملخص ونقاط خبرة ومهارات جاهزة بالإنجليزية كمثال قابل للتعديل، ولا تضع أبدًا اسم أو رقم أو إيميل وهمي.',
        s2_heading: '2. بياناتك الشخصية والتواصل',
        s2_sub: 'اكتب بياناتك الأساسية فقط. لو كتبت اسمك بالعربي هيظهر لك اقتراح جاهز بالإنجليزي بضغطة واحدة.',
        badge_required: 'أساسي', badge_fast: 'ضغطة واحدة', badge_optional: 'مرن', badge_recommended: 'مهم', badge_final: 'الخطوة الأخيرة',
        lbl_name: 'الاسم الكامل (إنجليزي)', lbl_role: 'المسمى الوظيفي المطلوب',
        mark_req: 'مطلوب', mark_one_of: 'أحدهما مطلوب',
        translit_prefix: 'اقتراح اسمك بالإنجليزي:', use_name: 'استخدم هذا الاسم',
        sug_titles: 'اقتراحات سريعة لمجالك (اضغط للاختيار):',
        lbl_phone: 'رقم الهاتف / واتساب', lbl_email: 'البريد الإلكتروني',
        lbl_loc: 'المدينة والدولة', tip_loc: 'اكتب المدينة والدولة فقط بدون عنوان شارع تفصيلي.',
        opt_personal_drawer: 'إضافات اختيارية: صورة شخصية وروابط LinkedIn',
        lbl_photo: 'صورة شخصية (اختياري)', pick_photo: 'اختر صورة من جهازك', remove_photo: 'إزالة الصورة',
        tip_photo: 'اختياري (JPEG أو PNG فقط). للوظائف الدولية أو أنظمة ATS الصارمة يُفضّل تركها فارغة؛ وهي شائعة في مصر والخليج.',
        lbl_links: 'روابط (LinkedIn / GitHub / Portfolio)',
        tip_links: 'ضع رابط LinkedIn أو معرض أعمالك (ولو عندك أكثر من رابط افصل بينهم بعلامة | أو سطر جديد).',
        s3_heading: '3. نبذة مختصرة عنك (Summary)',
        s3_sub: 'مش عارف تكتب إيه؟ اختَر جملة جاهزة من الاقتراحات بالأسفل وهتتكتب فورًا وتقدر تعدّل فيها.',
        sug_summary_title: 'ملخصات جاهزة بالإنجليزية مع معناها بالعربي:',
        lbl_summary_field: 'النص الذي سيظهر في الـ CV (إنجليزي)',
        tip_summary: '2–3 سطور فقط تكفي وتظهر احترافية أكثر أمام مدير التوظيف.',
        s4_heading: '4. الخبرة العملية أو التدريب (Experience)',
        s4_sub: 'اضغط على الجمل الإنجليزية المقترحة داخل أي خبرة عشان تضيفها بدون ما تعاني في الصياغة.',
        fresh_reassurance: 'لسه متخرج أو معندكش شغل سابق؟ عادي جدًا! تقدر تضيف تدريب صيفي (Internship) أو عمل تطوعي، أو تتخطى الخطوة دي وتروح للتعليم مباشرة.',
        sug_track_lbl: 'مجال الاقتراحات:',
        add_exp: '+ إضافة خبرة عملية', add_intern: '+ إضافة تدريب صيفي (Internship)',
        s5_heading: '5. التعليم والمؤهل الدراسي (Education)',
        s5_sub: 'اختَر كليتك وجامعتك وسنة التخرج والتقدير بضغطة واحدة من القوائم الجاهزة.',
        add_edu: '+ إضافة مؤهل دراسي',
        s6_heading: '6. المهارات واللغات وإضافات اختيارية',
        s6_sub: 'اضغط على المهارات المناسبة لك وهتتضاف فورًا في الـ CV بشكل مرتب ومناسب لأنظمة ATS.',
        sug_skills_title: 'اختر مهاراتك بضغطة واحدة:',
        apply_all_skills: 'أضف مهارات مجالي الأساسية',
        add_skill: '+ إضافة مجموعة مهارات يدويًا',
        lbl_langs: 'اللغات (Languages)',
        opt_proj_drawer: 'المشاريع ومشروع التخرج (اختياري)',
        sug_proj_title: 'أمثلة مشاريع جاهزة لتعديلها:',
        add_proj: '+ إضافة مشروع فارغ',
        opt_certs_drawer: 'الكورسات والشهادات (اختياري)',
        sug_certs_title: 'كورسات شائعة في مجالك (اضغط للإضافة/الإزالة):',
        lbl_certs: 'شهادات (سطر لكل شهادة)',
        prev_btn: 'السابق',
        next_summary: 'التالي: الملخص المهني ←',
        next_exp: 'التالي: الخبرة والتدريب ←',
        next_edu: 'التالي: التعليم ←',
        next_skills: 'التالي: المهارات واللغات ←',
        review_btn: 'راجع الشكل النهائي وحمّل الـ CV ←',
        zoom_btn: 'تكبير 100%', close_btn: 'إغلاق',
        theme_accent: 'لون الهوية:', theme_font: 'الخط:', theme_reset: 'إعادة للافتراضي',
        font_default: 'الخط الافتراضي', font_serif: 'رسمي كلاسيكي', font_sans: 'عصري ناعم', font_hybrid: 'متوازن (عناوين رسمية)',
        sample_notice: 'معاينة نموذج توضيحي — ابدأ الكتابة أو اختَر «تعبئة ذكية لمجالي» لتظهر بياناتك هنا.',
        overflow_warn: 'تنبيه: المحتوى تجاوز حدود صفحة A4 واحدة. اختصر بعض النقاط أو اختر قالب Clean Tech الكثيف.',
        switch_tech_btn: 'بدّل لقالب Clean Tech (يستوعب أكثر)',
        order_heading: 'جاهز للنسخة النظيفة؟ (مجانًا حاليًا)',
        order_sub: ${safeJson(orderSubAr)},
        submit_order: ${safeJson(submitAr)},
        banner_text: ${safeJson(annAr)},
        save_order: 'حفظ التعديلات على الطلب',
        saving: 'جاري الحفظ...',
        c_col: 'عمود واحد', c_head: 'عناوين قياسية',
        c_en_ok: 'إنجليزي فقط', c_en_err: 'يوجد عربي!',
        c_ph_none: 'بدون صورة', c_ph_has: 'بصورة (راجع ATS)',
        // Dynamic labels
        steps: ['1. مجالك', '2. بياناتك', '3. الملخص', '4. الخبرة', '5. التعليم', '6. المهارات'],
        progress_tpl: 'اكتمل {done} من 5 خطوات أساسية',
        meaning_lbl: 'المعنى: ',
        selected_lbl: '✓ تم الاختيار',
        tap_to_use: 'اضغط للاستخدام',
        rm_btn: 'حذف',
        exp_card: 'خبرة / تدريب #',
        exp_role: 'المسمى الوظيفي',
        exp_dates: 'المدة',
        exp_company: 'اسم الشركة / الجهة',
        exp_loc: 'المدينة',
        exp_bullets: 'ماذا أنجزت؟ (نقطة في كل سطر)',
        exp_role_sug: 'مسميات مقترحة:',
        exp_date_sug: 'مدد جاهزة:',
        exp_bullet_sug: 'جمل إنجاز جاهزة — اضغط للإضافة أو الإزالة:',
        exp_empty: 'لا توجد خبرة مضافة حاليًا. اضغط أحد الزرين بالأسفل أو انتقل مباشرة لخطوة التعليم.',
        edu_card: 'المؤهل الدراسي #',
        edu_school: 'الجامعة / المعهد',
        edu_dates: 'سنة التخرج / المدة',
        edu_degree: 'الدرجة العلمية / الكلية',
        edu_loc: 'المدينة (اختياري)',
        edu_details: 'التقدير أو GPA (اختياري)',
        edu_deg_sug: 'اختَر المؤهل:',
        edu_uni_sug: 'جامعات مصرية سريعة:',
        edu_date_sug: 'سنة التخرج:',
        edu_grade_sug: 'التقدير:',
        edu_empty: 'لم تُضف مؤهلًا دراسيًا بعد — اضغط الزر بالأسفل للإضافة.',
        proj_card: 'مشروع #',
        proj_name: 'اسم المشروع',
        proj_stack: 'الأدوات المستخدمة (اختياري)',
        proj_link: 'الرابط (اختياري)',
        proj_dates: 'التاريخ (اختياري)',
        proj_bullets: 'وصف سريع للمشروع (نقطة في كل سطر)',
        skill_card: 'مجموعة مهارات #',
        skill_cat: 'التصنيف (مثل: Core Skills)',
        skill_items: 'المهارات (مفصولة بفاصلة)',
        r_name: 'الاسم', r_contact: 'التواصل', r_summary: 'الملخص', r_edu: 'التعليم', r_skills: 'المهارات',
        err_name: 'من فضلك اكتب اسمك الكامل بالإنجليزية أولًا.',
        err_contact: 'من فضلك اكتب رقم الهاتف أو البريد الإلكتروني.',
        err_arabic: 'يوجد حروف عربية داخل بيانات الـ CV. اكتبها بالإنجليزية أولًا لإتمام الطلب.',
        jump_name: 'اكتب الاسم الآن',
        jump_contact: 'اكتب بيانات التواصل',
        confirm_replace: 'لديك بيانات مكتوبة بالفعل في الملخص أو الخبرة أو المهارات. هل تريد استبدالها بنموذج المجال المختار؟ (بياناتك الشخصية لن تتغير)',
        toast_quickfill: 'تمت تعبئة نموذج «{track}» بنجاح! اكتب اسمك ورقمك وإيميلك الآن ثم راجع باقي الخطوات وعدّل أي سطر براحتك.',
        toast_skills_added: 'تمت إضافة مهارات «{track}» الأساسية بنجاح.',
      },
      en: {
        dir: 'ltr', btn: 'العربية',
        back_home: '← Home',
        tab_edit: 'Edit details', tab_preview: 'A4 Preview',
        autosave_note: 'Autosaved locally in your browser',
        reset_sample: 'Restore full sample', clear_all: 'Clear fields',
        mode_all: 'Show all sections', mode_step: 'Step by step',
        ar_blocked: 'Arabic characters detected inside CV fields. ATS exports here are English-only.',
        jump_arabic: 'Jump to first Arabic field',
        s1_heading: '1. Pick your field for ready English suggestions',
        s1_sub: 'New to writing CVs? Pick your career field and tap Quick Fill to finish in ~2 minutes.',
        s1_badge: 'Quick Start',
        quick_fill_btn: 'Quick fill for my field & edit details (Fastest)',
        start_blank_btn: 'Start blank with field suggestions →',
        quick_fill_note: 'Quick Fill inserts editable English examples (title, summary, bullets, skills). It never inserts fake personal contact details.',
        s2_heading: '2. Personal & Contact Details',
        s2_sub: 'Just the essentials. If you type your name in Arabic, we will suggest the English spelling in one click.',
        badge_required: 'Essential', badge_fast: 'One click', badge_optional: 'Flexible', badge_recommended: 'Recommended', badge_final: 'Final step',
        lbl_name: 'Full name (English)', lbl_role: 'Target role / title',
        mark_req: 'Required', mark_one_of: 'One required',
        translit_prefix: 'Suggested English name:', use_name: 'Use this name',
        sug_titles: 'Quick suggestions for your field:',
        lbl_phone: 'Phone / WhatsApp', lbl_email: 'Email',
        lbl_loc: 'City & Country', tip_loc: 'City and country only — no street address.',
        opt_personal_drawer: 'Optional: Profile photo & LinkedIn links',
        lbl_photo: 'Profile photo (optional)', pick_photo: 'Choose photo', remove_photo: 'Remove photo',
        tip_photo: 'Optional (JPEG or PNG only). Leave empty for strict ATS / international roles; common in Egypt & Gulf markets.',
        lbl_links: 'Links (LinkedIn / GitHub / Portfolio)',
        tip_links: 'Separate with | — https:// is stripped automatically when leaving the field.',
        s3_heading: '3. Short Professional Summary',
        s3_sub: 'Not sure what to write? Click a ready English summary below and edit freely.',
        sug_summary_title: 'Ready English summaries (with Arabic meaning):',
        lbl_summary_field: 'Text shown on your CV (English)',
        tip_summary: '2–3 concise sentences are ideal for recruiters and ATS.',
        s4_heading: '4. Work Experience or Internship',
        s4_sub: 'Tap suggested English bullets inside any entry to add strong ATS phrasing instantly.',
        fresh_reassurance: 'Fresh graduate with no prior job? Add a Summer Internship or volunteering, or skip directly to Education.',
        sug_track_lbl: 'Suggestions field:',
        add_exp: '+ Add experience', add_intern: '+ Add Summer Internship',
        s5_heading: '5. Education',
        s5_sub: 'Pick your degree, university, graduation date, and grade in one click.',
        add_edu: '+ Add education',
        s6_heading: '6. Skills, Languages & Optional Extras',
        s6_sub: 'Tap skills to add them cleanly as plain text for ATS scanners.',
        sug_skills_title: 'Tap skills to add/remove:',
        apply_all_skills: 'Add core skills for my field',
        add_skill: '+ Add skill group manually',
        lbl_langs: 'Languages',
        opt_proj_drawer: 'Projects & Graduation Project (optional)',
        sug_proj_title: 'Starter project examples:',
        add_proj: '+ Add blank project',
        opt_certs_drawer: 'Courses & Certifications (optional)',
        sug_certs_title: 'Common courses in your field (click to toggle):',
        lbl_certs: 'Certifications (one per line)',
        prev_btn: 'Back',
        next_summary: 'Next: Summary →',
        next_exp: 'Next: Experience →',
        next_edu: 'Next: Education →',
        next_skills: 'Next: Skills & Languages →',
        review_btn: 'Review preview & submit →',
        zoom_btn: 'Zoom 100%', close_btn: 'Close',
        theme_accent: 'Accent:', theme_font: 'Font:', theme_reset: 'Reset',
        font_default: 'Default', font_serif: 'Serif', font_sans: 'Sans', font_hybrid: 'Hybrid',
        sample_notice: 'Showing an example preview — start typing or use Quick Fill to see your own CV here.',
        overflow_warn: 'Warning: content exceeds one A4 page. Trim bullets or switch to the denser Clean Tech template.',
        switch_tech_btn: 'Switch to Clean Tech (fits more)',
        order_heading: 'Ready for clean exports? (Currently Free)',
        order_sub: ${safeJson(orderSubEn)},
        submit_order: ${safeJson(submitEn)},
        banner_text: ${safeJson(annEn)},
        save_order: 'Save changes to order',
        saving: 'Saving...',
        c_col: 'Single column', c_head: 'Standard headings',
        c_en_ok: 'English only', c_en_err: 'Arabic found!',
        c_ph_none: 'No photo', c_ph_has: 'Has photo (ATS note)',
        steps: ['1. Field', '2. Details', '3. Summary', '4. Experience', '5. Education', '6. Skills'],
        progress_tpl: '{done} of 5 core steps completed',
        meaning_lbl: 'Meaning: ',
        selected_lbl: '✓ Selected',
        tap_to_use: 'Tap to use',
        rm_btn: 'Remove',
        exp_card: 'Experience #',
        exp_role: 'Role',
        exp_dates: 'Dates',
        exp_company: 'Company / Organization',
        exp_loc: 'City',
        exp_bullets: 'Achievements (one per line)',
        exp_role_sug: 'Suggested roles:',
        exp_date_sug: 'Quick dates:',
        exp_bullet_sug: 'Ready achievement bullets — click to add/remove:',
        exp_empty: 'No experience added yet. Use a button below or move straight to Education.',
        edu_card: 'Education #',
        edu_school: 'University / Institute',
        edu_dates: 'Graduation year / Dates',
        edu_degree: 'Degree / Faculty',
        edu_loc: 'City (optional)',
        edu_details: 'Grade / GPA (optional)',
        edu_deg_sug: 'Pick degree:',
        edu_uni_sug: 'Egyptian universities:',
        edu_date_sug: 'Dates:',
        edu_grade_sug: 'Grade:',
        edu_empty: 'No education entry yet — click below to add one.',
        proj_card: 'Project #',
        proj_name: 'Project name',
        proj_stack: 'Tools / Stack (optional)',
        proj_link: 'Link (optional)',
        proj_dates: 'Dates (optional)',
        proj_bullets: 'Short description (one per line)',
        skill_card: 'Skill group #',
        skill_cat: 'Category (e.g. Core Skills)',
        skill_items: 'Skills (comma-separated)',
        r_name: 'Name', r_contact: 'Contact', r_summary: 'Summary', r_edu: 'Education', r_skills: 'Skills',
        err_name: 'Please enter your full name in English first.',
        err_contact: 'Please enter at least a phone number or email address.',
        err_arabic: 'Arabic text detected in CV fields. Please switch it to English before submitting.',
        jump_name: 'Enter name now',
        jump_contact: 'Enter contact info',
        confirm_replace: 'You already have content in summary, experience, or skills. Replace them with this field starter? (Your personal contact details stay untouched.)',
        toast_quickfill: 'Applied "{track}" starter! Enter your name, phone, and email now, then customize any line.',
        toast_skills_added: 'Added core skills for "{track}".',
      }
    };

    const EMPTY_CV = { fullName:'', title:'', email:'', phone:'', location:'', links:'', summary:'', experience:[], projects:[], education:[], skills:[], certifications:[], languages:'' };
    let lang = localStorage.getItem('seerty_lang') === 'en' ? 'en' : 'ar';
    let tpl = '${initialTpl}';
    let userPickedTpl = new URLSearchParams(location.search).has('tpl');
    let selectedTrack = 'fresh';
    let currentStep = 1;
    let showAllMode = false;
    let cv = clone(EMPTY_CV);
    let photoBase64 = null;
    let photoMime = null;
    let photoChanged = false;
    let hasArabic = false;
    let toastTimer = 0;

    // Non-PII Studio Telemetry Tracker (never sends CV text or contact details)
    const SID_KEY = 'seerty_sid';
    function getOrCreateSid() {
      try {
        let existing = sessionStorage.getItem(SID_KEY);
        if (existing && /^[A-Za-z0-9_-]{12,48}$/.test(existing)) return existing;
        const arr = new Uint8Array(16);
        crypto.getRandomValues(arr);
        existing = Array.from(arr).map((b) => b.toString(16).padStart(2, '0')).join('');
        sessionStorage.setItem(SID_KEY, existing);
        return existing;
      } catch {
        return 's' + Date.now().toString(36) + Math.floor(Math.random() * 1e8).toString(36);
      }
    }
    const TEL = {
      sessionId: getOrCreateSid(),
      startedAt: Date.now(),
      entryTemplate: tpl,
      templatesTried: new Set([tpl]),
      usedQuickFill: false,
      startedBlank: false,
      usedTranslit: false,
      usedSuggestions: false,
      uploadedPhoto: false,
      openedPreview: false,
      hitArabicError: false,
      hitOverflowWarn: false,
      maxStep: 1,
      interactionCount: 0,
      submitted: false,
    };
    let telTimer = 0;
    function buildTelemetryPayload() {
      const comp = getCompletion();
      const completionScore = [comp[2], comp[3], comp[4], comp[5], comp[6]].filter(Boolean).length;
      const enteredPersonalInfo = Boolean((cv.fullName || '').trim() || (cv.email || '').trim() || (cv.phone || '').trim());
      const theme = resolveTheme(tpl, cv.style);
      return {
        sessionId: TEL.sessionId,
        durationSec: Math.max(0, Math.round((Date.now() - TEL.startedAt) / 1000)),
        uiLang: lang,
        referrer: document.referrer || '',
        entryTemplate: TEL.entryTemplate,
        currentTemplate: tpl,
        templatesTried: Array.from(TEL.templatesTried),
        accentPicked: (cv.style && cv.style.accent) ? cv.style.accent : 'default',
        fontPicked: theme.fontId || 'default',
        careerTrack: selectedTrack,
        usedQuickFill: TEL.usedQuickFill,
        startedBlank: TEL.startedBlank,
        usedTranslit: TEL.usedTranslit,
        usedSuggestions: TEL.usedSuggestions,
        uploadedPhoto: TEL.uploadedPhoto || Boolean(photoBase64),
        openedPreview: TEL.openedPreview,
        hitArabicError: TEL.hitArabicError,
        hitOverflowWarn: TEL.hitOverflowWarn,
        enteredPersonalInfo,
        isEditMode: Boolean(EDIT_ORDER_TOKEN),
        maxStep: TEL.maxStep,
        completionScore,
        interactionCount: TEL.interactionCount,
      };
    }
    function sendTelemetry(useBeacon) {
      if (TEL.submitted && !useBeacon) return;
      const body = JSON.stringify(buildTelemetryPayload());
      if (useBeacon && navigator.sendBeacon) {
        try {
          const blob = new Blob([body], { type: 'application/json' });
          navigator.sendBeacon('/api/telemetry/studio', blob);
          return;
        } catch {}
      }
      try {
        fetch('/api/telemetry/studio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: Boolean(useBeacon),
        }).catch(() => {});
      } catch {}
    }
    function trackStudio(flag, bumpCount) {
      if (flag && flag in TEL) TEL[flag] = true;
      if (bumpCount !== false) TEL.interactionCount++;
      if (telTimer) clearTimeout(telTimer);
      telTimer = setTimeout(() => sendTelemetry(false), 2500);
    }
    function syncPausedUi() {
      const paused = !SERVICE_CFG.acceptingOrders && !EDIT_ORDER_TOKEN;
      const notice = document.getElementById('pausedNotice');
      if (notice) {
        if (paused) {
          notice.textContent = lang === 'ar' ? SERVICE_CFG.pausedMessageAr : SERVICE_CFG.pausedMessageEn;
          notice.style.display = 'block';
        } else {
          notice.style.display = 'none';
        }
      }
      const blocked = hasArabic || paused;
      const btn = document.getElementById('submitBtn');
      const mobBtn = document.getElementById('mobileSubmitBtn');
      if (btn) btn.disabled = blocked;
      if (mobBtn) mobBtn.disabled = blocked;
    }

    function clone(v) { return JSON.parse(JSON.stringify(v)); }
    function esc(s) {
      return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
    }
    function getTrack(id) {
      return SUG.tracks.find((t) => t.id === (id || selectedTrack)) || SUG.tracks[0];
    }
    function normalizeArabicDigits(str) {
      return String(str || '')
        .replace(/[\\u0660-\\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[\\u06F0-\\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
    }
    function normalizeInputDigits(el) {
      if (!el || typeof el.value !== 'string') return '';
      const next = normalizeArabicDigits(el.value);
      if (next !== el.value) {
        const start = el.selectionStart;
        const end = el.selectionEnd;
        el.value = next;
        try {
          if (start !== null && end !== null) el.setSelectionRange(start, end);
        } catch {}
      }
      return el.value;
    }
    function inferTrackFromCv(dataCv) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.track && SUG.tracks.some((t) => t.id === parsed.track)) {
            const pTitle = String((parsed.cv && parsed.cv.title) || '').trim().toLowerCase();
            const dTitle = String((dataCv && dataCv.title) || '').trim().toLowerCase();
            if (!dTitle || !pTitle || pTitle === dTitle) return parsed.track;
          }
        }
      } catch {}
      const title = String((dataCv && dataCv.title) || '').trim().toLowerCase();
      if (title) {
        for (const tr of SUG.tracks) {
          if ((tr.defaultRole || '').toLowerCase() === title) return tr.id;
          if ((tr.titles || []).some((ti) => (ti.en || '').toLowerCase() === title)) return tr.id;
        }
      }
      const cats = new Set(((dataCv && dataCv.skills) || []).map((s) => String(s.category || '').trim().toLowerCase()).filter(Boolean));
      if (cats.size > 0) {
        let bestId = 'fresh';
        let bestScore = 0;
        for (const tr of SUG.tracks) {
          const score = (tr.skillGroups || []).filter((g) => cats.has(String(g.category || '').toLowerCase())).length;
          if (score > bestScore) { bestScore = score; bestId = tr.id; }
        }
        if (bestScore > 0) return bestId;
      }
      return 'fresh';
    }
    function fillRole(templateStr, track) {
      const role = (cv.title && cv.title.trim()) ? cv.title.trim() : track.defaultRole;
      return templateStr.replace(/\\{ROLE\\}/g, role);
    }
    function showToast(msg) {
      const el = document.getElementById('statusToast');
      el.textContent = msg;
      el.style.display = 'block';
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { el.style.display = 'none'; }, 6500);
    }

    // Arabic -> English transliteration helper (dictionary + phonetic fallback)
    const CHAR_MAP = {
      'أ':'a','إ':'e','آ':'a','ا':'a','ب':'b','ت':'t','ث':'th','ج':'g','ح':'h','خ':'kh',
      'د':'d','ذ':'z','ر':'r','ز':'z','س':'s','ش':'sh','ص':'s','ض':'d','ط':'t','ظ':'z',
      'ع':'a','غ':'gh','ف':'f','ق':'k','ك':'k','ل':'l','م':'m','ن':'n','ه':'h','ة':'a',
      'و':'o','ؤ':'o','ي':'y','ى':'a','ئ':'e','ء':''
    };
    function normalizeArToken(tok) {
      return tok.replace(/[\\u064B-\\u065F\\u0670\\u0640]/g, '').trim();
    }
    function titleCase(str) {
      return str.replace(/\\b([a-z])/g, (m) => m.toUpperCase());
    }
    function transliterateArabicName(input) {
      const cleaned = normalizeArToken(input);
      if (!cleaned || !AR_RE.test(cleaned)) return '';
      const rawTokens = cleaned.split(/\\s+/).filter(Boolean);
      const out = [];
      for (let i = 0; i < rawTokens.length; i++) {
        const cur = rawTokens[i];
        const next = rawTokens[i + 1] || '';
        const pairKey = cur + next;
        if (next && SUG.arabicNameMap[pairKey]) {
          out.push(SUG.arabicNameMap[pairKey]);
          i++;
          continue;
        }
        if (SUG.arabicNameMap[cur]) {
          out.push(SUG.arabicNameMap[cur]);
          continue;
        }
        if (!AR_RE.test(cur)) {
          out.push(cur);
          continue;
        }
        // Fallback: strip leading ال -> El- if remaining maps cleanly or transliterate
        let word = cur;
        let prefix = '';
        if (word.length > 3 && word.startsWith('ال')) {
          prefix = 'El-';
          word = word.slice(2);
          if (SUG.arabicNameMap[word]) {
            out.push(prefix + SUG.arabicNameMap[word]);
            continue;
          }
        }
        let latin = '';
        for (let j = 0; j < word.length; j++) {
          const ch = word[j];
          latin += (CHAR_MAP[ch] !== undefined ? CHAR_MAP[ch] : ch);
        }
        latin = latin.replace(/[^A-Za-z-]/g, '');
        if (latin) out.push(prefix + titleCase(latin));
      }
      return out.join(' ').trim();
    }
    function updateNameTranslit() {
      const val = document.getElementById('f_fullName').value || '';
      const bar = document.getElementById('nameTranslitBar');
      const sugEl = document.getElementById('translitSuggestion');
      if (AR_RE.test(val)) {
        const suggestion = transliterateArabicName(val);
        if (suggestion) {
          sugEl.textContent = suggestion;
          bar.classList.add('show');
          return;
        }
      }
      bar.classList.remove('show');
    }

    function cleanLinksValue(raw) {
      return (raw || '')
        .split(/[|\\n]+/)
        .map((s) => s.trim().replace(/^https?:\\/\\//i, '').replace(/^www\\./i, '').replace(/\\/+$/, ''))
        .filter(Boolean)
        .join(' | ');
    }

    function isCvEmpty(c) {
      return !(
        (c.fullName && c.fullName.trim()) ||
        (c.title && c.title.trim()) ||
        (c.email && c.email.trim()) ||
        (c.phone && c.phone.trim()) ||
        (c.location && c.location.trim()) ||
        (c.links && c.links.trim()) ||
        (c.summary && c.summary.trim()) ||
        (c.languages && c.languages.trim()) ||
        (c.certifications && c.certifications.length) ||
        (c.experience && c.experience.length) ||
        (c.projects && c.projects.length) ||
        (c.education && c.education.length) ||
        (c.skills && c.skills.length)
      );
    }

    // Stepper state & completion
    function getCompletion() {
      const s2 = Boolean((cv.fullName || '').trim() && ((cv.email || '').trim() || (cv.phone || '').trim()));
      const s3 = Boolean((cv.summary || '').trim());
      const s4 = Boolean((cv.experience || []).some((e) => (e.role || '').trim() || (e.bullets || []).length));
      const s5 = Boolean((cv.education || []).some((ed) => (ed.school || '').trim() || (ed.degree || '').trim()));
      const s6 = Boolean((cv.skills || []).some((s) => (s.items || '').trim()) || (cv.languages || '').trim());
      return { 1: !isCvEmpty(cv), 2: s2, 3: s3, 4: s4, 5: s5, 6: s6 };
    }

    function renderStepper() {
      const d = UI_DICT[lang];
      const comp = getCompletion();
      const doneCore = [comp[2], comp[3], comp[4], comp[5], comp[6]].filter(Boolean).length;
      document.getElementById('progressLabel').textContent = d.progress_tpl.replace('{done}', String(doneCore));
      document.getElementById('progressFill').style.width = Math.round((doneCore / 5) * 100) + '%';

      const pills = document.getElementById('stepPills');
      pills.innerHTML = d.steps.map((label, idx) => {
        const num = idx + 1;
        const cls = 'step-pill' + (currentStep === num && !showAllMode ? ' active' : (comp[num] ? ' done' : ''));
        const chk = comp[num] && !(currentStep === num && !showAllMode) ? '<span class="pill-check">✓</span>' : '';
        return '<button class="' + cls + '" type="button" data-step-tab="' + num + '">' + chk + esc(label) + '</button>';
      }).join('');

      pills.querySelectorAll('[data-step-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const n = Number(btn.getAttribute('data-step-tab'));
          if (showAllMode) {
            const card = document.querySelector('.ed-card[data-step="' + n + '"]');
            card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            goToStep(n, true);
          }
        });
      });

      document.getElementById('workspace').setAttribute('data-mode', showAllMode ? 'all' : 'step');
      document.getElementById('modeToggleBtn').textContent = showAllMode ? d.mode_step : d.mode_all;
      document.querySelectorAll('.ed-card[data-step]').forEach((card) => {
        card.classList.toggle('is-current', Number(card.getAttribute('data-step')) === currentStep);
      });
    }

    function goToStep(stepNum, shouldScroll) {
      currentStep = Math.max(1, Math.min(6, stepNum));
      TEL.maxStep = Math.max(TEL.maxStep, currentStep);
      trackStudio(null, false);
      if (showAllMode) {
        const card = document.querySelector('.ed-card[data-step="' + currentStep + '"]');
        card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        renderStepper();
        if (shouldScroll) {
          document.querySelector('.stepper-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
      fitA4();
    }

    function switchMobileView(view) {
      document.getElementById('workspace').setAttribute('data-view', view);
      document.querySelectorAll('.mob-tab').forEach((x) => x.classList.toggle('active', x.getAttribute('data-view') === view));
      if (view === 'preview') {
        trackStudio('openedPreview', false);
        fitA4();
      }
    }

    function renderReadiness() {
      const d = UI_DICT[lang];
      const hasName = Boolean((cv.fullName || '').trim());
      const hasContact = Boolean((cv.email || '').trim() || (cv.phone || '').trim());
      const hasSummary = Boolean((cv.summary || '').trim());
      const hasEdu = Boolean((cv.education || []).some((ed) => (ed.school || '').trim() || (ed.degree || '').trim()));
      const hasSkills = Boolean((cv.skills || []).some((s) => (s.items || '').trim()));
      const items = [
        { ok: hasName, label: d.r_name },
        { ok: hasContact, label: d.r_contact },
        { ok: hasSummary, label: d.r_summary },
        { ok: hasEdu, label: d.r_edu },
        { ok: hasSkills, label: d.r_skills },
      ];
      document.getElementById('readinessRow').innerHTML = items.map((it) =>
        '<span class="ready-chip ' + (it.ok ? 'ok' : '') + '">' + (it.ok ? '✓ ' : '○ ') + esc(it.label) + '</span>'
      ).join('');
    }

    // Populate track mini selects & university datalist
    function renderTrackSelects() {
      const opts = SUG.tracks.map((t) =>
        '<option value="' + esc(t.id) + '"' + (t.id === selectedTrack ? ' selected' : '') + '>' + esc(lang === 'ar' ? t.arLabel : t.enLabel) + '</option>'
      ).join('');
      ['summaryTrackSelect', 'expTrackSelect', 'skillsTrackSelect'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = opts;
      });
      const dl = document.getElementById('uniDatalist');
      if (dl) {
        dl.innerHTML = SUG.universities.map((u) => '<option value="' + esc(u.en) + '">' + esc(u.ar) + '</option>').join('');
      }
    }

    function renderTrackGrid() {
      const grid = document.getElementById('trackGrid');
      grid.innerHTML = SUG.tracks.map((t) =>
        '<button class="track-card ' + (t.id === selectedTrack ? 'active' : '') + '" type="button" data-track-pick="' + esc(t.id) + '">' +
          '<strong>' + esc(lang === 'ar' ? t.arLabel : t.enLabel) + '</strong>' +
          '<span>' + esc(lang === 'ar' ? t.arDesc : t.enDesc) + '</span>' +
        '</button>'
      ).join('');
      grid.querySelectorAll('[data-track-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setSelectedTrack(btn.getAttribute('data-track-pick'));
        });
      });
    }

    function setSelectedTrack(trackId) {
      if (!SUG.tracks.some((t) => t.id === trackId)) return;
      selectedTrack = trackId;
      trackStudio(null);
      renderTrackGrid();
      renderTrackSelects();
      renderStaticSuggestions();
      renderDynamicEditors();
      saveDraft();
    }

    // Static suggestions (titles, cities, summaries, skills presets, languages, projects starters, certs)
    function renderStaticSuggestions() {
      const d = UI_DICT[lang];
      const track = getTrack();

      // Title chips
      const titleChips = document.getElementById('titleChips');
      const curTitle = (cv.title || '').trim().toLowerCase();
      titleChips.innerHTML = track.titles.map((item) =>
        '<button class="chip ' + (curTitle === item.en.toLowerCase() ? 'active' : '') + '" type="button" data-title-val="' + esc(item.en) + '">' +
          '<span class="chip-en">' + esc(item.en) + '</span>' +
          '<span class="chip-ar">' + esc(item.ar) + '</span>' +
        '</button>'
      ).join('');
      titleChips.querySelectorAll('[data-title-val]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const v = btn.getAttribute('data-title-val');
          cv.title = v;
          document.getElementById('f_title').value = v;
          titleChips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
          trackStudio('usedSuggestions');
          renderSummaryPresets();
          renderPreview();
        });
      });

      // City chips
      const cityChips = document.getElementById('cityChips');
      const curLoc = (cv.location || '').trim().toLowerCase();
      cityChips.innerHTML = SUG.cities.map((c) =>
        '<button class="chip chip-inline ' + (curLoc === c.en.toLowerCase() ? 'active' : '') + '" type="button" data-city-val="' + esc(c.en) + '">' +
          '<span>' + esc(lang === 'ar' ? c.ar : c.en) + '</span>' +
        '</button>'
      ).join('');
      cityChips.querySelectorAll('[data-city-val]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const v = btn.getAttribute('data-city-val');
          cv.location = v;
          document.getElementById('f_location').value = v;
          cityChips.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
          trackStudio('usedSuggestions');
          renderPreview();
        });
      });

      renderSummaryPresets();
      renderSkillPresetGroups();
      renderLanguagePresetChips();
      renderProjectStarterChips();
      renderCertPresetChips();
    }

    function renderSummaryPresets() {
      const d = UI_DICT[lang];
      const track = getTrack();
      const wrap = document.getElementById('summaryPresets');
      const curSum = (cv.summary || '').trim();
      wrap.innerHTML = track.summaries.map((s) => {
        const filled = fillRole(s.en, track);
        const isAct = curSum === filled;
        return '<button class="summary-card ' + (isAct ? 'active' : '') + '" type="button" data-summary-id="' + esc(s.id) + '">' +
          '<div class="summary-card-top"><span>' + esc(lang === 'ar' ? s.arTitle : s.enTitle) + '</span><span>' + esc(isAct ? d.selected_lbl : d.tap_to_use) + '</span></div>' +
          '<p class="summary-en">' + esc(filled) + '</p>' +
          '<p class="summary-ar">' + esc(d.meaning_lbl + s.arMeaning) + '</p>' +
        '</button>';
      }).join('');
      wrap.querySelectorAll('[data-summary-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sid = btn.getAttribute('data-summary-id');
          const preset = track.summaries.find((x) => x.id === sid);
          if (!preset) return;
          const text = fillRole(preset.en, track);
          cv.summary = text;
          document.getElementById('f_summary').value = text;
          trackStudio('usedSuggestions');
          renderSummaryPresets();
          renderPreview();
        });
      });
    }

    function parseSkillList(str) {
      return (str || '').split(',').map((s) => s.trim()).filter(Boolean);
    }

    function hasSkillInCategory(category, skill) {
      const target = skill.toLowerCase();
      return (cv.skills || []).some((g) => {
        if (g.category.toLowerCase() === category.toLowerCase()) {
          return parseSkillList(g.items).some((x) => x.toLowerCase() === target);
        }
        return false;
      });
    }

    function toggleSkillItem(category, skill) {
      let idx = (cv.skills || []).findIndex((g) => g.category.toLowerCase() === category.toLowerCase());
      if (idx === -1) {
        cv.skills.push({ category, items: skill });
      } else {
        const list = parseSkillList(cv.skills[idx].items);
        const pos = list.findIndex((x) => x.toLowerCase() === skill.toLowerCase());
        if (pos >= 0) list.splice(pos, 1);
        else list.push(skill);
        cv.skills[idx].items = list.join(', ');
      }
      trackStudio('usedSuggestions');
      renderSkillPresetGroups();
      renderSkillsEditor();
      renderPreview();
    }

    function renderSkillPresetGroups() {
      const track = getTrack();
      const wrap = document.getElementById('skillPresetGroups');
      wrap.innerHTML = track.skillGroups.map((g, gi) =>
        '<div>' +
          '<div class="sug-title" style="margin-bottom:5px">' + esc(lang === 'ar' ? g.arCat : g.category) + '</div>' +
          '<div class="chip-row">' +
            g.items.map((item) => {
              const active = hasSkillInCategory(g.category, item);
              const arText = (SUG.skillArMap && SUG.skillArMap[item]) || '';
              if (lang === 'ar' && arText) {
                return '<button class="chip ' + (active ? 'active' : '') + '" type="button" data-sk-gi="' + gi + '" data-sk-item="' + esc(item) + '">' +
                  '<span class="chip-en">' + (active ? '✓ ' : '+ ') + esc(item) + '</span>' +
                  '<span class="chip-ar">' + esc(arText) + '</span>' +
                '</button>';
              }
              return '<button class="chip chip-inline ' + (active ? 'active' : '') + '" type="button" data-sk-gi="' + gi + '" data-sk-item="' + esc(item) + '">' +
                '<span class="chip-en">' + (active ? '✓ ' : '+ ') + esc(item) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
        '</div>'
      ).join('');
      wrap.querySelectorAll('[data-sk-item]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const gi = Number(btn.getAttribute('data-sk-gi'));
          const grp = track.skillGroups[gi];
          if (!grp) return;
          toggleSkillItem(grp.category, btn.getAttribute('data-sk-item'));
        });
      });
    }

    function renderLanguagePresetChips() {
      const wrap = document.getElementById('langPresetChips');
      const cur = (cv.languages || '').trim();
      const presets = SUG.languagePresets.map((p) =>
        '<button class="chip chip-inline ' + (cur === p.en ? 'active' : '') + '" type="button" data-lang-preset="' + esc(p.en) + '">' +
          '<span>' + esc(lang === 'ar' ? p.ar : p.en) + '</span>' +
        '</button>'
      ).join('');
      const addons = SUG.languageAddons.map((a) => {
        const has = cur.toLowerCase().includes(a.en.split(' ')[0].toLowerCase());
        return '<button class="chip chip-inline ' + (has ? 'active' : '') + '" type="button" data-lang-addon="' + esc(a.en) + '">' +
          '<span>' + esc(lang === 'ar' ? a.ar : ('+ ' + a.en)) + '</span>' +
        '</button>';
      }).join('');
      wrap.innerHTML = presets + addons;
      wrap.querySelectorAll('[data-lang-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-lang-preset');
          cv.languages = val;
          document.getElementById('f_languages').value = val;
          renderLanguagePresetChips();
          renderPreview();
        });
      });
      wrap.querySelectorAll('[data-lang-addon]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const add = btn.getAttribute('data-lang-addon');
          const key = add.split(' ')[0].toLowerCase();
          let parts = (cv.languages || '').split(',').map((s) => s.trim()).filter(Boolean);
          const pos = parts.findIndex((p) => p.toLowerCase().includes(key));
          if (pos >= 0) parts.splice(pos, 1);
          else parts.push(add);
          cv.languages = parts.join(', ');
          document.getElementById('f_languages').value = cv.languages;
          renderLanguagePresetChips();
          renderPreview();
        });
      });
    }

    function renderProjectStarterChips() {
      const track = getTrack();
      const wrap = document.getElementById('projectStarterChips');
      wrap.innerHTML = track.projectExamples.map((p, idx) =>
        '<button class="chip chip-inline" type="button" data-proj-starter="' + idx + '">' +
          '<span>+ ' + esc(lang === 'ar' ? p.arTitle : p.enTitle) + '</span>' +
        '</button>'
      ).join('');
      wrap.querySelectorAll('[data-proj-starter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ex = track.projectExamples[Number(btn.getAttribute('data-proj-starter'))];
          if (!ex) return;
          cv.projects.push({ name: ex.name, stack: ex.stack, dates: ex.dates, link: '', bullets: clone(ex.bullets) });
          document.getElementById('projectsDrawer').open = true;
          renderProjectsEditor();
          renderPreview();
        });
      });
    }

    function renderCertPresetChips() {
      const track = getTrack();
      const wrap = document.getElementById('certPresetChips');
      const curList = (cv.certifications || []).map((x) => x.toLowerCase());
      wrap.innerHTML = track.certifications.map((c) => {
        const active = curList.includes(c.en.toLowerCase());
        return '<button class="chip ' + (active ? 'active' : '') + '" type="button" data-cert-val="' + esc(c.en) + '">' +
          '<span class="chip-en">' + (active ? '✓ ' : '+ ') + esc(c.en) + '</span>' +
          '<span class="chip-ar">' + esc(c.ar) + '</span>' +
        '</button>';
      }).join('');
      wrap.querySelectorAll('[data-cert-val]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.getAttribute('data-cert-val');
          const pos = (cv.certifications || []).findIndex((x) => x.toLowerCase() === val.toLowerCase());
          if (pos >= 0) cv.certifications.splice(pos, 1);
          else cv.certifications.push(val);
          document.getElementById('f_certs').value = cv.certifications.join('\\n');
          renderCertPresetChips();
          renderPreview();
        });
      });
    }

    // Dynamic editors
    function renderExperienceEditor() {
      const d = UI_DICT[lang];
      const track = getTrack();
      const expList = document.getElementById('expList');
      if (!(cv.experience || []).length) {
        expList.innerHTML = '<p class="ats-tip" style="padding:8px 2px">' + esc(d.exp_empty) + '</p>';
        return;
      }
      expList.innerHTML = (cv.experience || []).map((e, i) => {
        const curBullets = (e.bullets || []).map((b) => b.trim());
        const roleChipsHtml = track.experienceRoles.map((r) => {
          const isAct = (e.role || '').trim().toLowerCase() === r.en.toLowerCase();
          if (lang === 'ar') {
            return '<button class="chip ' + (isAct ? 'active' : '') + '" type="button" data-exp-role="' + i + '" data-val="' + esc(r.en) + '">' +
              '<span class="chip-en">' + esc(r.en) + '</span>' +
              '<span class="chip-ar">' + esc(r.ar) + '</span>' +
            '</button>';
          }
          return '<button class="chip chip-inline ' + (isAct ? 'active' : '') + '" type="button" data-exp-role="' + i + '" data-val="' + esc(r.en) + '">' +
            '<span class="chip-en">' + esc(r.en) + '</span>' +
          '</button>';
        }).join('');
        const dateChipsHtml = SUG.expDates.map((dt) => {
          const isAct = (e.dates || '').trim() === dt.en;
          const showBi = lang === 'ar' && dt.ar && dt.ar !== dt.en;
          return '<button class="chip ' + (showBi ? '' : 'chip-inline ') + (isAct ? 'active' : '') + '" type="button" data-exp-date="' + i + '" data-val="' + esc(dt.en) + '">' +
            '<span class="chip-en">' + esc(dt.en) + '</span>' +
            (showBi ? '<span class="chip-ar">' + esc(dt.ar) + '</span>' : '') +
          '</button>';
        }).join('');
        const bulletChipsHtml = track.experienceBullets.map((b, bi) => {
          const active = curBullets.includes(b.en);
          return '<button class="bullet-chip ' + (active ? 'active' : '') + '" type="button" data-exp-bi="' + i + '" data-b-idx="' + bi + '">' +
            '<span class="bullet-mark">' + (active ? '✓' : '+') + '</span>' +
            '<span class="bullet-en">' + esc(b.en) + '</span>' +
            '<span class="bullet-ar">' + esc(b.ar) + '</span>' +
          '</button>';
        }).join('');

        return '<div class="entry-box" data-exp-card="' + i + '">' +
          '<div class="entry-head"><span>' + esc(d.exp_card + (i + 1)) + '</span><button class="remove-btn" type="button" data-rm-exp="' + i + '">' + esc(d.rm_btn) + '</button></div>' +
          '<div class="two-col">' +
            '<div class="field"><label>' + esc(d.exp_role) + '</label><input type="text" data-exp="' + i + '" data-k="role" value="' + esc(e.role) + '" placeholder="e.g. Junior Accountant" /></div>' +
            '<div class="field"><label>' + esc(d.exp_dates) + '</label><input type="text" data-exp="' + i + '" data-k="dates" value="' + esc(e.dates) + '" placeholder="2024 - Present" /></div>' +
          '</div>' +
          '<div class="chip-row" aria-label="Role suggestions">' + roleChipsHtml + '</div>' +
          '<div class="chip-row" aria-label="Date suggestions">' + dateChipsHtml + '</div>' +
          '<div class="two-col">' +
            '<div class="field"><label>' + esc(d.exp_company) + '</label><input type="text" data-exp="' + i + '" data-k="company" value="' + esc(e.company) + '" placeholder="e.g. ABC Company" /></div>' +
            '<div class="field"><label>' + esc(d.exp_loc) + '</label><input type="text" data-exp="' + i + '" data-k="location" value="' + esc(e.location) + '" placeholder="Cairo, Egypt" /></div>' +
          '</div>' +
          '<div class="field"><label>' + esc(d.exp_bullets) + '</label><textarea data-exp="' + i + '" data-k="bullets" style="min-height:92px">' + esc((e.bullets || []).join('\\n')) + '</textarea></div>' +
          '<div class="sug-block">' +
            '<span class="sug-title">' + esc(d.exp_bullet_sug) + '</span>' +
            '<div class="bullet-list">' + bulletChipsHtml + '</div>' +
          '</div>' +
        '</div>';
      }).join('');

      expList.querySelectorAll('[data-exp]').forEach((el) => {
        el.addEventListener('input', () => {
          const i = Number(el.getAttribute('data-exp'));
          const k = el.getAttribute('data-k');
          const val = normalizeInputDigits(el);
          if (k === 'bullets') {
            cv.experience[i].bullets = val.split('\\n').map((s) => s.trim()).filter(Boolean);
            syncExpBulletActiveStates(i);
          } else {
            cv.experience[i][k] = val;
          }
          renderPreview();
        });
      });
      expList.querySelectorAll('[data-exp-role]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-exp-role'));
          const val = btn.getAttribute('data-val');
          cv.experience[i].role = val;
          const inp = expList.querySelector('input[data-exp="' + i + '"][data-k="role"]');
          if (inp) inp.value = val;
          expList.querySelectorAll('[data-exp-role="' + i + '"]').forEach((c) => c.classList.toggle('active', c === btn));
          renderPreview();
        });
      });
      expList.querySelectorAll('[data-exp-date]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-exp-date'));
          const val = btn.getAttribute('data-val');
          cv.experience[i].dates = val;
          const inp = expList.querySelector('input[data-exp="' + i + '"][data-k="dates"]');
          if (inp) inp.value = val;
          expList.querySelectorAll('[data-exp-date="' + i + '"]').forEach((c) => c.classList.toggle('active', c === btn));
          renderPreview();
        });
      });
      expList.querySelectorAll('[data-exp-bi]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-exp-bi'));
          const bi = Number(btn.getAttribute('data-b-idx'));
          const bulletObj = track.experienceBullets[bi];
          if (!bulletObj) return;
          const list = cv.experience[i].bullets || [];
          const pos = list.findIndex((x) => x.trim() === bulletObj.en);
          if (pos >= 0) list.splice(pos, 1);
          else list.push(bulletObj.en);
          cv.experience[i].bullets = list;
          const ta = expList.querySelector('textarea[data-exp="' + i + '"][data-k="bullets"]');
          if (ta) ta.value = list.join('\\n');
          syncExpBulletActiveStates(i);
          trackStudio('usedSuggestions');
          renderPreview();
        });
      });
      expList.querySelectorAll('[data-rm-exp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cv.experience.splice(Number(btn.getAttribute('data-rm-exp')), 1);
          renderExperienceEditor();
          renderPreview();
        });
      });
    }

    function syncExpBulletActiveStates(expIdx) {
      const track = getTrack();
      const cur = (cv.experience[expIdx]?.bullets || []).map((b) => b.trim());
      document.querySelectorAll('[data-exp-bi="' + expIdx + '"]').forEach((btn) => {
        const bi = Number(btn.getAttribute('data-b-idx'));
        const bObj = track.experienceBullets[bi];
        const act = Boolean(bObj && cur.includes(bObj.en));
        btn.classList.toggle('active', act);
        const mk = btn.querySelector('.bullet-mark');
        if (mk) mk.textContent = act ? '✓' : '+';
      });
    }

    function renderProjectsEditor() {
      const d = UI_DICT[lang];
      const projList = document.getElementById('projList');
      projList.innerHTML = (cv.projects || []).map((p, i) => '<div class="entry-box">' +
        '<div class="entry-head"><span>' + esc(d.proj_card + (i + 1)) + '</span><button class="remove-btn" type="button" data-rm-proj="' + i + '">' + esc(d.rm_btn) + '</button></div>' +
        '<div class="two-col">' +
          '<div class="field"><label>' + esc(d.proj_name) + '</label><input type="text" data-proj="' + i + '" data-k="name" value="' + esc(p.name) + '" /></div>' +
          '<div class="field"><label>' + esc(d.proj_stack) + '</label><input type="text" data-proj="' + i + '" data-k="stack" value="' + esc(p.stack) + '" /></div>' +
        '</div>' +
        '<div class="two-col">' +
          '<div class="field"><label>' + esc(d.proj_link) + '</label><input type="text" data-proj="' + i + '" data-k="link" value="' + esc(p.link) + '" /></div>' +
          '<div class="field"><label>' + esc(d.proj_dates) + '</label><input type="text" data-proj="' + i + '" data-k="dates" value="' + esc(p.dates) + '" /></div>' +
        '</div>' +
        '<div class="field"><label>' + esc(d.proj_bullets) + '</label><textarea style="min-height:62px" data-proj="' + i + '" data-k="bullets">' + esc((p.bullets || []).join('\\n')) + '</textarea></div>' +
      '</div>').join('');

      projList.querySelectorAll('[data-proj]').forEach((el) => {
        el.addEventListener('input', () => {
          const i = Number(el.getAttribute('data-proj'));
          const k = el.getAttribute('data-k');
          const val = normalizeInputDigits(el);
          if (k === 'bullets') {
            cv.projects[i].bullets = val.split('\\n').map((s) => s.trim()).filter(Boolean);
          } else {
            cv.projects[i][k] = val;
          }
          renderPreview();
        });
      });
      projList.querySelectorAll('[data-rm-proj]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cv.projects.splice(Number(btn.getAttribute('data-rm-proj')), 1);
          renderProjectsEditor();
          renderPreview();
        });
      });
    }

    function renderEducationEditor() {
      const d = UI_DICT[lang];
      const eduList = document.getElementById('eduList');
      if (!(cv.education || []).length) {
        eduList.innerHTML = '<p class="ats-tip" style="padding:8px 2px">' + esc(d.edu_empty) + '</p>';
        return;
      }
      eduList.innerHTML = (cv.education || []).map((ed, i) => {
        const degChips = SUG.degrees.map((dg) =>
          '<button class="chip chip-inline ' + ((ed.degree || '').trim() === dg.en ? 'active' : '') + '" type="button" data-edu-deg="' + i + '" data-val="' + esc(dg.en) + '">' +
            '<span>' + esc(lang === 'ar' ? dg.ar : dg.en) + '</span>' +
          '</button>'
        ).join('');
        const uniChips = SUG.universities.map((u) =>
          '<button class="chip chip-inline ' + ((ed.school || '').trim() === u.en ? 'active' : '') + '" type="button" data-edu-uni="' + i + '" data-val="' + esc(u.en) + '">' +
            '<span>' + esc(lang === 'ar' ? u.ar : u.en) + '</span>' +
          '</button>'
        ).join('');
        const dtChips = SUG.eduDates.map((dt) => {
          const isAct = (ed.dates || '').trim() === dt.en;
          const showBi = lang === 'ar' && dt.ar && dt.ar !== dt.en;
          return '<button class="chip ' + (showBi ? '' : 'chip-inline ') + (isAct ? 'active' : '') + '" type="button" data-edu-dt="' + i + '" data-val="' + esc(dt.en) + '">' +
            '<span class="chip-en">' + esc(dt.en) + '</span>' +
            (showBi ? '<span class="chip-ar">' + esc(dt.ar) + '</span>' : '') +
          '</button>';
        }).join('');
        const grChips = SUG.grades.map((gr) =>
          '<button class="chip chip-inline ' + ((ed.details || '').trim() === gr.en ? 'active' : '') + '" type="button" data-edu-gr="' + i + '" data-val="' + esc(gr.en) + '">' +
            '<span>' + esc(lang === 'ar' ? gr.ar : gr.en) + '</span>' +
          '</button>'
        ).join('');

        return '<div class="entry-box">' +
          '<div class="entry-head"><span>' + esc(d.edu_card + (i + 1)) + '</span><button class="remove-btn" type="button" data-rm-edu="' + i + '">' + esc(d.rm_btn) + '</button></div>' +
          '<div class="field"><label>' + esc(d.edu_degree) + '</label><input type="text" data-edu="' + i + '" data-k="degree" value="' + esc(ed.degree) + '" placeholder="Bachelor of Commerce (B.Com.)" /></div>' +
          '<div class="sug-block"><span class="sug-title">' + esc(d.edu_deg_sug) + '</span><div class="chip-row">' + degChips + '</div></div>' +
          '<div class="two-col">' +
            '<div class="field"><label>' + esc(d.edu_school) + '</label><input type="text" list="uniDatalist" data-edu="' + i + '" data-k="school" value="' + esc(ed.school) + '" placeholder="Cairo University" /></div>' +
            '<div class="field"><label>' + esc(d.edu_dates) + '</label><input type="text" data-edu="' + i + '" data-k="dates" value="' + esc(ed.dates) + '" placeholder="2020 - 2024" /></div>' +
          '</div>' +
          '<div class="sug-block"><span class="sug-title">' + esc(d.edu_uni_sug) + '</span><div class="chip-row">' + uniChips + '</div></div>' +
          '<div class="chip-row" aria-label="Graduation date suggestions">' + dtChips + '</div>' +
          '<div class="two-col">' +
            '<div class="field"><label>' + esc(d.edu_details) + '</label><input type="text" data-edu="' + i + '" data-k="details" value="' + esc(ed.details) + '" placeholder="Grade: Very Good" /></div>' +
            '<div class="field"><label>' + esc(d.edu_loc) + '</label><input type="text" data-edu="' + i + '" data-k="location" value="' + esc(ed.location) + '" placeholder="Cairo, Egypt" /></div>' +
          '</div>' +
          '<div class="chip-row" aria-label="Grade suggestions">' + grChips + '</div>' +
        '</div>';
      }).join('');

      eduList.querySelectorAll('[data-edu]').forEach((el) => {
        el.addEventListener('input', () => {
          const i = Number(el.getAttribute('data-edu'));
          const k = el.getAttribute('data-k');
          cv.education[i][k] = normalizeInputDigits(el);
          renderPreview();
        });
      });

      function bindEduChip(attr, key) {
        eduList.querySelectorAll('[' + attr + ']').forEach((btn) => {
          btn.addEventListener('click', () => {
            const i = Number(btn.getAttribute(attr));
            const val = btn.getAttribute('data-val');
            cv.education[i][key] = val;
            const inp = eduList.querySelector('input[data-edu="' + i + '"][data-k="' + key + '"]');
            if (inp) inp.value = val;
            eduList.querySelectorAll('[' + attr + '="' + i + '"]').forEach((c) => c.classList.toggle('active', c === btn));
            trackStudio('usedSuggestions');
            renderPreview();
          });
        });
      }
      bindEduChip('data-edu-deg', 'degree');
      bindEduChip('data-edu-uni', 'school');
      bindEduChip('data-edu-dt', 'dates');
      bindEduChip('data-edu-gr', 'details');

      eduList.querySelectorAll('[data-rm-edu]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cv.education.splice(Number(btn.getAttribute('data-rm-edu')), 1);
          renderEducationEditor();
          renderPreview();
        });
      });
    }

    function renderSkillsEditor() {
      const d = UI_DICT[lang];
      const skillsList = document.getElementById('skillsList');
      skillsList.innerHTML = (cv.skills || []).map((s, i) => '<div class="entry-box">' +
        '<div class="entry-head"><span>' + esc(d.skill_card + (i + 1)) + '</span><button class="remove-btn" type="button" data-rm-skill="' + i + '">' + esc(d.rm_btn) + '</button></div>' +
        '<div class="two-col">' +
          '<div class="field"><label>' + esc(d.skill_cat) + '</label><input type="text" data-skill="' + i + '" data-k="category" value="' + esc(s.category) + '" placeholder="Core Skills" /></div>' +
          '<div class="field"><label>' + esc(d.skill_items) + '</label><input type="text" data-skill="' + i + '" data-k="items" value="' + esc(s.items) + '" /></div>' +
        '</div>' +
      '</div>').join('');

      skillsList.querySelectorAll('[data-skill]').forEach((el) => {
        el.addEventListener('input', () => {
          const i = Number(el.getAttribute('data-skill'));
          const k = el.getAttribute('data-k');
          cv.skills[i][k] = normalizeInputDigits(el);
          renderSkillPresetGroups();
          renderPreview();
        });
      });
      skillsList.querySelectorAll('[data-rm-skill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cv.skills.splice(Number(btn.getAttribute('data-rm-skill')), 1);
          renderSkillsEditor();
          renderSkillPresetGroups();
          renderPreview();
        });
      });
    }

    function renderDynamicEditors() {
      renderExperienceEditor();
      renderProjectsEditor();
      renderEducationEditor();
      renderSkillsEditor();
    }

    function applyLang() {
      const d = UI_DICT[lang];
      document.documentElement.lang = lang;
      document.documentElement.dir = d.dir;
      document.getElementById('langBtn').textContent = d.btn;
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const k = el.getAttribute('data-i18n');
        if (d[k]) el.textContent = d[k];
      });
      if (EDIT_ORDER_TOKEN) {
        document.getElementById('submitBtn').textContent = d.save_order;
        const mobBtn = document.getElementById('mobileSubmitBtn');
        if (mobBtn) mobBtn.textContent = d.save_order;
      }
      renderTrackGrid();
      renderTrackSelects();
      renderStaticSuggestions();
      renderDynamicEditors();
      renderChecks();
      renderThemeBar();
      renderReadiness();
      renderStepper();
      syncPausedUi();
      fitA4();
    }

    function buildContactLine(src) {
      return [src.location, src.phone, src.email].map((s) => (s || '').trim()).filter(Boolean).join('  |  ');
    }
    function parseLinksArr(raw) {
      return (raw || '').split(/[|\\n]+/).map((s) => s.trim()).filter(Boolean);
    }
    function buildLinksLine(src) {
      return parseLinksArr(src.links).join('  |  ');
    }

    function resolveTheme(activeTpl, styleCfg) {
      const defAcc = THEME_CFG.defaultAccent[activeTpl] || 'ink';
      const accId = (styleCfg && THEME_CFG.accentIds.includes(styleCfg.accent)) ? styleCfg.accent : defAcc;
      const fontId = (styleCfg && THEME_CFG.fontIds.includes(styleCfg.font)) ? styleCfg.font : 'default';
      return {
        accentId: accId,
        palette: THEME_CFG.palettes[accId] || THEME_CFG.palettes.ink,
        fontId,
      };
    }

    function renderThemeBar() {
      const d = UI_DICT[lang];
      const theme = resolveTheme(tpl, cv.style);
      const swatchWrap = document.getElementById('accentSwatches');
      swatchWrap.innerHTML = THEME_CFG.accentIds.map((id) => {
        const pal = THEME_CFG.palettes[id];
        const act = theme.accentId === id;
        const lbl = lang === 'ar' ? pal.ar : pal.en;
        return '<button class="swatch-btn ' + (act ? 'active' : '') + '" type="button" data-accent-pick="' + esc(id) + '" style="background:' + esc(pal.hex) + '" title="' + esc(lbl) + '" aria-label="' + esc(lbl) + '" aria-pressed="' + (act ? 'true' : 'false') + '"></button>';
      }).join('');
      swatchWrap.querySelectorAll('[data-accent-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = btn.getAttribute('data-accent-pick');
          const defAcc = THEME_CFG.defaultAccent[tpl] || 'ink';
          if (!cv.style) cv.style = {};
          if (picked === defAcc) {
            delete cv.style.accent;
            if (!cv.style.font || cv.style.font === 'default') delete cv.style;
          } else {
            cv.style.accent = picked;
          }
          trackStudio(null);
          renderThemeBar();
          renderPreview();
        });
      });

      const fontWrap = document.getElementById('fontPills');
      const shortMap = {
        default: d.font_default,
        serif: d.font_serif,
        sans: d.font_sans,
        hybrid: d.font_hybrid,
      };
      fontWrap.innerHTML = THEME_CFG.fontIds.map((fid) => {
        const act = theme.fontId === fid;
        return '<button class="font-pill ' + (act ? 'active' : '') + '" type="button" data-font-pick="' + esc(fid) + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(shortMap[fid] || fid) + '</button>';
      }).join('');
      fontWrap.querySelectorAll('[data-font-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const fid = btn.getAttribute('data-font-pick');
          if (!cv.style) cv.style = {};
          if (fid === 'default') {
            delete cv.style.font;
            if (!cv.style.accent) delete cv.style;
          } else {
            cv.style.font = fid;
          }
          trackStudio(null);
          renderThemeBar();
          renderPreview();
        });
      });

      const hasOverride = Boolean(cv.style && (cv.style.accent || (cv.style.font && cv.style.font !== 'default')));
      document.getElementById('resetThemeBtn').style.display = hasOverride ? 'inline-block' : 'none';
    }

    function renderCvMarkup() {
      const showingSample = !EDIT_ORDER_TOKEN && isCvEmpty(cv) && !photoBase64;
      const src = showingSample ? DEFAULT_CV : cv;
      document.getElementById('sampleNotice').style.display = showingSample ? 'block' : 'none';

      const theme = resolveTheme(tpl, cv.style);
      const styleAttr = '--cv-accent:' + theme.palette.hex + ';--cv-soft:' + theme.palette.softHex + ';--cv-rule:' + theme.palette.borderHex + ';';
      const fontCls = theme.fontId !== 'default' ? (' cv-font-' + theme.fontId) : '';

      const contact = buildContactLine(src);
      const links = buildLinksLine(src);
      const photoUrl = photoBase64 && photoMime ? ('data:' + photoMime + ';base64,' + photoBase64) : null;
      const photoHtml = photoUrl ? '<img class="cv-photo" src="' + esc(photoUrl) + '" alt="Profile photo" />' : '';
      const textBlock = '<div class="cv-header-text">' +
        '<h1 class="cv-name">' + esc(src.fullName || 'Your Name') + '</h1>' +
        (src.title ? '<p class="cv-role-line">' + esc(src.title) + '</p>' : '') +
        (contact ? '<p class="cv-contact">' + esc(contact) + '</p>' : '') +
        (links ? '<p class="cv-contact cv-links">' + esc(links) + '</p>' : '') +
      '</div>';

      let header = '';
      if (tpl === 'executive') {
        header = '<header class="cv-header"><div class="cv-header-inner">' + textBlock + photoHtml + '</div></header>';
      } else if (tpl === 'swiss') {
        const stackLines = [src.location, src.phone, src.email].concat(parseLinksArr(src.links)).map((s) => (s || '').trim()).filter(Boolean);
        header = '<header class="cv-header"><div class="cv-header-inner">' +
          '<div class="cv-swiss-left">' + photoHtml +
            '<div class="cv-header-text">' +
              '<h1 class="cv-name">' + esc(src.fullName || 'Your Name') + '</h1>' +
              (src.title ? '<p class="cv-role-line">' + esc(src.title) + '</p>' : '') +
            '</div>' +
          '</div>' +
          (stackLines.length ? '<div class="cv-contact-stack">' + stackLines.map((line) => '<p class="cv-contact">' + esc(line) + '</p>').join('') + '</div>' : '') +
        '</div></header>';
      } else if (tpl === 'modern') {
        header = '<header class="cv-header"><div class="cv-header-inner">' + textBlock + photoHtml + '</div></header>';
      } else {
        header = '<header class="cv-header"><div class="cv-header-inner">' + photoHtml + textBlock + '</div></header>';
      }

      const summary = src.summary ? '<section class="cv-sec"><h2 class="cv-sec-title">Summary</h2><p class="cv-summary">' + esc(src.summary) + '</p></section>' : '';
      const exp = (src.experience || []).length ? '<section class="cv-sec"><h2 class="cv-sec-title">Experience</h2>' +
        src.experience.map((e) => '<div class="cv-entry">' +
          '<div class="cv-row-top"><span class="cv-entry-title">' + esc(e.role) + '</span>' + (e.dates ? '<span class="cv-date">' + esc(e.dates) + '</span>' : '') + '</div>' +
          (e.company || e.location ? '<div class="cv-entry-org">' + esc([e.company, e.location].filter(Boolean).join(' — ')) + '</div>' : '') +
          (e.bullets && e.bullets.length ? '<ul class="cv-bullets">' + e.bullets.map((b) => '<li>' + esc(b) + '</li>').join('') + '</ul>' : '') +
        '</div>').join('') + '</section>' : '';

      const proj = (src.projects || []).length ? '<section class="cv-sec"><h2 class="cv-sec-title">Projects</h2>' +
        src.projects.map((p) => '<div class="cv-entry">' +
          '<div class="cv-row-top"><span class="cv-entry-title">' + esc(p.name) + (p.stack ? ' <span class="cv-stack">| ' + esc(p.stack) + '</span>' : '') + '</span>' +
          ((p.dates || p.link) ? '<span class="cv-date">' + esc(p.dates || p.link) + '</span>' : '') + '</div>' +
          (p.dates && p.link ? '<div class="cv-entry-org">' + esc(p.link) + '</div>' : '') +
          (p.bullets && p.bullets.length ? '<ul class="cv-bullets">' + p.bullets.map((b) => '<li>' + esc(b) + '</li>').join('') + '</ul>' : '') +
        '</div>').join('') + '</section>' : '';

      const edu = (src.education || []).length ? '<section class="cv-sec"><h2 class="cv-sec-title">Education</h2>' +
        src.education.map((ed) => '<div class="cv-entry">' +
          '<div class="cv-row-top"><span class="cv-entry-title">' + esc(ed.school) + '</span>' + (ed.dates ? '<span class="cv-date">' + esc(ed.dates) + '</span>' : '') + '</div>' +
          '<div class="cv-entry-org">' + esc([ed.degree, ed.location].filter(Boolean).join(' — ')) + '</div>' +
          (ed.details ? '<p class="cv-summary">' + esc(ed.details) + '</p>' : '') +
        '</div>').join('') + '</section>' : '';

      const skills = (src.skills || []).length ? '<section class="cv-sec"><h2 class="cv-sec-title">Skills</h2><div class="cv-skills-list">' +
        src.skills.map((s) => '<p class="cv-skill-row">' + (s.category ? '<strong>' + esc(s.category) + ':</strong> ' : '') + esc(s.items) + '</p>').join('') +
      '</div></section>' : '';

      const certs = (src.certifications || []).filter(Boolean);
      const extra = (certs.length || src.languages) ? '<section class="cv-sec"><h2 class="cv-sec-title">' +
        (certs.length && src.languages ? 'Certifications & Languages' : certs.length ? 'Certifications' : 'Languages') + '</h2>' +
        (certs.length ? '<ul class="cv-bullets">' + certs.map((c) => '<li>' + esc(c) + '</li>').join('') + '</ul>' : '') +
        (src.languages ? '<p class="cv-skill-row">' + (certs.length ? '<strong>Languages:</strong> ' : '') + esc(src.languages) + '</p>' : '') +
      '</section>' : '';

      const bodyHtml = summary + exp + proj + edu + skills + extra;
      const bodyWrap = tpl === 'executive' ? ('<div class="cv-body">' + bodyHtml + '</div>') : bodyHtml;

      return '<div class="cv-sheet tpl-' + tpl + fontCls + '" style="' + styleAttr + '">' + header + bodyWrap + '</div>';
    }

    function detectArabicAll() {
      const inputs = document.querySelectorAll('.editor input[type="text"], .editor input[type="email"], .editor textarea');
      let found = false;
      inputs.forEach((el) => {
        const val = normalizeInputDigits(el);
        const hit = AR_RE.test(val || '');
        el.classList.toggle('has-ar', hit);
        if (hit) found = true;
      });
      hasArabic = found;
      if (found) TEL.hitArabicError = true;
      document.getElementById('arAlert').style.display = found ? 'block' : 'none';
      syncPausedUi();
      return found;
    }

    function jumpToElement(el) {
      if (!el) return;
      switchMobileView('edit');
      const card = el.closest('.ed-card[data-step]');
      if (card) {
        currentStep = Number(card.getAttribute('data-step'));
        renderStepper();
      }
      let p = el.parentElement;
      while (p) {
        if (p.tagName === 'DETAILS') p.open = true;
        p = p.parentElement;
      }
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        try { el.focus(); } catch {}
      });
    }

    function renderChecks() {
      const d = UI_DICT[lang];
      const checks = [
        { cls: '', txt: '✓ ' + d.c_col },
        { cls: '', txt: '✓ ' + d.c_head },
        { cls: hasArabic ? 'err' : '', txt: (hasArabic ? '✕ ' : '✓ ') + (hasArabic ? d.c_en_err : d.c_en_ok) },
        { cls: photoBase64 ? 'warn' : '', txt: photoBase64 ? '⚠ ' + d.c_ph_has : '✓ ' + d.c_ph_none },
      ];
      document.getElementById('atsChecks').innerHTML = checks.map((c) => '<span class="chk ' + c.cls + '">' + esc(c.txt) + '</span>').join('');
    }

    function saveDraft() {
      if (EDIT_ORDER_TOKEN) return;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ tpl, cv, track: selectedTrack }));
      } catch {}
    }

    function measureA4Fill() {
      const mount = document.getElementById('cvMount');
      if (!mount) return;
      const sheet = mount.querySelector('.cv-sheet');
      const h = sheet ? sheet.scrollHeight : 0;
      if (h <= 0) return; // hidden on mobile edit tab — wait until preview is visible
      const pct = Math.min(140, Math.round((h / 1123) * 100));
      document.getElementById('fillPill').textContent = 'A4: ' + pct + '%';
      const over = h > 1112;
      if (over && !isCvEmpty(cv)) TEL.hitOverflowWarn = true;
      document.getElementById('a4Page').classList.toggle('is-overflowing', over);
      document.getElementById('overflowWarn').style.display = over ? 'block' : 'none';
      document.getElementById('switchTechBtn').style.display = (over && tpl !== 'tech') ? 'inline-flex' : 'none';
    }

    function renderPreview() {
      const mount = document.getElementById('cvMount');
      mount.innerHTML = renderCvMarkup();
      detectArabicAll();
      renderChecks();
      renderReadiness();
      renderStepper();
      requestAnimationFrame(measureA4Fill);
      saveDraft();
      fitA4();
    }

    function fitA4() {
      const desk = document.getElementById('a4Desk');
      const box = document.getElementById('a4ScaleBox');
      const page = document.getElementById('a4Page');
      if (!desk || !box || !page) return;
      if (desk.clientWidth <= 0) return;
      const avail = Math.max(220, desk.clientWidth - 40);
      const scale = Math.min(1, avail / 794);
      box.style.width = Math.round(794 * scale) + 'px';
      box.style.height = Math.round(1123 * scale) + 'px';
      page.style.transform = 'scale(' + scale + ')';
      measureA4Fill();
    }

    function setActiveTemplate(nextTpl, markPicked) {
      if (markPicked) userPickedTpl = true;
      tpl = THEME_CFG.templateIds.includes(nextTpl) ? nextTpl : 'harvard';
      TEL.templatesTried.add(tpl);
      if (markPicked) trackStudio(null);
      const sw = document.querySelector('.tpl-switcher');
      document.querySelectorAll('.tpl-btn').forEach((b) => {
        const isAct = b.getAttribute('data-tpl') === tpl;
        b.classList.toggle('active', isAct);
        if (isAct && sw && sw.scrollWidth > sw.clientWidth) {
          try { b.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' }); } catch {}
        }
      });
      renderThemeBar();
      renderPreview();
    }

    function syncScalarFieldsToForm() {
      document.getElementById('f_fullName').value = cv.fullName || '';
      document.getElementById('f_title').value = cv.title || '';
      document.getElementById('f_email').value = cv.email || '';
      document.getElementById('f_phone').value = cv.phone || '';
      document.getElementById('f_location').value = cv.location || '';
      document.getElementById('f_links').value = cv.links || '';
      document.getElementById('f_summary').value = cv.summary || '';
      document.getElementById('f_certs').value = (cv.certifications || []).join('\\n');
      document.getElementById('f_languages').value = cv.languages || '';
      updateNameTranslit();
      updatePhotoUi();
      // Auto-open optional drawers when content exists or track benefits from projects
      if ((cv.links || '').trim() || photoBase64) {
        document.getElementById('personalOptDrawer').open = true;
      }
      if ((cv.projects || []).length > 0 || selectedTrack === 'tech' || selectedTrack === 'fresh') {
        document.getElementById('projectsDrawer').open = true;
      }
      if ((cv.certifications || []).length > 0) {
        document.getElementById('certsDrawer').open = true;
      }
    }

    function updatePhotoUi() {
      const thumb = document.getElementById('photoThumb');
      const rm = document.getElementById('removePhotoBtn');
      if (photoBase64 && photoMime) {
        thumb.src = 'data:' + photoMime + ';base64,' + photoBase64;
        thumb.style.display = 'block';
        rm.style.display = 'inline-block';
      } else {
        thumb.style.display = 'none';
        rm.style.display = 'none';
      }
    }

    function showSubmitError(msg, jumpBtnText, targetEl) {
      const box = document.getElementById('submitErr');
      box.innerHTML = '';
      const row = document.createElement('div');
      row.className = 'alert-row';
      const span = document.createElement('span');
      span.textContent = msg;
      row.appendChild(span);
      if (jumpBtnText && targetEl) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'alert-action';
        b.textContent = jumpBtnText;
        b.addEventListener('click', () => jumpToElement(targetEl));
        row.appendChild(b);
      }
      box.appendChild(row);
      box.style.display = 'block';
      document.getElementById('orderBox')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Bind scalar fields
    ['fullName','title','email','phone','location','links','summary','languages'].forEach((k) => {
      document.getElementById('f_' + k).addEventListener('input', (e) => {
        cv[k] = normalizeInputDigits(e.target);
        document.getElementById('submitErr').style.display = 'none';
        if (k === 'fullName') updateNameTranslit();
        if (k === 'title') renderSummaryPresets();
        if (k === 'languages') renderLanguagePresetChips();
        trackStudio(null);
        renderPreview();
      });
    });
    document.getElementById('f_links').addEventListener('blur', (e) => {
      const cleaned = cleanLinksValue(e.target.value);
      if (cleaned !== e.target.value) {
        e.target.value = cleaned;
        cv.links = cleaned;
        renderPreview();
      }
    });
    document.getElementById('f_certs').addEventListener('input', (e) => {
      cv.certifications = normalizeInputDigits(e.target).split('\\n').map((s) => s.trim()).filter(Boolean);
      renderCertPresetChips();
      renderPreview();
    });

    // Arabic name transliteration apply button
    document.getElementById('applyTranslitBtn').addEventListener('click', () => {
      const sug = document.getElementById('translitSuggestion').textContent.trim();
      if (!sug) return;
      cv.fullName = sug;
      document.getElementById('f_fullName').value = sug;
      trackStudio('usedTranslit');
      updateNameTranslit();
      renderPreview();
    });

    // Quick fill & start blank track buttons
    document.getElementById('quickFillBtn').addEventListener('click', () => {
      const track = getTrack();
      const hasBodyContent = Boolean(
        (cv.summary || '').trim() ||
        (cv.experience || []).length ||
        (cv.skills || []).length
      );
      if (hasBodyContent && !confirm(UI_DICT[lang].confirm_replace)) return;
      const starter = clone(track.starterCv);
      cv = {
        fullName: cv.fullName || '',
        email: cv.email || '',
        phone: cv.phone || '',
        location: cv.location || '',
        links: cv.links || '',
        title: starter.title || '',
        summary: starter.summary || '',
        experience: starter.experience || [],
        projects: starter.projects || [],
        education: starter.education || [],
        skills: starter.skills || [],
        certifications: starter.certifications || [],
        languages: starter.languages || 'Arabic (Native), English (Very Good)',
        ...(cv.style ? { style: cv.style } : {}),
      };
      if (!userPickedTpl) {
        setActiveTemplate(track.recommendedTemplate, false);
      }
      trackStudio('usedQuickFill');
      syncScalarFieldsToForm();
      renderStaticSuggestions();
      renderDynamicEditors();
      renderPreview();
      const trackName = lang === 'ar' ? track.arLabel : track.enLabel;
      showToast(UI_DICT[lang].toast_quickfill.replace('{track}', trackName));
      goToStep(2, true);
    });

    document.getElementById('startBlankTrackBtn').addEventListener('click', () => {
      if (!(cv.education || []).length) {
        cv.education = [{ degree: '', school: '', location: '', dates: '', details: '' }];
      }
      trackStudio('startedBlank');
      syncScalarFieldsToForm();
      renderStaticSuggestions();
      renderDynamicEditors();
      renderPreview();
      goToStep(2, true);
    });

    // Track switcher selects synced across steps
    ['summaryTrackSelect', 'expTrackSelect', 'skillsTrackSelect'].forEach((id) => {
      document.getElementById(id).addEventListener('change', (e) => {
        setSelectedTrack(e.target.value);
      });
    });

    // Add core skills for selected track
    document.getElementById('applyAllSkillsBtn').addEventListener('click', () => {
      const track = getTrack();
      trackStudio('usedSuggestions');
      track.skillGroups.forEach((grp) => {
        const idx = (cv.skills || []).findIndex((g) => g.category.toLowerCase() === grp.category.toLowerCase());
        const addItems = grp.items.slice(0, 5);
        if (idx === -1) {
          cv.skills.push({ category: grp.category, items: addItems.join(', ') });
        } else {
          const existing = parseSkillList(cv.skills[idx].items);
          addItems.forEach((it) => {
            if (!existing.some((e) => e.toLowerCase() === it.toLowerCase())) existing.push(it);
          });
          cv.skills[idx].items = existing.join(', ');
        }
      });
      renderSkillPresetGroups();
      renderSkillsEditor();
      renderPreview();
      const trackName = lang === 'ar' ? track.arLabel : track.enLabel;
      showToast(UI_DICT[lang].toast_skills_added.replace('{track}', trackName));
    });

    // Step navigation & mode toggle
    document.getElementById('modeToggleBtn').addEventListener('click', () => {
      showAllMode = !showAllMode;
      renderStepper();
    });
    document.querySelectorAll('[data-go-step]').forEach((btn) => {
      btn.addEventListener('click', () => goToStep(Number(btn.getAttribute('data-go-step')), true));
    });
    document.getElementById('reviewFinalBtn').addEventListener('click', () => {
      if (window.innerWidth <= 980) {
        switchMobileView('preview');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const box = document.getElementById('orderBox');
        if (box) {
          box.scrollIntoView({ behavior: 'smooth', block: 'center' });
          box.classList.add('is-highlighted');
          setTimeout(() => box.classList.remove('is-highlighted'), 2200);
        }
        const sub = document.getElementById('submitBtn');
        if (sub && !sub.disabled) {
          try { sub.focus({ preventScroll: true }); } catch {}
        }
      }
    });

    // Jump to first Arabic field / switch to Clean Tech
    document.getElementById('jumpArabicBtn').addEventListener('click', () => {
      const firstAr = document.querySelector('.editor input.has-ar, .editor textarea.has-ar');
      jumpToElement(firstAr);
    });
    document.getElementById('switchTechBtn').addEventListener('click', () => {
      setActiveTemplate('tech', true);
    });

    // Add buttons
    document.getElementById('addExpBtn').addEventListener('click', () => {
      cv.experience.push({ role: '', company: '', location: '', dates: '', bullets: [] });
      renderExperienceEditor();
      renderPreview();
    });
    document.getElementById('addInternBtn').addEventListener('click', () => {
      cv.experience.push({ role: 'Summer Intern', company: '', location: '', dates: 'Summer 2025', bullets: [] });
      renderExperienceEditor();
      renderPreview();
    });
    document.getElementById('addProjBtn').addEventListener('click', () => {
      cv.projects.push({ name: '', stack: '', dates: '', link: '', bullets: [] });
      document.getElementById('projectsDrawer').open = true;
      renderProjectsEditor();
      renderPreview();
    });
    document.getElementById('addEduBtn').addEventListener('click', () => {
      cv.education.push({ degree: '', school: '', location: '', dates: '', details: '' });
      renderEducationEditor();
      renderPreview();
    });
    document.getElementById('addSkillBtn').addEventListener('click', () => {
      cv.skills.push({ category: '', items: '' });
      renderSkillsEditor();
      renderPreview();
    });

    // Reset / Clear
    document.getElementById('resetSampleBtn').addEventListener('click', () => {
      cv = clone(DEFAULT_CV);
      syncScalarFieldsToForm();
      renderStaticSuggestions();
      renderDynamicEditors();
      renderPreview();
      goToStep(2, true);
    });
    document.getElementById('clearAllBtn').addEventListener('click', () => {
      cv = clone(EMPTY_CV);
      photoBase64 = null;
      photoMime = null;
      photoChanged = true;
      syncScalarFieldsToForm();
      renderStaticSuggestions();
      renderDynamicEditors();
      renderPreview();
      goToStep(1, true);
    });

    // Photo compression to JPEG/PNG (reject WebP for pdf-lib compatibility)
    document.getElementById('f_photo').addEventListener('change', async (e) => {
      const err = document.getElementById('photoErr');
      err.style.display = 'none';
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
        err.textContent = lang === 'ar' ? 'الصيغة غير مدعومة. اختر JPEG أو PNG فقط (بدون WebP).' : 'Unsupported format. Please select JPEG or PNG only (no WebP).';
        err.style.display = 'block';
        e.target.value = '';
        return;
      }
      try {
        const img = await createImageBitmap(file);
        const maxDim = 420;
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const cw = Math.max(1, Math.round(img.width * ratio));
        const ch = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, cw, ch);
        const outMime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        let dataUrl = canvas.toDataURL(outMime, 0.84);
        if (outMime === 'image/png' && dataUrl.length * 0.75 > MAX_PHOTO_BYTES) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          photoMime = 'image/jpeg';
        } else {
          photoMime = outMime;
        }
        photoBase64 = dataUrl.split(',')[1];
        photoChanged = true;
        trackStudio('uploadedPhoto');
        updatePhotoUi();
        renderPreview();
      } catch {
        err.textContent = lang === 'ar' ? 'تعذر قراءة الصورة.' : 'Could not read image.';
        err.style.display = 'block';
      }
    });
    document.getElementById('removePhotoBtn').addEventListener('click', () => {
      photoBase64 = null;
      photoMime = null;
      photoChanged = true;
      document.getElementById('f_photo').value = '';
      updatePhotoUi();
      renderPreview();
    });

    // Template switcher & theme reset
    document.querySelectorAll('.tpl-btn').forEach((b) => {
      b.addEventListener('click', () => setActiveTemplate(b.getAttribute('data-tpl'), true));
    });
    document.getElementById('resetThemeBtn').addEventListener('click', () => {
      delete cv.style;
      renderThemeBar();
      renderPreview();
    });

    // Mobile tabs
    document.querySelectorAll('.mob-tab').forEach((t) => {
      t.addEventListener('click', () => switchMobileView(t.getAttribute('data-view')));
    });

    // Zoom modal
    document.getElementById('zoomBtn').addEventListener('click', () => {
      trackStudio('openedPreview', false);
      document.getElementById('zoomPage').innerHTML = document.getElementById('a4Page').innerHTML;
      document.getElementById('zoomModal').classList.add('open');
    });
    document.getElementById('zoomClose').addEventListener('click', () => {
      document.getElementById('zoomModal').classList.remove('open');
    });
    document.getElementById('zoomModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) e.currentTarget.classList.remove('open');
    });

    // Language toggle
    document.getElementById('langBtn').addEventListener('click', () => {
      lang = lang === 'ar' ? 'en' : 'ar';
      localStorage.setItem('seerty_lang', lang);
      trackStudio(null, false);
      applyLang();
    });

    // Submit / Save Order (mobile-visible client validation + quick jump)
    async function submitOrder() {
      const submitErr = document.getElementById('submitErr');
      submitErr.style.display = 'none';
      const d = UI_DICT[lang];

      if (!SERVICE_CFG.acceptingOrders && !EDIT_ORDER_TOKEN) {
        showSubmitError(lang === 'ar' ? SERVICE_CFG.pausedMessageAr : SERVICE_CFG.pausedMessageEn, null, null);
        return;
      }

      if (detectArabicAll()) {
        const firstAr = document.querySelector('.editor input.has-ar, .editor textarea.has-ar');
        showSubmitError(d.err_arabic, d.jump_arabic, firstAr);
        return;
      }
      if (!(cv.fullName || '').trim()) {
        showSubmitError(d.err_name, d.jump_name, document.getElementById('f_fullName'));
        return;
      }
      if (!((cv.email || '').trim() || (cv.phone || '').trim())) {
        showSubmitError(d.err_contact, d.jump_contact, document.getElementById('f_phone'));
        return;
      }

      const btn = document.getElementById('submitBtn');
      const mobBtn = document.getElementById('mobileSubmitBtn');
      btn.disabled = true;
      btn.textContent = d.saving;
      if (mobBtn) { mobBtn.disabled = true; mobBtn.textContent = d.saving; }

      try {
        const payload = { template: tpl, cv };
        if (!EDIT_ORDER_TOKEN) {
          payload.studioSessionId = TEL.sessionId;
        }
        if (!EDIT_ORDER_TOKEN || photoChanged) {
          payload.photoBase64 = photoBase64;
          payload.photoMime = photoMime;
        }
        const url = EDIT_ORDER_TOKEN ? ('/api/orders/' + EDIT_ORDER_TOKEN) : '/api/orders';
        const method = EDIT_ORDER_TOKEN ? 'PUT' : 'POST';
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = (data.paused && lang === 'en' && data.errorEn) ? data.errorEn : (data.error || (lang === 'ar' ? 'حدث خطأ أثناء الحفظ.' : 'Failed to save order.'));
          showSubmitError(msg, null, null);
          btn.disabled = false;
          const label = EDIT_ORDER_TOKEN ? d.save_order : d.submit_order;
          btn.textContent = label;
          if (mobBtn) { mobBtn.disabled = false; mobBtn.textContent = label; }
          return;
        }
        TEL.submitted = true;
        sendTelemetry(true);
        const target = data.trackingPath || ('/order/' + EDIT_ORDER_TOKEN);
        location.href = target;
      } catch {
        showSubmitError(lang === 'ar' ? 'تعذر الاتصال بالخادم.' : 'Network error.', null, null);
        btn.disabled = false;
        const label = EDIT_ORDER_TOKEN ? d.save_order : d.submit_order;
        btn.textContent = label;
        if (mobBtn) { mobBtn.disabled = false; mobBtn.textContent = label; }
      }
    }

    document.getElementById('submitBtn').addEventListener('click', submitOrder);
    document.getElementById('mobileSubmitBtn').addEventListener('click', submitOrder);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') sendTelemetry(true);
    });
    window.addEventListener('pagehide', () => sendTelemetry(true));

    // ResizeObserver for crisp centered A4 scaling (scheduled via rAF to avoid loop warnings)
    let fitRaf = 0;
    new ResizeObserver(() => {
      if (fitRaf) cancelAnimationFrame(fitRaf);
      fitRaf = requestAnimationFrame(fitA4);
    }).observe(document.getElementById('a4Desk'));

    // Bootstrap (edit mode vs local draft vs fresh Step 1)
    (async function init() {
      if (EDIT_ORDER_TOKEN) {
        currentStep = 2;
        const banner = document.getElementById('editBanner');
        banner.textContent = lang === 'ar' ? 'وضع تعديل طلب قائم — عند الحفظ ستعود لصفحة المتابعة والتحميل.' : 'Editing an existing order — saving returns to your tracking page.';
        banner.style.display = 'block';
        document.getElementById('submitBtn').textContent = UI_DICT[lang].save_order;
        const mobBtn = document.getElementById('mobileSubmitBtn');
        if (mobBtn) mobBtn.textContent = UI_DICT[lang].save_order;
        const res = await fetch('/api/orders/' + EDIT_ORDER_TOKEN);
        if (res.ok) {
          const data = await res.json();
          if (data.cv) cv = data.cv;
          if (data.template) tpl = data.template;
          if (data.photoBase64 && data.photoMime) {
            photoBase64 = data.photoBase64;
            photoMime = data.photoMime;
          }
          selectedTrack = inferTrackFromCv(cv);
        }
      } else {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.track && SUG.tracks.some((t) => t.id === parsed.track)) {
              selectedTrack = parsed.track;
            }
            if (parsed && parsed.cv && !isCvEmpty(parsed.cv)) {
              cv = parsed.cv;
              currentStep = 2;
            }
            if (!userPickedTpl && parsed && THEME_CFG.templateIds.includes(parsed.tpl)) {
              tpl = parsed.tpl;
            }
          }
        } catch {}
      }
      syncScalarFieldsToForm();
      applyLang();
      setActiveTemplate(tpl, false);
      setTimeout(() => sendTelemetry(false), 1000);
    })();
  </script>
</body>
</html>`;
}
