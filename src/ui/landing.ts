import { DEFAULT_CV, PRICE_EGP } from '../shared/schema';
import { renderCvHtml } from '../shared/cv-render';
import { BASE_TOKENS_CSS, FONTS_LINK } from './styles';

export function renderLandingPage(origin: string): string {
  const specimenHtml = renderCvHtml(DEFAULT_CV, 'harvard', null);
  const miniHarvard = renderCvHtml(DEFAULT_CV, 'harvard', null);
  const miniTech = renderCvHtml(DEFAULT_CV, 'tech', null);
  const miniModern = renderCvHtml(DEFAULT_CV, 'modern', null);

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Seerty (سيرتي)',
    url: `${origin}/`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any',
    inLanguage: ['ar', 'en'],
    description:
      'Build a single-page A4, English-only, ATS-friendly CV with live preview and clean PDF + DOCX exports.',
    offers: {
      '@type': 'Offer',
      price: String(PRICE_EGP),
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
  <meta name="description" content="أنشئ سيرة ذاتية إنجليزية من صفحة واحدة A4 متوافقة مع أنظمة ATS مع معاينة حية، 3 قوالب ثابتة، وتصدير PDF وWord نظيف بعد التفعيل." />
  <link rel="canonical" href="${origin}/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="سيرتي (Seerty) — سيرة ذاتية إنجليزية متوافقة مع ATS" />
  <meta property="og:description" content="معاينة حية من صفحة واحدة A4 بـ 3 قوالب ثابتة نظيفة، وتنزيل PDF + DOCX بعد التفعيل." />
  <meta property="og:url" content="${origin}/" />
  <meta property="og:image" content="${origin}/og-image.svg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:locale" content="ar_EG" />
  <meta property="og:locale:alternate" content="en_US" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="سيرتي (Seerty) — سيرة ذاتية إنجليزية متوافقة مع ATS" />
  <meta name="twitter:description" content="معاينة حية من صفحة واحدة A4 بـ 3 قوالب ثابتة نظيفة، وتنزيل PDF + DOCX بعد التفعيل." />
  <meta name="twitter:image" content="${origin}/og-image.svg" />
  <script type="application/ld+json">${jsonLd}</script>
  ${FONTS_LINK}
  <style>
    ${BASE_TOKENS_CSS}
    .header-right { display: flex; align-items: center; gap: 18px; }
    .nav-link { font-size: 14px; color: var(--muted); text-decoration: none; font-weight: 500; }
    .nav-link:hover { color: var(--ink); }

    .hero { padding-block: 52px 62px; border-bottom: 1px solid var(--line); }
    .hero-grid {
      display: grid;
      grid-template-columns: 1.06fr 0.94fr;
      gap: 52px;
      align-items: center;
    }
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
      max-width: 50ch;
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

    .specimen-wrap {
      direction: ltr;
      display: flex;
      justify-content: center;
    }
    .specimen-frame {
      width: 320px;
      height: 452px;
      position: relative;
      background: #FFFFFF;
      box-shadow: var(--shadow-paper);
      overflow: hidden;
      border: 1px solid var(--line-soft);
      border-radius: 2px;
    }
    .specimen-inner {
      position: absolute;
      top: 0;
      left: 0;
      width: 794px;
      height: 1123px;
      transform: scale(0.403);
      transform-origin: top left;
      pointer-events: none;
    }

    .section { padding-block: 60px; border-bottom: 1px solid var(--line); }
    .section-head { margin-bottom: 32px; max-width: 56ch; }
    .section-title {
      font-family: var(--font-display);
      font-size: clamp(28px, 3.6vw, 38px);
      line-height: 1.25;
      margin: 0 0 8px;
    }
    .section-sub { margin: 0; color: var(--muted); font-size: 15.5px; }

    .tpl-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }
    .tpl-card {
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
    .tpl-card h3 { margin: 0; font-size: 17px; font-weight: 700; }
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
      .hero-grid { grid-template-columns: 1fr; gap: 36px; }
      .tpl-grid { grid-template-columns: 1fr; }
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

  <main>
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <p class="kicker" data-i18n="hero_kicker">صفحة واحدة A4 • إنجليزي متوافق مع ATS</p>
          <h1 class="hero-title" data-i18n="hero_title">سيرة ذاتية نظيفة تقرأها أنظمة التوظيف والمديرون بسهولة.</h1>
          <p class="hero-desc" data-i18n="hero_desc">اكتب بياناتك بالإنجليزية وشاهد ورقة A4 الحقيقية أثناء التعديل، اختر قالبًا من 3 قوالب ثابتة، وبعد التفعيل نزّل نسختي PDF وWord نظيفتين بدون علامة مائية.</p>
          <div class="hero-actions">
            <a class="btn-primary" href="/studio" data-i18n="hero_cta">ابدأ في الاستوديو</a>
            <a class="quiet-link" href="#templates" data-i18n="hero_secondary">شاهد القوالب الثلاثة</a>
          </div>
          <p class="hero-note" data-i18n="hero_note">السعر ثابت ${PRICE_EGP} جنيه — الدفع بعد المعاينة عبر واتساب، والملفات صالحة للتعديل والتنزيل لمدة 3 أيام (3 PDF + 3 Word).</p>
        </div>
        <div class="specimen-wrap" aria-hidden="true">
          <div class="specimen-frame">
            <div class="specimen-inner">${specimenHtml}</div>
            <div class="wm-layer">
              <div class="wm-diag"><span>SEERTY</span><span>PREVIEW</span><span>SEERTY</span><span>PREVIEW</span></div>
              <div class="wm-footer-ribbon">SEERTY — SAMPLE PREVIEW</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="templates">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title" data-i18n="tpl_title">3 قوالب ثابتة مبنية لوضوح ATS</h2>
          <p class="section-sub" data-i18n="tpl_sub">عمود واحد بالكامل، عناوين قياسية، ونص قابل للتحديد والنسخ في ملفات PDF وWord — اختر القالب لفتح الاستوديو مباشرة.</p>
        </div>
        <div class="tpl-grid">
          <a class="tpl-card" href="/studio?tpl=harvard">
            <div class="mini-wrap"><div class="mini-frame"><div class="mini-inner">${miniHarvard}</div></div></div>
            <h3>Harvard Classic</h3>
            <p data-i18n="tpl_harvard">كلاسيكي رسمي بخط سيريف متزن — مناسب لمجالات التجارة والإدارة والاستشارات والوظائف التقليدية.</p>
            <span class="tpl-open" data-i18n="tpl_open">افتح في الاستوديو ←</span>
          </a>
          <a class="tpl-card" href="/studio?tpl=tech">
            <div class="mini-wrap"><div class="mini-frame"><div class="mini-inner">${miniTech}</div></div></div>
            <h3>Clean Tech (Jake's)</h3>
            <p data-i18n="tpl_tech">كثافة منظمة مستوحاة من LaTeX — مثالي للمطورين والمهندسين وإبراز المشاريع والمهارات التقنية.</p>
            <span class="tpl-open" data-i18n="tpl_open">افتح في الاستوديو ←</span>
          </a>
          <a class="tpl-card" href="/studio?tpl=modern">
            <div class="mini-wrap"><div class="mini-frame"><div class="mini-inner">${miniModern}</div></div></div>
            <h3>Minimalist Modern</h3>
            <p data-i18n="tpl_modern">حديث وهادئ بخط سان سيريف وتفصيل زمردي رفيع في العنوان — مناسب للـ Product والتصميم والشركات الحديثة.</p>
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
              <h3 data-i18n="s1_t">ابنِ سيرتك وعاينها مجانًا</h3>
              <p data-i18n="s1_d">بياناتك تُحفظ محليًا في متصفحك أثناء العمل، مع نصائح ATS بجانب الحقول وتنبيه فوري لو كتبت عربي أو زاد المحتوى عن صفحة A4.</p>
            </div>
          </div>
          <div class="step-row">
            <span class="step-num">02</span>
            <div>
              <h3 data-i18n="s2_t">أرسل الطلب وتواصل على واتساب</h3>
              <p data-i18n="s2_d">بعد إرسال الطلب يُنشأ لك رابط متابعة خاص وسري؛ حوّل ${PRICE_EGP} جنيه ويتم التفعيل مباشرة وإرسال الرابط لك.</p>
            </div>
          </div>
          <div class="step-row">
            <span class="step-num">03</span>
            <div>
              <h3 data-i18n="s3_t">عدّل وحمّل PDF وWord لمدة 3 أيام</h3>
              <p data-i18n="s3_d">معك 72 ساعة من وقت التفعيل للتعديل وتنزيل حتى 3 نسخ PDF و3 نسخ Word (6 إجمالًا)، ثم تُحذف بياناتك تلقائيًا لحماية خصوصيتك.</p>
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
        nav_tpls: 'القوالب', nav_how: 'الطريقة',
        hero_kicker: 'صفحة واحدة A4 • إنجليزي متوافق مع ATS',
        hero_title: 'سيرة ذاتية نظيفة تقرأها أنظمة التوظيف والمديرون بسهولة.',
        hero_desc: 'اكتب بياناتك بالإنجليزية وشاهد ورقة A4 الحقيقية أثناء التعديل، اختر قالبًا من 3 قوالب ثابتة، وبعد التفعيل نزّل نسختي PDF وWord نظيفتين بدون علامة مائية.',
        hero_cta: 'ابدأ في الاستوديو',
        hero_secondary: 'شاهد القوالب الثلاثة',
        hero_note: 'السعر ثابت ${PRICE_EGP} جنيه — الدفع بعد المعاينة عبر واتساب، والملفات صالحة للتعديل والتنزيل لمدة 3 أيام (3 PDF + 3 Word).',
        tpl_title: '3 قوالب ثابتة مبنية لوضوح ATS',
        tpl_sub: 'عمود واحد بالكامل، عناوين قياسية، ونص قابل للتحديد والنسخ في ملفات PDF وWord — اختر القالب لفتح الاستوديو مباشرة.',
        tpl_harvard: 'كلاسيكي رسمي بخط سيريف متزن — مناسب لمجالات التجارة والإدارة والاستشارات والوظائف التقليدية.',
        tpl_tech: 'كثافة منظمة مستوحاة من LaTeX — مثالي للمطورين والمهندسين وإبراز المشاريع والمهارات التقنية.',
        tpl_modern: 'حديث وهادئ بخط سان سيريف وتفصيل زمردي رفيع في العنوان — مناسب للـ Product والتصميم والشركات الحديثة.',
        tpl_open: 'افتح في الاستوديو ←',
        how_title: 'كيف يعمل سيرتي؟',
        s1_t: 'ابنِ سيرتك وعاينها مجانًا',
        s1_d: 'بياناتك تُحفظ محليًا في متصفحك أثناء العمل، مع نصائح ATS بجانب الحقول وتنبيه فوري لو كتبت عربي أو زاد المحتوى عن صفحة A4.',
        s2_t: 'أرسل الطلب وتواصل على واتساب',
        s2_d: 'بعد إرسال الطلب يُنشأ لك رابط متابعة خاص وسري؛ حوّل ${PRICE_EGP} جنيه ويتم التفعيل مباشرة وإرسال الرابط لك.',
        s3_t: 'عدّل وحمّل PDF وWord لمدة 3 أيام',
        s3_d: 'معك 72 ساعة من وقت التفعيل للتعديل وتنزيل حتى 3 نسخ PDF و3 نسخ Word (6 إجمالًا)، ثم تُحذف بياناتك تلقائيًا لحماية خصوصيتك.',
        footer_copy: 'سيرتي (Seerty) — البيانات تُحذف تلقائيًا بعد انتهاء الصلاحية.',
        footer_by: 'تطوير إسلام محمد',
      },
      en: {
        dir: 'ltr', btn: 'العربية',
        nav_tpls: 'Templates', nav_how: 'How it works',
        hero_kicker: 'Single-page A4 • English ATS-ready',
        hero_title: 'A clean resume that recruiters and ATS software read effortlessly.',
        hero_desc: 'Write your CV in English with a live true-A4 preview, pick from 3 fixed single-column templates, and download clean watermark-free PDF and Word files after activation.',
        hero_cta: 'Open Studio',
        hero_secondary: 'View 3 templates',
        hero_note: 'Fixed price ${PRICE_EGP} EGP — pay via WhatsApp after preview. Edit & download for 3 days (3 PDF + 3 Word).',
        tpl_title: '3 fixed templates built for ATS clarity',
        tpl_sub: 'Strict single-column layout, standard headings, and selectable text in both PDF and Word — click any template to open the Studio.',
        tpl_harvard: 'Executive serif hierarchy — well suited for business, commerce, consulting, and classic roles.',
        tpl_tech: 'Tight LaTeX-inspired engineering density — great for developers showcasing projects and tech stacks.',
        tpl_modern: 'Calm modern sans-serif with a subtle emerald left accent — fits product, design, and modern teams.',
        tpl_open: 'Open in Studio →',
        how_title: 'How Seerty works',
        s1_t: 'Build & preview for free',
        s1_d: 'Drafts auto-save locally in your browser with inline ATS tips, instant Arabic-input blocking, and A4 overflow warnings.',
        s2_t: 'Submit order & message on WhatsApp',
        s2_d: 'Submitting generates a private tracking link. Pay ${PRICE_EGP} EGP via WhatsApp and your link is activated manually.',
        s3_t: 'Edit & download for 3 days',
        s3_d: 'Get 72 hours after activation to edit and download up to 3 PDF + 3 Word files (6 total), then data auto-deletes for privacy.',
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
