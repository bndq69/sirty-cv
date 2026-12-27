import {
  DEFAULT_CV,
  MAX_PHOTO_BYTES,
  PRICE_EGP,
  TEMPLATE_LABELS,
  type TemplateId,
} from '../shared/schema';
import { BASE_TOKENS_CSS, FONTS_LINK } from './styles';

export function renderStudioPage(initialTpl: TemplateId, orderToken: string | null, origin: string): string {
  const defaultCvJson = JSON.stringify(DEFAULT_CV).replace(/</g, '\\u003c');
  const labelsJson = JSON.stringify(TEMPLATE_LABELS);
  const safeOrderToken = orderToken ? JSON.stringify(orderToken) : 'null';
  const seoMeta = orderToken
    ? `<meta name="robots" content="noindex, nofollow" />`
    : `<link rel="canonical" href="${origin}/studio" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="استوديو سيرتي (Seerty) — تصميم CV متوافق مع ATS" />
  <meta property="og:description" content="أنشئ سيرتك الذاتية الإنجليزية من صفحة واحدة A4 مع معاينة حية وتنبيهات ATS الفورية." />
  <meta property="og:url" content="${origin}/studio" />
  <meta property="og:image" content="${origin}/og-image.svg" />
  <meta name="twitter:card" content="summary_large_image" />`;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>استوديو سيرتي (Seerty) — تصميم CV متوافق مع ATS</title>
  <meta name="description" content="أنشئ سيرتك الذاتية الإنجليزية من صفحة واحدة A4 مع معاينة حية وتنبيهات ATS الفورية." />
  ${seoMeta}
  ${FONTS_LINK}
  <style>
    ${BASE_TOKENS_CSS}
    body { font-size: 14.5px; line-height: 1.6; }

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
      border: 1px solid var(--line);
      background: var(--surface);
      border-radius: var(--radius);
      padding: 3px;
      gap: 2px;
    }
    .tpl-btn {
      min-height: 34px;
      padding: 0 13px;
      border: none;
      background: transparent;
      border-radius: 3px;
      font-size: 13px;
      font-weight: 500;
      color: var(--muted);
      cursor: pointer;
      white-space: nowrap;
    }
    .tpl-btn.active { background: var(--accent); color: #FFFFFF; font-weight: 600; }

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
      grid-template-columns: minmax(340px, 470px) minmax(0, 1fr);
      gap: 24px;
      align-items: start;
    }

    /* Editor column */
    .editor { display: grid; gap: 14px; }
    .ed-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 16px;
      display: grid;
      gap: 11px;
    }
    .ed-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      border-bottom: 1px solid var(--line-soft);
      padding-bottom: 8px;
    }
    .ed-head h2 { margin: 0; font-size: 15px; font-weight: 700; }
    .field { display: grid; gap: 4px; }
    .field label {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--ink);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ats-tip {
      font-size: 11.5px;
      color: var(--muted);
      line-height: 1.45;
      margin: 0;
    }
    .field input, .field textarea {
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
    .field textarea { min-height: 76px; resize: vertical; }
    .field input.has-ar, .field textarea.has-ar {
      border-color: var(--err);
      background: #FFF7F7;
    }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

    .entry-box {
      border: 1px solid var(--line-soft);
      background: var(--bg);
      border-radius: var(--radius);
      padding: 12px;
      display: grid;
      gap: 8px;
    }
    .entry-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      font-weight: 700;
      color: var(--muted);
    }
    .add-btn {
      min-height: 38px;
      border: 1px dashed var(--line);
      background: transparent;
      border-radius: var(--radius);
      font-size: 13px;
      font-weight: 600;
      color: var(--accent);
      cursor: pointer;
    }
    .add-btn:hover { border-color: var(--accent); background: var(--accent-soft); }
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
    .draft-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      font-size: 12px;
      color: var(--muted);
      padding: 0 2px;
    }
    .link-btn {
      background: none;
      border: none;
      padding: 0;
      color: var(--muted);
      text-decoration: underline;
      cursor: pointer;
      font-size: 12px;
    }
    .link-btn:hover { color: var(--ink); }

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

    .order-box {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 13px 15px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .order-summary strong { display: block; font-size: 15px; color: var(--ink); line-height: 1.3; }
    .order-summary span { font-size: 12px; color: var(--muted); }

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
      .mobile-tabs { display: block; }
      .workspace { grid-template-columns: 1fr; padding-top: 12px; padding-inline: 14px; }
      .preview-col { position: static; }
      .workspace[data-view="edit"] .preview-col { display: none; }
      .workspace[data-view="preview"] .editor { display: none; }
      .tpl-switcher { order: 3; width: 100%; justify-content: space-between; }
      .tpl-btn { flex: 1; padding: 0 6px; font-size: 12px; }
      .two-col { grid-template-columns: 1fr; }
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
      </div>
      <button class="lang-btn" id="langBtn" type="button">English</button>
    </div>
  </header>

  <div class="mobile-tabs">
    <div class="mobile-tab-bar">
      <button class="mob-tab active" type="button" data-view="edit" data-i18n="tab_edit">تعديل البيانات</button>
      <button class="mob-tab" type="button" data-view="preview" data-i18n="tab_preview">معاينة A4</button>
    </div>
  </div>

  <main class="workspace" id="workspace" data-view="edit">
    <section class="editor" aria-label="CV Editor">
      <div class="draft-actions">
        <span id="saveStatus" data-i18n="autosave_note">الحفظ التلقائي مفعّل في متصفحك</span>
        <div style="display:flex;gap:12px">
          <button class="link-btn" id="resetSampleBtn" type="button" data-i18n="reset_sample">استرجاع العينة</button>
          <button class="link-btn" id="clearAllBtn" type="button" data-i18n="clear_all">تفريغ الحقول</button>
        </div>
      </div>

      <div id="arAlert" class="notice-box notice-err" style="display:none" data-i18n="ar_blocked">
        تم اكتشاف حروف عربية داخل بيانات الـ CV. أنظمة ATS وملف PDF هنا مخصصان للإنجليزية فقط — يُرجى إزالة النص العربي لإتمام الطلب.
      </div>
      <div id="serverErr" class="notice-box notice-err" style="display:none"></div>
      <div id="editBanner" class="notice-box notice-ok" style="display:none"></div>

      <!-- 1. Personal & Contact + Optional Photo -->
      <div class="ed-card">
        <div class="ed-head">
          <h2 data-i18n="sec_personal">البيانات الشخصية والتواصل</h2>
        </div>

        <div class="field">
          <label for="f_photo">
            <span data-i18n="lbl_photo">صورة شخصية (اختياري)</span>
          </label>
          <div class="photo-row">
            <img class="photo-thumb" id="photoThumb" alt="" style="display:none" />
            <input id="f_photo" type="file" accept="image/jpeg,image/png" style="max-width:240px;font-size:12px;direction:ltr" />
            <button class="remove-btn" id="removePhotoBtn" type="button" style="display:none" data-i18n="remove_photo">إزالة الصورة</button>
          </div>
          <p class="ats-tip" data-i18n="tip_photo">اختياري (JPEG أو PNG فقط). للوظائف الدولية أو أنظمة ATS الصارمة يُفضّل تركها فارغة لأن بعض الأنظمة لا تحب الصور؛ وهي شائعة في مصر والخليج.</p>
          <p id="photoErr" class="ats-tip" style="color:var(--err);display:none"></p>
        </div>

        <div class="two-col">
          <div class="field">
            <label for="f_fullName" data-i18n="lbl_name">الاسم الكامل (إنجليزي)</label>
            <input id="f_fullName" type="text" placeholder="e.g. Islam Mohamed" />
          </div>
          <div class="field">
            <label for="f_title" data-i18n="lbl_role">المسمى الوظيفي</label>
            <input id="f_title" type="text" placeholder="e.g. Software Engineer" />
          </div>
        </div>
        <div class="two-col">
          <div class="field">
            <label for="f_email" data-i18n="lbl_email">البريد الإلكتروني</label>
            <input id="f_email" type="email" placeholder="name@example.com" />
          </div>
          <div class="field">
            <label for="f_phone" data-i18n="lbl_phone">رقم الهاتف</label>
            <input id="f_phone" type="text" placeholder="+20 10..." />
          </div>
        </div>
        <div class="field">
          <label for="f_location" data-i18n="lbl_loc">المدينة والدولة</label>
          <input id="f_location" type="text" placeholder="Cairo, Egypt" />
          <p class="ats-tip" data-i18n="tip_loc">اكتب المدينة والدولة فقط بدون عنوان شارع تفصيلي.</p>
        </div>
        <div class="field">
          <label for="f_links" data-i18n="lbl_links">روابط (LinkedIn / GitHub / Portfolio)</label>
          <input id="f_links" type="text" placeholder="github.com/user | linkedin.com/in/user" />
          <p class="ats-tip" data-i18n="tip_links">افصل بين الروابط بعلامة | واكتبها قصيرة بدون https:// لسهولة القراءة.</p>
        </div>
      </div>

      <!-- 2. Summary -->
      <div class="ed-card">
        <div class="ed-head"><h2 data-i18n="sec_summary">الملخص المهني (Summary)</h2></div>
        <div class="field">
          <textarea id="f_summary" placeholder="2-3 concise sentences matching your target job description..."></textarea>
          <p class="ats-tip" data-i18n="tip_summary">2–3 سطور فقط تحتوي على أهم الكلمات المفتاحية للوظيفة المستهدفة.</p>
        </div>
      </div>

      <!-- 3. Experience -->
      <div class="ed-card">
        <div class="ed-head"><h2 data-i18n="sec_exp">الخبرة العملية (Experience)</h2></div>
        <p class="ats-tip" data-i18n="tip_exp">ضع سطرًا لكل نقطة إنجاز، وابدأ بفعل قوي مع أرقام أو نتائج واضحة كلما أمكن.</p>
        <div id="expList" style="display:grid;gap:10px"></div>
        <button class="add-btn" id="addExpBtn" type="button" data-i18n="add_exp">+ إضافة خبرة</button>
      </div>

      <!-- 4. Projects -->
      <div class="ed-card">
        <div class="ed-head"><h2 data-i18n="sec_proj">المشاريع (Projects)</h2></div>
        <div id="projList" style="display:grid;gap:10px"></div>
        <button class="add-btn" id="addProjBtn" type="button" data-i18n="add_proj">+ إضافة مشروع</button>
      </div>

      <!-- 5. Education -->
      <div class="ed-card">
        <div class="ed-head"><h2 data-i18n="sec_edu">التعليم (Education)</h2></div>
        <div id="eduList" style="display:grid;gap:10px"></div>
        <button class="add-btn" id="addEduBtn" type="button" data-i18n="add_edu">+ إضافة مؤهل</button>
      </div>

      <!-- 6. Skills -->
      <div class="ed-card">
        <div class="ed-head"><h2 data-i18n="sec_skills">المهارات (Skills)</h2></div>
        <p class="ats-tip" data-i18n="tip_skills">اكتب المهارات نصيًا مفصولة بفاصلة — بدون أشرطة نسب أو نجوم لأن أنظمة ATS لا تقرأها.</p>
        <div id="skillsList" style="display:grid;gap:10px"></div>
        <button class="add-btn" id="addSkillBtn" type="button" data-i18n="add_skill">+ إضافة مجموعة مهارات</button>
      </div>

      <!-- 7. Certs & Languages -->
      <div class="ed-card">
        <div class="ed-head"><h2 data-i18n="sec_extra">الشهادات واللغات</h2></div>
        <div class="field">
          <label for="f_certs" data-i18n="lbl_certs">شهادات (سطر لكل شهادة)</label>
          <textarea id="f_certs" style="min-height:60px" placeholder="Google Data Analytics Certificate (2025)"></textarea>
        </div>
        <div class="field">
          <label for="f_languages" data-i18n="lbl_langs">اللغات</label>
          <input id="f_languages" type="text" placeholder="Arabic (Native), English (Fluent)" />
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

      <div id="overflowWarn" class="notice-box notice-warn" style="display:none" data-i18n="overflow_warn">
        تنبيه: المحتوى تجاوز حدود صفحة A4 واحدة. اختصر بعض النقاط أو اختر قالب Clean Tech الكثيف عشان يبقى صفحة واحدة مرتبة.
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

      <div class="order-box">
        <div class="order-summary">
          <strong id="orderTitle" data-i18n="order_heading">جاهز للنسخة النظيفة؟ (${PRICE_EGP} جنيه)</strong>
          <span id="orderSub" data-i18n="order_sub">بعد إرسال الطلب يُفتح رابط متابعة خاص + رسالة واتساب للتفعيل (3 PDF + 3 Word لمدة 3 أيام).</span>
        </div>
        <button class="btn-primary" id="submitBtn" type="button" data-i18n="submit_order">إرسال الطلب والمتابعة عبر واتساب</button>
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
    const EDIT_ORDER_TOKEN = ${safeOrderToken};
    const MAX_PHOTO_BYTES = ${MAX_PHOTO_BYTES};
    const STORAGE_KEY = 'seerty_draft_v2';
    const AR_RE = /[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF\\uFB50-\\uFDFF\\uFE70-\\uFEFF]/;

    const UI_DICT = {
      ar: {
        dir: 'rtl', btn: 'English',
        back_home: '← الرئيسية',
        tab_edit: 'تعديل البيانات', tab_preview: 'معاينة A4',
        autosave_note: 'الحفظ التلقائي مفعّل في متصفحك',
        reset_sample: 'استرجاع العينة', clear_all: 'تفريغ الحقول',
        ar_blocked: 'تم اكتشاف حروف عربية داخل بيانات الـ CV. أنظمة ATS وملف PDF هنا مخصصان للإنجليزية فقط — يُرجى إزالة النص العربي لإتمام الطلب.',
        sec_personal: 'البيانات الشخصية والتواصل',
        lbl_photo: 'صورة شخصية (اختياري)', remove_photo: 'إزالة الصورة',
        tip_photo: 'اختياري (JPEG أو PNG فقط). للوظائف الدولية أو أنظمة ATS الصارمة يُفضّل تركها فارغة لأن بعض الأنظمة لا تحب الصور؛ وهي شائعة في مصر والخليج.',
        lbl_name: 'الاسم الكامل (إنجليزي)', lbl_role: 'المسمى الوظيفي',
        lbl_email: 'البريد الإلكتروني', lbl_phone: 'رقم الهاتف',
        lbl_loc: 'المدينة والدولة', tip_loc: 'اكتب المدينة والدولة فقط بدون عنوان شارع تفصيلي.',
        lbl_links: 'روابط (LinkedIn / GitHub / Portfolio)', tip_links: 'افصل بين الروابط بعلامة | واكتبها قصيرة بدون https:// لسهولة القراءة.',
        sec_summary: 'الملخص المهني (Summary)', tip_summary: '2–3 سطور فقط تحتوي على أهم الكلمات المفتاحية للوظيفة المستهدفة.',
        sec_exp: 'الخبرة العملية (Experience)', tip_exp: 'ضع سطرًا لكل نقطة إنجاز، وابدأ بفعل قوي مع أرقام أو نتائج واضحة كلما أمكن.',
        add_exp: '+ إضافة خبرة',
        sec_proj: 'المشاريع (Projects)', add_proj: '+ إضافة مشروع',
        sec_edu: 'التعليم (Education)', add_edu: '+ إضافة مؤهل',
        sec_skills: 'المهارات (Skills)', tip_skills: 'اكتب المهارات نصيًا مفصولة بفاصلة — بدون أشرطة نسب أو نجوم لأن أنظمة ATS لا تقرأها.',
        add_skill: '+ إضافة مجموعة مهارات',
        sec_extra: 'الشهادات واللغات', lbl_certs: 'شهادات (سطر لكل شهادة)', lbl_langs: 'اللغات',
        zoom_btn: 'تكبير 100%', close_btn: 'إغلاق',
        overflow_warn: 'تنبيه: المحتوى تجاوز حدود صفحة A4 واحدة. اختصر بعض النقاط أو اختر قالب Clean Tech الكثيف عشان يبقى صفحة واحدة مرتبة.',
        order_heading: 'جاهز للنسخة النظيفة؟ (${PRICE_EGP} جنيه)',
        order_sub: 'بعد إرسال الطلب يُفتح رابط متابعة خاص + رسالة واتساب للتفعيل (3 PDF + 3 Word لمدة 3 أيام).',
        submit_order: 'إرسال الطلب والمتابعة عبر واتساب',
        save_order: 'حفظ التعديلات على الطلب',
        saving: 'جاري الحفظ...',
        c_col: 'عمود واحد', c_head: 'عناوين قياسية',
        c_en_ok: 'إنجليزي فقط', c_en_err: 'يوجد عربي!',
        c_ph_none: 'بدون صورة', c_ph_has: 'بصورة (راجع ATS)',
      },
      en: {
        dir: 'ltr', btn: 'العربية',
        back_home: '← Home',
        tab_edit: 'Edit details', tab_preview: 'A4 Preview',
        autosave_note: 'Autosaved locally in your browser',
        reset_sample: 'Restore sample', clear_all: 'Clear fields',
        ar_blocked: 'Arabic characters detected inside CV fields. ATS exports here are English-only — please remove Arabic text before submitting.',
        sec_personal: 'Personal & Contact',
        lbl_photo: 'Profile photo (optional)', remove_photo: 'Remove photo',
        tip_photo: 'Optional (JPEG or PNG only). Leave empty for strict ATS / international roles; common in Egypt & Gulf markets.',
        lbl_name: 'Full name (English)', lbl_role: 'Target role / title',
        lbl_email: 'Email', lbl_phone: 'Phone number',
        lbl_loc: 'City & Country', tip_loc: 'Include city and country only — no street address.',
        lbl_links: 'Links (LinkedIn / GitHub / Portfolio)', tip_links: 'Separate with | and omit https:// for cleaner scanning.',
        sec_summary: 'Summary', tip_summary: '2–3 concise sentences aligned with your target job keywords.',
        sec_exp: 'Experience', tip_exp: 'One bullet per line. Start with strong action verbs and measurable outcomes.',
        add_exp: '+ Add experience',
        sec_proj: 'Projects', add_proj: '+ Add project',
        sec_edu: 'Education', add_edu: '+ Add education',
        sec_skills: 'Skills', tip_skills: 'List skills as comma-separated plain text — no progress bars or star ratings.',
        add_skill: '+ Add skill group',
        sec_extra: 'Certifications & Languages', lbl_certs: 'Certifications (one per line)', lbl_langs: 'Languages',
        zoom_btn: 'Zoom 100%', close_btn: 'Close',
        overflow_warn: 'Warning: content exceeds one A4 page. Trim bullets or switch to the denser Clean Tech template.',
        order_heading: 'Ready for clean exports? (${PRICE_EGP} EGP)',
        order_sub: 'Creates a private tracking link + WhatsApp message for activation (3 PDF + 3 Word for 3 days).',
        submit_order: 'Submit order & continue on WhatsApp',
        save_order: 'Save changes to order',
        saving: 'Saving...',
        c_col: 'Single column', c_head: 'Standard headings',
        c_en_ok: 'English only', c_en_err: 'Arabic found!',
        c_ph_none: 'No photo', c_ph_has: 'Has photo (ATS note)',
      }
    };

    const EMPTY_CV = { fullName:'', title:'', email:'', phone:'', location:'', links:'', summary:'', experience:[], projects:[], education:[], skills:[], certifications:[], languages:'' };
    let lang = localStorage.getItem('seerty_lang') === 'en' ? 'en' : 'ar';
    let tpl = '${initialTpl}';
    let cv = clone(EMPTY_CV);
    let photoBase64 = null;
    let photoMime = null;
    let photoChanged = false;
    let hasArabic = false;

    function clone(v) { return JSON.parse(JSON.stringify(v)); }
    function esc(s) {
      return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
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
      }
      renderChecks();
      fitA4();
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

    function buildContactLine(src) {
      return [src.location, src.phone, src.email].map((s) => (s || '').trim()).filter(Boolean).join('  |  ');
    }
    function buildLinksLine(src) {
      return (src.links || '').split(/[|\\n]+/).map((s) => s.trim()).filter(Boolean).join('  |  ');
    }

    function renderCvMarkup() {
      const src = (!EDIT_ORDER_TOKEN && isCvEmpty(cv) && !photoBase64) ? DEFAULT_CV : cv;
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

      const header = '<header class="cv-header"><div class="cv-header-inner">' +
        (tpl === 'modern' ? (textBlock + photoHtml) : (photoHtml + textBlock)) +
      '</div></header>';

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

      return '<div class="cv-sheet tpl-' + tpl + '">' + header + summary + exp + proj + edu + skills + extra + '</div>';
    }

    function detectArabicAll() {
      const inputs = document.querySelectorAll('.editor input[type="text"], .editor input[type="email"], .editor textarea');
      let found = false;
      inputs.forEach((el) => {
        const hit = AR_RE.test(el.value || '');
        el.classList.toggle('has-ar', hit);
        if (hit) found = true;
      });
      hasArabic = found;
      document.getElementById('arAlert').style.display = found ? 'block' : 'none';
      document.getElementById('submitBtn').disabled = found;
      return found;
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

    function renderPreview() {
      const mount = document.getElementById('cvMount');
      mount.innerHTML = renderCvMarkup();
      detectArabicAll();
      renderChecks();
      // Measure real sheet height vs 1123px A4 canvas
      requestAnimationFrame(() => {
        const sheet = mount.querySelector('.cv-sheet');
        const h = sheet ? sheet.scrollHeight : 0;
        const pct = Math.min(140, Math.round((h / 1123) * 100));
        document.getElementById('fillPill').textContent = 'A4: ' + pct + '%';
        const over = h > 1112;
        document.getElementById('a4Page').classList.toggle('is-overflowing', over);
        document.getElementById('overflowWarn').style.display = over ? 'block' : 'none';
      });
      if (!EDIT_ORDER_TOKEN) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ tpl, cv }));
        } catch {}
      }
      fitA4();
    }

    function fitA4() {
      const desk = document.getElementById('a4Desk');
      const box = document.getElementById('a4ScaleBox');
      const page = document.getElementById('a4Page');
      if (!desk || !box || !page) return;
      const avail = Math.max(220, desk.clientWidth - 40);
      const scale = Math.min(1, avail / 794);
      box.style.width = Math.round(794 * scale) + 'px';
      box.style.height = Math.round(1123 * scale) + 'px';
      page.style.transform = 'scale(' + scale + ')';
    }

    function setActiveTemplate(nextTpl) {
      tpl = ['harvard', 'tech', 'modern'].includes(nextTpl) ? nextTpl : 'harvard';
      document.querySelectorAll('.tpl-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-tpl') === tpl);
      });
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
      updatePhotoUi();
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

    function renderDynamicEditors() {
      // Experience
      const expList = document.getElementById('expList');
      expList.innerHTML = (cv.experience || []).map((e, i) => '<div class="entry-box">' +
        '<div class="entry-head"><span>Experience #' + (i + 1) + '</span><button class="remove-btn" type="button" data-rm-exp="' + i + '">Remove</button></div>' +
        '<div class="two-col">' +
          '<div class="field"><label>Role</label><input type="text" data-exp="' + i + '" data-k="role" value="' + esc(e.role) + '" /></div>' +
          '<div class="field"><label>Dates</label><input type="text" data-exp="' + i + '" data-k="dates" value="' + esc(e.dates) + '" placeholder="2022 - Present" /></div>' +
        '</div>' +
        '<div class="two-col">' +
          '<div class="field"><label>Company</label><input type="text" data-exp="' + i + '" data-k="company" value="' + esc(e.company) + '" /></div>' +
          '<div class="field"><label>Location</label><input type="text" data-exp="' + i + '" data-k="location" value="' + esc(e.location) + '" /></div>' +
        '</div>' +
        '<div class="field"><label>Bullets (one per line)</label><textarea data-exp="' + i + '" data-k="bullets">' + esc((e.bullets || []).join('\\n')) + '</textarea></div>' +
      '</div>').join('');

      expList.querySelectorAll('[data-exp]').forEach((el) => {
        el.addEventListener('input', () => {
          const i = Number(el.getAttribute('data-exp'));
          const k = el.getAttribute('data-k');
          if (k === 'bullets') {
            cv.experience[i].bullets = el.value.split('\\n').map((s) => s.trim()).filter(Boolean);
          } else {
            cv.experience[i][k] = el.value;
          }
          renderPreview();
        });
      });
      expList.querySelectorAll('[data-rm-exp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cv.experience.splice(Number(btn.getAttribute('data-rm-exp')), 1);
          renderDynamicEditors();
          renderPreview();
        });
      });

      // Projects
      const projList = document.getElementById('projList');
      projList.innerHTML = (cv.projects || []).map((p, i) => '<div class="entry-box">' +
        '<div class="entry-head"><span>Project #' + (i + 1) + '</span><button class="remove-btn" type="button" data-rm-proj="' + i + '">Remove</button></div>' +
        '<div class="two-col">' +
          '<div class="field"><label>Project name</label><input type="text" data-proj="' + i + '" data-k="name" value="' + esc(p.name) + '" /></div>' +
          '<div class="field"><label>Tech stack</label><input type="text" data-proj="' + i + '" data-k="stack" value="' + esc(p.stack) + '" /></div>' +
        '</div>' +
        '<div class="two-col">' +
          '<div class="field"><label>Link (short)</label><input type="text" data-proj="' + i + '" data-k="link" value="' + esc(p.link) + '" /></div>' +
          '<div class="field"><label>Dates (optional)</label><input type="text" data-proj="' + i + '" data-k="dates" value="' + esc(p.dates) + '" /></div>' +
        '</div>' +
        '<div class="field"><label>Bullets (one per line)</label><textarea style="min-height:58px" data-proj="' + i + '" data-k="bullets">' + esc((p.bullets || []).join('\\n')) + '</textarea></div>' +
      '</div>').join('');

      projList.querySelectorAll('[data-proj]').forEach((el) => {
        el.addEventListener('input', () => {
          const i = Number(el.getAttribute('data-proj'));
          const k = el.getAttribute('data-k');
          if (k === 'bullets') {
            cv.projects[i].bullets = el.value.split('\\n').map((s) => s.trim()).filter(Boolean);
          } else {
            cv.projects[i][k] = el.value;
          }
          renderPreview();
        });
      });
      projList.querySelectorAll('[data-rm-proj]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cv.projects.splice(Number(btn.getAttribute('data-rm-proj')), 1);
          renderDynamicEditors();
          renderPreview();
        });
      });

      // Education
      const eduList = document.getElementById('eduList');
      eduList.innerHTML = (cv.education || []).map((ed, i) => '<div class="entry-box">' +
        '<div class="entry-head"><span>Education #' + (i + 1) + '</span><button class="remove-btn" type="button" data-rm-edu="' + i + '">Remove</button></div>' +
        '<div class="two-col">' +
          '<div class="field"><label>University / School</label><input type="text" data-edu="' + i + '" data-k="school" value="' + esc(ed.school) + '" /></div>' +
          '<div class="field"><label>Dates</label><input type="text" data-edu="' + i + '" data-k="dates" value="' + esc(ed.dates) + '" /></div>' +
        '</div>' +
        '<div class="two-col">' +
          '<div class="field"><label>Degree</label><input type="text" data-edu="' + i + '" data-k="degree" value="' + esc(ed.degree) + '" /></div>' +
          '<div class="field"><label>Location</label><input type="text" data-edu="' + i + '" data-k="location" value="' + esc(ed.location) + '" /></div>' +
        '</div>' +
        '<div class="field"><label>GPA / Honors (optional)</label><input type="text" data-edu="' + i + '" data-k="details" value="' + esc(ed.details) + '" /></div>' +
      '</div>').join('');

      eduList.querySelectorAll('[data-edu]').forEach((el) => {
        el.addEventListener('input', () => {
          const i = Number(el.getAttribute('data-edu'));
          const k = el.getAttribute('data-k');
          cv.education[i][k] = el.value;
          renderPreview();
        });
      });
      eduList.querySelectorAll('[data-rm-edu]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cv.education.splice(Number(btn.getAttribute('data-rm-edu')), 1);
          renderDynamicEditors();
          renderPreview();
        });
      });

      // Skills
      const skillsList = document.getElementById('skillsList');
      skillsList.innerHTML = (cv.skills || []).map((s, i) => '<div class="entry-box">' +
        '<div class="entry-head"><span>Skill group #' + (i + 1) + '</span><button class="remove-btn" type="button" data-rm-skill="' + i + '">Remove</button></div>' +
        '<div class="two-col">' +
          '<div class="field"><label>Category</label><input type="text" data-skill="' + i + '" data-k="category" value="' + esc(s.category) + '" placeholder="Frontend" /></div>' +
          '<div class="field"><label>Skills (comma-separated)</label><input type="text" data-skill="' + i + '" data-k="items" value="' + esc(s.items) + '" /></div>' +
        '</div>' +
      '</div>').join('');

      skillsList.querySelectorAll('[data-skill]').forEach((el) => {
        el.addEventListener('input', () => {
          const i = Number(el.getAttribute('data-skill'));
          const k = el.getAttribute('data-k');
          cv.skills[i][k] = el.value;
          renderPreview();
        });
      });
      skillsList.querySelectorAll('[data-rm-skill]').forEach((btn) => {
        btn.addEventListener('click', () => {
          cv.skills.splice(Number(btn.getAttribute('data-rm-skill')), 1);
          renderDynamicEditors();
          renderPreview();
        });
      });
    }

    // Bind scalar fields
    ['fullName','title','email','phone','location','links','summary','languages'].forEach((k) => {
      document.getElementById('f_' + k).addEventListener('input', (e) => {
        cv[k] = e.target.value;
        renderPreview();
      });
    });
    document.getElementById('f_certs').addEventListener('input', (e) => {
      cv.certifications = e.target.value.split('\\n').map((s) => s.trim()).filter(Boolean);
      renderPreview();
    });

    // Add buttons
    document.getElementById('addExpBtn').addEventListener('click', () => {
      cv.experience.push({ role: '', company: '', location: '', dates: '', bullets: [] });
      renderDynamicEditors();
      renderPreview();
    });
    document.getElementById('addProjBtn').addEventListener('click', () => {
      cv.projects.push({ name: '', stack: '', dates: '', link: '', bullets: [] });
      renderDynamicEditors();
      renderPreview();
    });
    document.getElementById('addEduBtn').addEventListener('click', () => {
      cv.education.push({ degree: '', school: '', location: '', dates: '', details: '' });
      renderDynamicEditors();
      renderPreview();
    });
    document.getElementById('addSkillBtn').addEventListener('click', () => {
      cv.skills.push({ category: '', items: '' });
      renderDynamicEditors();
      renderPreview();
    });

    // Reset / Clear
    document.getElementById('resetSampleBtn').addEventListener('click', () => {
      cv = clone(DEFAULT_CV);
      syncScalarFieldsToForm();
      renderDynamicEditors();
      renderPreview();
    });
    document.getElementById('clearAllBtn').addEventListener('click', () => {
      cv = { fullName:'', title:'', email:'', phone:'', location:'', links:'', summary:'', experience:[], projects:[], education:[], skills:[], certifications:[], languages:'' };
      photoBase64 = null;
      photoMime = null;
      photoChanged = true;
      syncScalarFieldsToForm();
      renderDynamicEditors();
      renderPreview();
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

    // Template switcher
    document.querySelectorAll('.tpl-btn').forEach((b) => {
      b.addEventListener('click', () => setActiveTemplate(b.getAttribute('data-tpl')));
    });

    // Mobile tabs
    document.querySelectorAll('.mob-tab').forEach((t) => {
      t.addEventListener('click', () => {
        const view = t.getAttribute('data-view');
        document.getElementById('workspace').setAttribute('data-view', view);
        document.querySelectorAll('.mob-tab').forEach((x) => x.classList.toggle('active', x === t));
        if (view === 'preview') fitA4();
      });
    });

    // Zoom modal
    document.getElementById('zoomBtn').addEventListener('click', () => {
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
      applyLang();
    });

    // Submit / Save Order
    document.getElementById('submitBtn').addEventListener('click', async () => {
      const serverErr = document.getElementById('serverErr');
      serverErr.style.display = 'none';
      if (detectArabicAll()) return;

      const btn = document.getElementById('submitBtn');
      const d = UI_DICT[lang];
      btn.disabled = true;
      btn.textContent = d.saving;

      try {
        const payload = { template: tpl, cv };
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
          serverErr.textContent = data.error || (lang === 'ar' ? 'حدث خطأ أثناء الحفظ.' : 'Failed to save order.');
          serverErr.style.display = 'block';
          btn.disabled = false;
          btn.textContent = EDIT_ORDER_TOKEN ? d.save_order : d.submit_order;
          return;
        }
        const target = data.trackingPath || ('/order/' + EDIT_ORDER_TOKEN);
        location.href = target;
      } catch {
        serverErr.textContent = lang === 'ar' ? 'تعذر الاتصال بالخادم.' : 'Network error.';
        serverErr.style.display = 'block';
        btn.disabled = false;
        btn.textContent = EDIT_ORDER_TOKEN ? d.save_order : d.submit_order;
      }
    });

    // ResizeObserver for crisp centered A4 scaling (scheduled via rAF to avoid loop warnings)
    let fitRaf = 0;
    new ResizeObserver(() => {
      if (fitRaf) cancelAnimationFrame(fitRaf);
      fitRaf = requestAnimationFrame(fitA4);
    }).observe(document.getElementById('a4Desk'));

    // Bootstrap (edit mode vs local draft vs Islam's sample CV)
    (async function init() {
      if (EDIT_ORDER_TOKEN) {
        const banner = document.getElementById('editBanner');
        banner.textContent = lang === 'ar' ? 'وضع تعديل طلب قائم — عند الحفظ ستعود لصفحة المتابعة والتحميل.' : 'Editing an existing order — saving returns to your tracking page.';
        banner.style.display = 'block';
        document.getElementById('submitBtn').textContent = UI_DICT[lang].save_order;
        const res = await fetch('/api/orders/' + EDIT_ORDER_TOKEN);
        if (res.ok) {
          const data = await res.json();
          if (data.cv) cv = data.cv;
          if (data.template) tpl = data.template;
          if (data.photoBase64 && data.photoMime) {
            photoBase64 = data.photoBase64;
            photoMime = data.photoMime;
          }
        }
      } else {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.cv && parsed.cv.fullName) cv = parsed.cv;
          }
        } catch {}
      }
      syncScalarFieldsToForm();
      renderDynamicEditors();
      applyLang();
      setActiveTemplate(tpl);
    })();
  </script>
</body>
</html>`;
}
