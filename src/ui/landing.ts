import { DEFAULT_CV, escapeHtml } from '../shared/schema';
import { renderCvHtml } from '../shared/cv-render';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '../lib/analytics';
import { BASE_TOKENS_CSS, FONTS_LINK } from './styles';

export function renderLandingPage(origin: string, settings: SiteSettings = DEFAULT_SITE_SETTINGS): string {
  const miniHarvard = renderCvHtml(DEFAULT_CV, 'harvard', null);
  const miniTech = renderCvHtml(DEFAULT_CV, 'tech', null);
  const miniModern = renderCvHtml(DEFAULT_CV, 'modern', null);
  const miniExecutive = renderCvHtml(DEFAULT_CV, 'executive', null);
  const miniSwiss = renderCvHtml(DEFAULT_CV, 'swiss', null);

  const pdfQ = settings.defaultPdfDownloads;
  const docxQ = settings.defaultDocxDownloads;
  const totalQ = pdfQ + docxQ;
  const winHours = settings.accessWindowHours;
  const winAr = winHours % 24 === 0 ? `${winHours / 24} أيام` : `${winHours} ساعة`;
  const winEn = winHours % 24 === 0 ? `${winHours / 24} days` : `${winHours} hours`;

  const hasAnnouncement =
    settings.announcementEnabled && Boolean(settings.announcementAr.trim() || settings.announcementEn.trim());
  const annAr = settings.announcementAr.trim() || settings.announcementEn.trim();
  const annEn = settings.announcementEn.trim() || settings.announcementAr.trim();

  const heroNoteAr = settings.autoApproveOrders
    ? `الأداة مجانية حاليًا بالكامل — بعد إنهاء سيرتك يتفعّل طلبك تلقائيًا فور الإرسال (${pdfQ} PDF + ${docxQ} Word لمدة ${winAr}).`
    : `الأداة مجانية حاليًا بالكامل — بعد إنهاء سيرتك أرسل رابط الطلب على واتساب ليتم تفعيل التحميل مجانًا (${pdfQ} PDF + ${docxQ} Word لمدة ${winAr}).`;
  const heroNoteEn = settings.autoApproveOrders
    ? `Currently 100% free — submitting activates your downloads instantly (${pdfQ} PDF + ${docxQ} Word for ${winEn}).`
    : `Currently 100% free to use — finish your CV, send your order link on WhatsApp for free manual activation, and edit/download for ${winEn} (${pdfQ} PDF + ${docxQ} Word).`;

  const s3dAr = `معك ${winHours} ساعة من وقت التفعيل للتعديل وتنزيل حتى ${pdfQ} نسخ PDF و${docxQ} نسخ Word (${totalQ} إجمالًا)، ثم تُحذف بياناتك تلقائيًا لحماية خصوصيتك.`;
  const s3dEn = `Get ${winHours} hours after activation to edit and download up to ${pdfQ} PDF + ${docxQ} Word files (${totalQ} total), then data auto-deletes for privacy.`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Seerty (سيرتي)',
    url: `${origin}/`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any',
    inLanguage: ['ar', 'en'],
    description:
      'Build a single-page A4, English-only, ATS-friendly CV in minutes with 5 distinct templates, curated colors & fonts, bilingual guided suggestions, live preview, and clean PDF + DOCX exports.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EGP',
    },
    author: {
      '@type': 'Person',
      name: 'Islam Mohamed',
      url: 'https://bndq69.github.io/islam_mhmd',
    },
  });

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>سيرتي (Seerty) — سيرة ذاتية إنجليزية متوافقة مع ATS</title>
  <meta name="description" content="أنشئ سيرة ذاتية إنجليزية من صفحة واحدة A4 متوافقة مع ATS في دقائق — 5 قوالب بهويات مختلفة مع ألوان وخطوط مضبوطة، اقتراحات جاهزة بترجمة عربية، وتفعيل مجاني لتحميل PDF وWord." />
  <link rel="canonical" href="${origin}/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="سيرتي (Seerty) — سيرة ذاتية إنجليزية متوافقة مع ATS" />
  <meta property="og:description" content="مجاني حاليًا بالكامل — 5 قوالب ATS بهويات مختلفة، ألوان وخطوط رسمية، اقتراحات بترجمة عربية، وتنزيل PDF + DOCX بعد التفعيل المجاني عبر واتساب." />
  <meta property="og:url" content="${origin}/" />
  <meta property="og:image" content="${origin}/og-image.svg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:locale" content="ar_EG" />
  <meta property="og:locale:alternate" content="en_US" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="سيرتي (Seerty) — سيرة ذاتية إنجليزية متوافقة مع ATS" />
  <meta name="twitter:description" content="مجاني حاليًا بالكامل — 5 قوالب ATS بهويات مختلفة، ألوان وخطوط رسمية، اقتراحات بترجمة عربية، وتنزيل PDF + DOCX بعد التفعيل المجاني عبر واتساب." />
  <meta name="twitter:image" content="${origin}/og-image.svg" />
  <script type="application/ld+json">${jsonLd}</script>
  ${FONTS_LINK}
  <style>
    ${BASE_TOKENS_CSS}
    .header-right { display: flex; align-items: center; gap: 18px; }
    .nav-link { font-size: 14px; color: var(--muted); text-decoration: none; font-weight: 500; }
    .nav-link:hover { color: var(--ink); }

    .site-banner {
      background: var(--accent-soft);
      border-bottom: 1px solid #B7D4C8;
      color: var(--accent);
      font-size: 13.5px;
      font-weight: 600;
      padding: 9px 16px;
      text-align: center;
      line-height: 1.5;
    }

    .hero { padding-block: 44px 48px; border-bottom: 1px solid var(--line); }
    .hero-inner { max-width: 68ch; }
    .kicker {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--accent);
      letter-spacing: 0.04em;
      margin: 0 0 14px;
    }
    h1.hero-title {
      font-family: var(--font-display);
      font-size: clamp(38px, 5.2vw, 56px);
      line-height: 1.18;
      margin: 0 0 18px;
      font-weight: 700;
    }
    .hero-desc {
      color: var(--muted);
      font-size: 17px;
      margin: 0 0 28px;
      max-width: 58ch;
      line-height: 1.75;
    }
    .hero-actions { display: flex; align-items: center; gap: 22px; flex-wrap: wrap; }
    .quiet-link {
      font-size: 15px;
      color: var(--ink);
      text-decoration: underline;
      text-underline-offset: 5px;
      text-decoration-color: var(--line);
      font-weight: 500;
    }
    .quiet-link:hover { text-decoration-color: var(--ink); }
    .hero-note { margin: 22px 0 0; font-size: 13.5px; color: var(--muted); }

    .section { padding-block: 60px; border-bottom: 1px solid var(--line); }
    .section-head { margin-bottom: 32px; max-width: 60ch; }
    .section-title {
      font-family: var(--font-display);
      font-size: clamp(28px, 3.6vw, 38px);
      line-height: 1.25;
      margin: 0 0 8px;
    }
    .section-sub { margin: 0; color: var(--muted); font-size: 15.5px; }

    /* Balanced 3-over-2 showcase for 5 distinct templates */
    .tpl-grid {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 22px;
    }
    .tpl-card {
      flex: 1 1 300px;
      max-width: 360px;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 16px;
      text-decoration: none;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transition: border-color 0.15s ease, transform 0.15s ease;
    }
    .tpl-card:hover { border-color: var(--accent); transform: translateY(-2px); }
    .mini-wrap {
      direction: ltr;
      background: var(--desk);
      padding: 12px;
      display: flex;
      justify-content: center;
      border-radius: 2px;
    }
    .mini-frame {
      width: 210px;
      height: 297px;
      background: #FFFFFF;
      overflow: hidden;
      position: relative;
      box-shadow: 0 6px 18px rgba(30,29,26,0.1);
    }
    .mini-inner {
      position: absolute;
      top: 0;
      left: 0;
      width: 794px;
      height: 1123px;
      transform: scale(0.2645);
      transform-origin: top left;
      pointer-events: none;
    }
    .tpl-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .tpl-card h3 { margin: 0; font-size: 17px; font-weight: 700; }
    .tpl-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      flex-shrink: 0;
      border: 1px solid rgba(0, 0, 0, 0.12);
    }
    .tpl-card p { margin: 0; font-size: 13.5px; color: var(--muted); line-height: 1.6; }
    .tpl-open {
      margin-top: auto;
      font-size: 13.5px;
      font-weight: 600;
      color: var(--accent);
    }

    /* Ruled ledger 3 steps */
    .steps-list { border-top: 1px solid var(--line); }
    .step-row {
      display: grid;
      grid-template-columns: 76px 1fr;
      gap: 18px;
      padding-block: 22px;
      border-bottom: 1px solid var(--line);
      align-items: baseline;
    }
    .step-num {
      font-family: 'Instrument Serif', Georgia, serif;
      font-size: 32px;
      color: var(--accent);
      line-height: 1;
      direction: ltr;
    }
    .step-row h3 { margin: 0 0 4px; font-size: 18px; }
    .step-row p { margin: 0; color: var(--muted); font-size: 15px; }

    .site-footer {
      padding-block: 28px;
      font-size: 13.5px;
      color: var(--muted);
    }
    .footer-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }
    .footer-link { text-decoration: underline; text-underline-offset: 4px; text-decoration-color: var(--line); }
    .footer-link:hover { color: var(--ink); text-decoration-color: var(--ink); }

    @media (max-width: 920px) {
      .hero { padding-block: 32px 38px; }
      .tpl-card { max-width: none; flex-basis: 100%; }
      .nav-link { display: none; }
    }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/">
        <span class="brand-ar">سيرتي</span>
        <span class="brand-en">Seerty</span>
      </a>
      <div class="header-right">
        <a class="nav-link" href="#templates" data-i18n="nav_tpls">القوالب</a>
        <a class="nav-link" href="#how" data-i18n="nav_how">الطريقة</a>
        <button class="lang-btn" id="langBtn" type="button">English</button>
      </div>
    </div>
  </header>
  ${hasAnnouncement ? `<div class="site-banner" role="status" data-i18n="banner_text">${escapeHtml(annAr)}</div>` : ''}

  <main>
    <section class="hero">
      <div class="container">
        <div class="hero-inner">
          <p class="kicker" data-i18n="hero_kicker">مقاس A4 في صفحة واحدة • 5 قوالب إنجليزية متوافقة مع أنظمة التوظيف (ATS)</p>
          <h1 class="hero-title" data-i18n="hero_title">سيرة ذاتية نظيفة تقرأها أنظمة التوظيف والمديرون بسهولة.</h1>
          <p class="hero-desc" data-i18n="hero_desc">اختر مجالك واستخدم اقتراحات إنجليزية جاهزة بترجمة عربية لكل خانة — بدون تعقيد أو حيرة. بدّل بين 5 قوالب بهويات مختلفة مع 6 ألوان رسمية و3 أنماط خطوط، وبعد التفعيل المجاني عبر واتساب حمّل PDF وWord نظيفين بدون علامة مائية.</p>
          <div class="hero-actions">
            <a class="btn-primary" href="/studio" data-i18n="hero_cta">ابدأ عمل الـ CV مجانًا</a>
            <a class="quiet-link" href="#templates" data-i18n="hero_secondary">شاهد القوالب الخمسة</a>
          </div>
          <p class="hero-note" data-i18n="hero_note">${escapeHtml(heroNoteAr)}</p>
        </div>
      </div>
    </section>

    <section class="section" id="templates">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title" data-i18n="tpl_title">5 قوالب رسمية واضحة لأنظمة التوظيف (ATS)</h2>
          <p class="section-sub" data-i18n="tpl_sub">عمود واحد بالكامل، عناوين قياسية، نص قابل للتحديد في PDF وWord — ومع إمكانية تعديل اللون ونوع الخط ضمن خيارات رسمية مضبوطة.</p>
        </div>
        <div class="tpl-grid">
          <a class="tpl-card" href="/studio?tpl=harvard">
            <div class="mini-wrap"><div class="mini-frame"><div class="mini-inner">${miniHarvard}</div></div></div>
            <div class="tpl-meta"><h3>Harvard Classic</h3><span class="tpl-dot" style="background:#111111" title="Classic Ink"></span></div>
            <p data-i18n="tpl_harvard">توسيط رسمي بخط كلاسيكي متزن وفواصل واضحة — مناسب للمحاسبة والبنوك والاستشارات والوظائف التقليدية.</p>
            <span class="tpl-open" data-i18n="tpl_open">افتح في الاستوديو ←</span>
          </a>
          <a class="tpl-card" href="/studio?tpl=tech">
            <div class="mini-wrap"><div class="mini-frame"><div class="mini-inner">${miniTech}</div></div></div>
            <div class="tpl-meta"><h3>Clean Tech (Jake's)</h3><span class="tpl-dot" style="background:#111111" title="Classic Ink"></span></div>
            <p data-i18n="tpl_tech">تنسيق منظم يستوعب تفاصيل أكثر في صفحة واحدة — مثالي للمبرمجين والمهندسين وإبراز المشاريع والمهارات.</p>
            <span class="tpl-open" data-i18n="tpl_open">افتح في الاستوديو ←</span>
          </a>
          <a class="tpl-card" href="/studio?tpl=modern">
            <div class="mini-wrap"><div class="mini-frame"><div class="mini-inner">${miniModern}</div></div></div>
            <div class="tpl-meta"><h3>Minimalist Modern</h3><span class="tpl-dot" style="background:#1B5E4A" title="Emerald"></span></div>
            <p data-i18n="tpl_modern">محاذاة لليسار مع شريط جانبي ملوّن وخط عصري هادئ — مناسب للتسويق وإدارة المنتجات والشركات الحديثة.</p>
            <span class="tpl-open" data-i18n="tpl_open">افتح في الاستوديو ←</span>
          </a>
          <a class="tpl-card" href="/studio?tpl=executive">
            <div class="mini-wrap"><div class="mini-frame"><div class="mini-inner">${miniExecutive}</div></div></div>
            <div class="tpl-meta"><h3>Executive Banner</h3><span class="tpl-dot" style="background:#1E3A5F" title="Executive Navy"></span></div>
            <p data-i18n="tpl_executive">شريط علوي عريض بلون كحلي رسمي وفواصل ناعمة للأقسام — حضور قوي للمبيعات والعمليات والهندسة والسوق الخليجي.</p>
            <span class="tpl-open" data-i18n="tpl_open">افتح في الاستوديو ←</span>
          </a>
          <a class="tpl-card" href="/studio?tpl=swiss">
            <div class="mini-wrap"><div class="mini-frame"><div class="mini-inner">${miniSwiss}</div></div></div>
            <div class="tpl-meta"><h3>Swiss Corporate</h3><span class="tpl-dot" style="background:#7C2D3A" title="Burgundy"></span></div>
            <p data-i18n="tpl_swiss">شريط علوي رفيع وتنسيق مقسّم (الاسم يسارًا وبيانات التواصل يمينًا) — أنيق لحديثي التخرج والموارد البشرية والإدارة.</p>
            <span class="tpl-open" data-i18n="tpl_open">افتح في الاستوديو ←</span>
          </a>
        </div>
      </div>
    </section>

    <section class="section" id="how">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title" data-i18n="how_title">كيف يعمل سيرتي؟</h2>
        </div>
        <div class="steps-list">
          <div class="step-row">
            <span class="step-num">01</span>
            <div>
              <h3 data-i18n="s1_t">اختر مجالك واملأ سيرتك في دقائق</h3>
              <p data-i18n="s1_d">خطوات بسيطة مع اقتراحات إنجليزية جاهزة بترجمة عربية لكل خانة، وتحويل ذكي للاسم من العربي للإنجليزي، مع حفظ تلقائي في متصفحك.</p>
            </div>
          </div>
          <div class="step-row">
            <span class="step-num">02</span>
            <div>
              <h3 data-i18n="s2_t">أرسل الطلب للتفعيل المجاني عبر واتساب</h3>
              <p data-i18n="s2_d">الاستخدام مجاني حاليًا — بعد إرسال الطلب يُنشأ لك رابط متابعة خاص وسري؛ أرسله على واتساب ليتم تفعيل التحميل لك مباشرة بدون أي رسوم.</p>
            </div>
          </div>
          <div class="step-row">
            <span class="step-num">03</span>
            <div>
              <h3 data-i18n="s3_t">${escapeHtml(`عدّل وحمّل PDF وWord لمدة ${winAr}`)}</h3>
              <p data-i18n="s3_d">${escapeHtml(s3dAr)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <span data-i18n="footer_copy">سيرتي (Seerty) — البيانات تُحذف تلقائيًا بعد انتهاء الصلاحية.</span>
      <a class="footer-link" href="https://bndq69.github.io/islam_mhmd" target="_blank" rel="noopener noreferrer" data-i18n="footer_by">تطوير إسلام محمد</a>
    </div>
  </footer>

  <script>
    const DICT = {
      ar: {
        dir: 'rtl', btn: 'English',
        banner_text: ${JSON.stringify(annAr).replace(/</g, '\\u003c')},
        nav_tpls: 'القوالب', nav_how: 'الطريقة',
        hero_kicker: 'مقاس A4 في صفحة واحدة • 5 قوالب إنجليزية متوافقة مع أنظمة التوظيف (ATS)',
        hero_title: 'سيرة ذاتية نظيفة تقرأها أنظمة التوظيف والمديرون بسهولة.',
        hero_desc: 'اختر مجالك واستخدم اقتراحات إنجليزية جاهزة بترجمة عربية لكل خانة — بدون تعقيد أو حيرة. بدّل بين 5 قوالب بهويات مختلفة مع 6 ألوان رسمية و3 أنماط خطوط، وبعد التفعيل المجاني عبر واتساب حمّل PDF وWord نظيفين بدون علامة مائية.',
        hero_cta: 'ابدأ عمل الـ CV مجانًا',
        hero_secondary: 'شاهد القوالب الخمسة',
        hero_note: ${JSON.stringify(heroNoteAr).replace(/</g, '\\u003c')},
        tpl_title: '5 قوالب رسمية واضحة لأنظمة التوظيف (ATS)',
        tpl_sub: 'عمود واحد بالكامل، عناوين قياسية، نص قابل للتحديد في PDF وWord — ومع إمكانية تعديل اللون ونوع الخط ضمن خيارات رسمية مضبوطة.',
        tpl_harvard: 'توسيط رسمي بخط كلاسيكي متزن وفواصل واضحة — مناسب للمحاسبة والبنوك والاستشارات والوظائف التقليدية.',
        tpl_tech: 'تنسيق منظم يستوعب تفاصيل أكثر في صفحة واحدة — مثالي للمبرمجين والمهندسين وإبراز المشاريع والمهارات.',
        tpl_modern: 'محاذاة لليسار مع شريط جانبي ملوّن وخط عصري هادئ — مناسب للتسويق وإدارة المنتجات والشركات الحديثة.',
        tpl_executive: 'شريط علوي عريض بلون كحلي رسمي وفواصل ناعمة للأقسام — حضور قوي للمبيعات والعمليات والهندسة والسوق الخليجي.',
        tpl_swiss: 'شريط علوي رفيع وتنسيق مقسّم (الاسم يسارًا وبيانات التواصل يمينًا) — أنيق لحديثي التخرج والموارد البشرية والإدارة.',
        tpl_open: 'افتح في الاستوديو ←',
        how_title: 'كيف يعمل سيرتي؟',
        s1_t: 'اختر مجالك واملأ سيرتك في دقائق',
        s1_d: 'خطوات بسيطة مع اقتراحات إنجليزية جاهزة بترجمة عربية لكل خانة، وتحويل ذكي للاسم من العربي للإنجليزي، مع حفظ تلقائي في متصفحك.',
        s2_t: 'أرسل الطلب للتفعيل المجاني عبر واتساب',
        s2_d: 'الاستخدام مجاني حاليًا — بعد إرسال الطلب يُنشأ لك رابط متابعة خاص وسري؛ أرسله على واتساب ليتم تفعيل التحميل لك مباشرة بدون أي رسوم.',
        s3_t: ${JSON.stringify(`عدّل وحمّل PDF وWord لمدة ${winAr}`).replace(/</g, '\\u003c')},
        s3_d: ${JSON.stringify(s3dAr).replace(/</g, '\\u003c')},
        footer_copy: 'سيرتي (Seerty) — البيانات تُحذف تلقائيًا بعد انتهاء الصلاحية.',
        footer_by: 'تطوير إسلام محمد',
      },
      en: {
        dir: 'ltr', btn: 'العربية',
        banner_text: ${JSON.stringify(annEn).replace(/</g, '\\u003c')},
        nav_tpls: 'Templates', nav_how: 'How it works',
        hero_kicker: 'Single-page A4 • 5 English ATS-ready templates',
        hero_title: 'A clean resume that recruiters and ATS software read effortlessly.',
        hero_desc: 'Pick your career field and tap ready English suggestions explained in Arabic — no guesswork. Switch between 5 distinct templates with 6 curated colors and 3 font styles, then get free WhatsApp activation for clean PDF and Word downloads.',
        hero_cta: 'Build your CV for free',
        hero_secondary: 'View 5 templates',
        hero_note: ${JSON.stringify(heroNoteEn).replace(/</g, '\\u003c')},
        tpl_title: '5 distinct templates built for ATS clarity',
        tpl_sub: 'Strict single-column body, standard headings, and selectable text in PDF and Word — with controlled accent color and font customization.',
        tpl_harvard: 'Centered serif authority with crisp black rules — ideal for finance, accounting, consulting, and classic roles.',
        tpl_tech: 'Tight LaTeX-inspired engineering density — built for developers showcasing projects and tech stacks on one page.',
        tpl_modern: 'Left-aligned modern sans-serif with a vertical accent bar — fits marketing, product, and startup teams.',
        tpl_executive: 'Full-bleed dark navy top banner with soft tinted section bands — strong presence for sales, operations, and Gulf roles.',
        tpl_swiss: 'Top accent edge, split header with vertical contacts, and two-tone underlines — crisp for fresh grads, HR, and admin.',
        tpl_open: 'Open in Studio →',
        how_title: 'How Seerty works',
        s1_t: 'Pick your field & finish in minutes',
        s1_d: 'Guided steps with ready English suggestions translated into Arabic, smart Arabic-to-English name helper, and automatic browser drafts.',
        s2_t: 'Submit & activate for free on WhatsApp',
        s2_d: 'Currently free — submitting creates a private tracking link. Send it on WhatsApp and your downloads will be activated manually at no cost.',
        s3_t: ${JSON.stringify(`Edit & download for ${winEn}`).replace(/</g, '\\u003c')},
        s3_d: ${JSON.stringify(s3dEn).replace(/</g, '\\u003c')},
        footer_copy: 'Seerty — data auto-deletes after expiration.',
        footer_by: 'Built by Islam Mohamed',
      }
    };
    const langBtn = document.getElementById('langBtn');
    function applyLang(lang) {
      const d = DICT[lang] || DICT.ar;
      document.documentElement.lang = lang;
      document.documentElement.dir = d.dir;
      langBtn.textContent = d.btn;
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const k = el.getAttribute('data-i18n');
        if (d[k]) el.textContent = d[k];
      });
      localStorage.setItem('seerty_lang', lang);
    }
    langBtn.addEventListener('click', () => {
      applyLang(document.documentElement.lang === 'ar' ? 'en' : 'ar');
    });
    const saved = localStorage.getItem('seerty_lang');
    if (saved === 'en') applyLang('en');
  </script>
</body>
</html>`;
}
