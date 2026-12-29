import {
  buildWhatsAppOrderUrl,
  escapeHtml,
  TEMPLATE_LABELS,
  type CVData,
  type TemplateId,
} from '../shared/schema';
import { renderCvHtml } from '../shared/cv-render';
import type { OrderRow } from '../lib/db';
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '../lib/analytics';
import { BASE_TOKENS_CSS, FONTS_LINK } from './styles';

export function renderOrderPage(
  order: OrderRow | null,
  origin: string,
  settings: SiteSettings = DEFAULT_SITE_SETTINGS,
): string {
  const winHours = settings.accessWindowHours;
  if (!order) {
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>الطلب غير موجود — سيرتي</title>
  ${FONTS_LINK}
  <style>${BASE_TOKENS_CSS} .empty-wrap { max-width: 560px; margin: 90px auto; padding: 32px; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); text-align: center; }</style>
</head>
<body>
  <header class="site-header"><div class="container header-inner"><a class="brand" href="/"><span class="brand-ar">سيرتي</span><span class="brand-en">Seerty</span></a></div></header>
  <main class="container"><div class="empty-wrap">
    <h1>الرابط غير موجود أو انتهت صلاحيته</h1>
    <p style="color:var(--muted)">الطلبات غير المفعّلة أو المنتهية تُحذف تلقائيًا بعد مهلة الـ ${winHours} ساعة.</p>
    <a class="btn-primary" href="/studio">ابدأ CV جديد</a>
  </div></main>
</body>
</html>`;
  }

  let cv: CVData;
  try {
    cv = JSON.parse(order.cv_json) as CVData;
  } catch {
    cv = {
      fullName: 'Unknown',
      title: '',
      email: '',
      phone: '',
      location: '',
      links: '',
      summary: '',
      experience: [],
      projects: [],
      education: [],
      skills: [],
      certifications: [],
      languages: '',
    };
  }

  const photoDataUrl =
    order.photo_base64 && order.photo_mime
      ? `data:${order.photo_mime};base64,${order.photo_base64}`
      : null;

  const isApproved = order.status === 'approved';
  const isExpired = order.status === 'expired';
  const trackingUrl = `${origin}/order/${order.token}`;
  const waUrl = buildWhatsAppOrderUrl(trackingUrl, cv.fullName, order.template, settings.whatsappNumber);
  const expiresLabel = order.expires_at
    ? new Date(order.expires_at).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })
    : null;
  const tplLabel = TEMPLATE_LABELS[order.template as TemplateId]?.en ?? order.template;
  const sheetHtml = renderCvHtml(cv, order.template, photoDataUrl);
  const totalLeft = order.pdf_downloads_left + order.docx_downloads_left;
  const pdfCap = Math.max(settings.defaultPdfDownloads, order.pdf_downloads_left);
  const docxCap = Math.max(settings.defaultDocxDownloads, order.docx_downloads_left);
  const totalCap = pdfCap + docxCap;

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>طلبك — ${escapeHtml(cv.fullName)} | سيرتي</title>
  ${FONTS_LINK}
  <style>
    ${BASE_TOKENS_CSS}
    .order-layout {
      max-width: 1120px;
      margin: 28px auto 60px;
      padding-inline: 20px;
      display: grid;
      grid-template-columns: 380px minmax(0, 1fr);
      gap: 28px;
      align-items: start;
    }
    .order-layout > section,
    .panel {
      min-width: 0;
      max-width: 100%;
    }
    .panel {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 20px;
      display: grid;
      gap: 14px;
    }
    .status-pill {
      display: inline-flex;
      width: fit-content;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
    }
    .status-pending { background: var(--warn-bg); color: var(--warn); border: 1px solid var(--warn-line); }
    .status-approved { background: var(--accent-soft); color: var(--accent); border: 1px solid #B7D4C8; }
    .status-expired { background: var(--err-bg); color: var(--err); border: 1px solid var(--err-line); }
    .meta-line { font-size: 13.5px; color: var(--muted); margin: 0; }
    .dl-group { display: grid; gap: 10px; }
    .dl-row { display: grid; gap: 4px; }
    .dl-note { font-size: 12.5px; color: var(--muted); }
    .copy-row { display: flex; gap: 8px; }
    .copy-input {
      flex: 1;
      min-width: 0;
      padding: 8px 10px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      font-size: 12.5px;
      background: var(--bg);
      direction: ltr;
    }
    @media (max-width: 920px) {
      .order-layout {
        grid-template-columns: minmax(0, 1fr);
        padding-inline: 14px;
        margin-top: 16px;
        gap: 18px;
      }
      .panel { padding: 16px; }
      .a4-desk { padding: 10px; }
    }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/"><span class="brand-ar">سيرتي</span><span class="brand-en">Seerty</span></a>
      <a class="btn-secondary" href="/">← الرئيسية</a>
    </div>
  </header>

  <main class="order-layout">
    <section class="panel">
      <span class="status-pill status-${order.status}">
        ${isApproved ? 'مفعّل وجاهز للتنزيل' : isExpired ? 'انتهت المهلة' : 'في انتظار التفعيل'}
      </span>
      <div>
        <h1 style="margin:0 0 4px;font-size:22px">${escapeHtml(cv.fullName)}</h1>
        <p class="meta-line">القالب: <span class="ltr-iso">${escapeHtml(tplLabel)}</span></p>
        ${expiresLabel ? `<p class="meta-line">متاح حتى: ${escapeHtml(expiresLabel)}</p>` : ''}
      </div>

      ${
        order.status === 'pending'
          ? `
        <div class="notice-box notice-ok">
          الأداة مجانية حاليًا! احتفظ بهذا الرابط الخاص، واضغط زر واتساب بالأسفل لإرسال رسالة التفعيل الجاهزة؛ وبمجرد تفعيل طلبك اضغط «تحديث حالة الطلب» لتظهر أزرار تحميل PDF وWord بدون علامة مائية.
        </div>
        <a class="btn-wa" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">إرسال الطلب للتفعيل المجاني عبر واتساب</a>
        <button class="btn-secondary" id="refreshStatusBtn" type="button">تحديث حالة الطلب</button>
        <a class="btn-secondary" href="/studio?order=${escapeHtml(order.token)}">تعديل البيانات قبل التفعيل</a>
      `
          : ''
      }

      ${
        isApproved
          ? `
        <div class="notice-box notice-ok">
          تم التفعيل. تبقّى لك <strong>${totalLeft}</strong> من أصل ${totalCap} تحميلات (${pdfCap} PDF + ${docxCap} Word).
        </div>
        <div class="dl-group">
          <div class="dl-row">
            <a class="btn-primary ${order.pdf_downloads_left <= 0 ? 'disabled' : ''}"
               id="btnPdf"
               href="${order.pdf_downloads_left > 0 ? `/api/orders/${escapeHtml(order.token)}/download/pdf` : '#'}"
               ${order.pdf_downloads_left <= 0 ? 'aria-disabled="true" style="opacity:.45;pointer-events:none"' : ''}>
              تحميل PDF نظيف
            </a>
            <span class="dl-note" id="pdfLeftNote">متبقي: ${order.pdf_downloads_left} من ${pdfCap}</span>
          </div>
          <div class="dl-row">
            <a class="btn-secondary ${order.docx_downloads_left <= 0 ? 'disabled' : ''}"
               id="btnDocx"
               href="${order.docx_downloads_left > 0 ? `/api/orders/${escapeHtml(order.token)}/download/docx` : '#'}"
               ${order.docx_downloads_left <= 0 ? 'aria-disabled="true" style="opacity:.45;pointer-events:none"' : ''}>
              تحميل Word (DOCX)
            </a>
            <span class="dl-note" id="docxLeftNote">متبقي: ${order.docx_downloads_left} من ${docxCap}</span>
          </div>
        </div>
        <a class="btn-secondary" href="/studio?order=${escapeHtml(order.token)}">تعديل بيانات الـ CV</a>
      `
          : ''
      }

      ${
        isExpired
          ? `
        <div class="notice-box notice-err">
          انتهت مهلة الـ ${winHours} ساعة لهذا الطلب. يمكنك إنشاء CV جديد من الاستوديو.
        </div>
        <a class="btn-primary" href="/studio">ابدأ CV جديد</a>
      `
          : ''
      }

      <div style="border-top:1px solid var(--line-soft);padding-top:12px">
        <p class="meta-line" style="margin-bottom:6px">رابط المتابعة الخاص بك (لا تشاركه مع أحد):</p>
        <div class="copy-row">
          <input class="copy-input" id="orderLink" type="text" readonly value="${escapeHtml(trackingUrl)}" />
          <button class="btn-secondary" id="copyBtn" type="button" style="min-height:38px;padding:0 12px">نسخ</button>
        </div>
      </div>
    </section>

    <section>
      <div class="a4-desk" id="desk">
        <div class="a4-scale-box" id="scaleBox">
          <div class="a4-page ${isApproved ? 'allow-select' : ''}" id="a4Page">
            ${sheetHtml}
            ${
              !isApproved
                ? `<div class="wm-layer"><div class="wm-diag"><span>SEERTY</span><span>PREVIEW</span><span>SEERTY</span><span>PREVIEW</span></div><div class="wm-footer-ribbon">SEERTY — WATERMARKED PREVIEW</div></div>`
                : ''
            }
          </div>
        </div>
      </div>
    </section>
  </main>

  <script>
    const desk = document.getElementById('desk');
    const scaleBox = document.getElementById('scaleBox');
    const page = document.getElementById('a4Page');
    function fit() {
      if (!desk || !scaleBox || !page) return;
      const pad = desk.clientWidth < 460 ? 20 : 40;
      const avail = Math.max(200, desk.clientWidth - pad);
      const scale = Math.min(1, avail / 794);
      scaleBox.style.width = Math.round(794 * scale) + 'px';
      scaleBox.style.height = Math.round(1123 * scale) + 'px';
      page.style.transform = 'scale(' + scale + ')';
    }
    new ResizeObserver(fit).observe(desk);
    fit();

    const copyBtn = document.getElementById('copyBtn');
    const orderLink = document.getElementById('orderLink');
    copyBtn?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(orderLink.value);
        copyBtn.textContent = 'تم النسخ';
        setTimeout(() => copyBtn.textContent = 'نسخ', 1800);
      } catch {
        orderLink.select();
      }
    });

    document.getElementById('refreshStatusBtn')?.addEventListener('click', () => {
      location.reload();
    });

    // Refresh counters softly after user clicks a download link
    ['btnPdf', 'btnDocx'].forEach((id) => {
      document.getElementById(id)?.addEventListener('click', () => {
        setTimeout(() => location.reload(), 1800);
      });
    });
  </script>
</body>
</html>`;
}
