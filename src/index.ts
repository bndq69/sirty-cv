import { Hono, type Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { AppBindings } from './env';
import {
  buildWhatsAppOrderUrl,
  isValidTemplate,
  MAX_PHOTO_BYTES,
  TEMPLATE_LABELS,
  validateCvInput,
  type CVData,
  type TemplateId,
} from './shared/schema';
import {
  base64ToBytes,
  createAdminSessionCookie,
  decodeAndValidatePhoto,
  generateToken,
  timingSafeEqualStrings,
  verifyAdminSessionCookie,
} from './lib/crypto';
import {
  adminUpdateOrder,
  approveOrder,
  cleanupExpiredOrders,
  createOrder,
  decrementDownloadCounter,
  deleteOrder,
  getOrderByToken,
  getOrderNote,
  listOrdersForAdmin,
  updateOrderCv,
  type OrderStatus,
} from './lib/db';
import {
  extractRequestMeta,
  getAdminDashboardData,
  getSiteSettings,
  isLikelyBot,
  markStudioSessionSubmitted,
  pruneOldAnalytics,
  recordPageVisit,
  recordServiceEvent,
  STUDIO_SESSION_ID_RE,
  updateSiteSettings,
  upsertStudioSession,
  validateStudioTelemetry,
} from './lib/analytics';
import { generateCvPdf } from './exporters/pdf';
import { generateCvDocx } from './exporters/docx';
import { renderLandingPage } from './ui/landing';
import { renderStudioPage } from './ui/studio';
import { renderOrderPage } from './ui/order';
import { renderAdminPage } from './ui/admin';
import { BASE_TOKENS_CSS, FONTS_LINK } from './ui/styles';

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="14" fill="#1B5E4A"/>
  <rect x="14" y="10" width="36" height="44" rx="4" fill="#F6F2EA"/>
  <rect x="20" y="18" width="16" height="4" rx="2" fill="#1B5E4A"/>
  <rect x="20" y="27" width="24" height="3" rx="1.5" fill="#1E1D1A" opacity="0.72"/>
  <rect x="20" y="34" width="24" height="3" rx="1.5" fill="#1E1D1A" opacity="0.45"/>
  <rect x="20" y="41" width="18" height="3" rx="1.5" fill="#1E1D1A" opacity="0.45"/>
</svg>`;

const OG_IMAGE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <rect width="1200" height="630" fill="#F6F2EA"/>
  <rect x="0" y="0" width="1200" height="10" fill="#1B5E4A"/>
  <rect x="74" y="108" width="7" height="58" rx="3.5" fill="#1B5E4A"/>
  <text x="102" y="160" font-family="Georgia, 'Times New Roman', serif" font-size="68" font-weight="700" fill="#1E1D1A">Seerty</text>
  <text x="342" y="158" font-family="Georgia, serif" font-size="50" font-weight="700" fill="#1B5E4A">· سيرتي</text>
  <text x="74" y="255" font-family="Inter, Arial, sans-serif" font-size="42" font-weight="700" fill="#1E1D1A">ATS-Friendly English CV</text>
  <text x="74" y="314" font-family="Inter, Arial, sans-serif" font-size="30" fill="#625D52">Single-Page A4 · 5 Distinct Templates</text>
  <text x="74" y="362" font-family="Inter, Arial, sans-serif" font-size="26" fill="#625D52">Clean Server-Side PDF &amp; DOCX Exports</text>
  <g transform="translate(74, 424)">
    <rect width="114" height="44" rx="6" fill="#111111"/>
    <text x="57" y="29" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">Harvard</text>
    <rect x="124" y="0" width="122" height="44" rx="6" fill="#FFFFFF" stroke="#D8CEBC" stroke-width="2"/>
    <text x="185" y="29" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#1E1D1A">Clean Tech</text>
    <rect x="256" y="0" width="114" height="44" rx="6" fill="#1B5E4A"/>
    <text x="313" y="29" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">Modern</text>
    <rect x="380" y="0" width="122" height="44" rx="6" fill="#1E3A5F"/>
    <text x="441" y="29" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">Executive</text>
    <rect x="512" y="0" width="104" height="44" rx="6" fill="#7C2D3A"/>
    <text x="564" y="29" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">Swiss</text>
  </g>
  <text x="74" y="556" font-family="Inter, Arial, sans-serif" font-size="22" fill="#625D52">seerty.islam-apps.workers.dev</text>
  <g transform="translate(776, 70)">
    <rect x="10" y="14" width="352" height="492" rx="4" fill="#1E1D1A" opacity="0.1"/>
    <rect width="352" height="492" rx="4" fill="#FFFFFF" stroke="#D8CEBC" stroke-width="2"/>
    <rect x="34" y="38" width="190" height="22" rx="3" fill="#1E1D1A"/>
    <rect x="34" y="70" width="142" height="10" rx="2" fill="#1B5E4A"/>
    <rect x="34" y="92" width="284" height="6" rx="2" fill="#D8CEBC"/>
    <line x1="34" y1="118" x2="318" y2="118" stroke="#1E1D1A" stroke-width="2"/>
    <rect x="34" y="138" width="104" height="10" rx="2" fill="#1B5E4A"/>
    <rect x="34" y="160" width="284" height="7" rx="2" fill="#625D52" opacity="0.55"/>
    <rect x="34" y="176" width="256" height="7" rx="2" fill="#625D52" opacity="0.4"/>
    <rect x="34" y="192" width="272" height="7" rx="2" fill="#625D52" opacity="0.4"/>
    <line x1="34" y1="222" x2="318" y2="222" stroke="#D8CEBC" stroke-width="1.5"/>
    <rect x="34" y="242" width="128" height="10" rx="2" fill="#1B5E4A"/>
    <rect x="34" y="266" width="198" height="10" rx="2" fill="#1E1D1A" opacity="0.8"/>
    <rect x="256" y="266" width="62" height="9" rx="2" fill="#625D52" opacity="0.45"/>
    <rect x="34" y="288" width="284" height="7" rx="2" fill="#625D52" opacity="0.4"/>
    <rect x="34" y="304" width="268" height="7" rx="2" fill="#625D52" opacity="0.4"/>
    <rect x="34" y="328" width="182" height="10" rx="2" fill="#1E1D1A" opacity="0.8"/>
    <rect x="256" y="328" width="62" height="9" rx="2" fill="#625D52" opacity="0.45"/>
    <rect x="34" y="350" width="284" height="7" rx="2" fill="#625D52" opacity="0.4"/>
    <rect x="34" y="366" width="244" height="7" rx="2" fill="#625D52" opacity="0.4"/>
    <line x1="34" y1="396" x2="318" y2="396" stroke="#D8CEBC" stroke-width="1.5"/>
    <rect x="34" y="416" width="90" height="10" rx="2" fill="#1B5E4A"/>
    <rect x="34" y="438" width="284" height="7" rx="2" fill="#625D52" opacity="0.45"/>
    <rect x="34" y="454" width="220" height="7" rx="2" fill="#625D52" opacity="0.35"/>
  </g>
</svg>`;

function renderNotFoundPage(): string {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>الصفحة غير موجودة — سيرتي (Seerty)</title>
  ${FONTS_LINK}
  <style>
    ${BASE_TOKENS_CSS}
    .nf-wrap {
      max-width: 540px;
      margin: 88px auto;
      padding: 36px 28px;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      text-align: center;
      display: grid;
      gap: 14px;
    }
    .nf-code {
      font-family: var(--font-display);
      font-size: 62px;
      line-height: 1;
      color: var(--accent);
      margin: 0;
    }
    .nf-actions {
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 6px;
    }
    .btn-ghost {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 42px;
      padding: 0 18px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      text-decoration: none;
      color: var(--ink);
      font-weight: 600;
      font-size: 14px;
    }
    .btn-ghost:hover { border-color: var(--ink); }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="/"><span class="brand-ar">سيرتي</span><span class="brand-en">Seerty</span></a>
    </div>
  </header>
  <main class="container">
    <div class="nf-wrap">
      <p class="nf-code">404</p>
      <h1 style="margin:0;font-size:24px;">الصفحة غير موجودة</h1>
      <p style="margin:0;color:var(--muted);">الرابط الذي فتحته غير متاح أو ربما تم حذفه. يمكنك العودة للرئيسية أو بدء CV جديد في الاستوديو.</p>
      <div class="nf-actions">
        <a class="btn-primary" href="/">العودة للرئيسية</a>
        <a class="btn-ghost" href="/studio">افتح الاستوديو</a>
      </div>
    </div>
  </main>
</body>
</html>`;
}

const ADMIN_COOKIE = 'seerty_admin';
const TOKEN_RE = /^[A-Za-z0-9_-]{32,64}$/;

const app = new Hono<{ Bindings: AppBindings }>();

// Baseline security headers for every response
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('X-Frame-Options', 'DENY');
});

function getOrigin(urlStr: string): string {
  return new URL(urlStr).origin;
}

async function isAdminAuthed(c: Context<{ Bindings: AppBindings }>): Promise<boolean> {
  const secret = c.env.ADMIN_PASSWORD;
  if (!secret) return false;
  const cookie = getCookie(c, ADMIN_COOKIE);
  return verifyAdminSessionCookie(cookie, secret);
}

function safeWaitUntil(c: Context<{ Bindings: AppBindings }>, promise: Promise<unknown>): void {
  const wrapped = promise.catch((err) => {
    console.error(
      JSON.stringify({
        event: 'background_task_failed',
        error: err instanceof Error ? err.message : String(err),
      }),
    );
  });
  try {
    c.executionCtx.waitUntil(wrapped);
  } catch {
    // Fallback if executionCtx is unavailable in test harnesses
  }
}

function queueVisitLog(c: Context<{ Bindings: AppBindings }>, path: '/' | '/studio' | '/order'): void {
  if (isLikelyBot(c.req.raw)) return;
  const task = (async () => {
    if (await isAdminAuthed(c)) return;
    const meta = await extractRequestMeta(c.req.raw, c.env.ADMIN_PASSWORD || '');
    await recordPageVisit(c.env.DB, { path, meta });
  })();
  safeWaitUntil(c, task);
}

// --- Brand & SEO static SVG assets ---
app.get('/favicon.svg', (c) => {
  return c.body(FAVICON_SVG, 200, {
    'Content-Type': 'image/svg+xml; charset=utf-8',
    'Cache-Control': 'public, max-age=86400',
  });
});

app.get('/favicon.ico', (c) => {
  return c.body(FAVICON_SVG, 200, {
    'Content-Type': 'image/svg+xml; charset=utf-8',
    'Cache-Control': 'public, max-age=86400',
  });
});

app.get('/og-image.svg', (c) => {
  return c.body(OG_IMAGE_SVG, 200, {
    'Content-Type': 'image/svg+xml; charset=utf-8',
    'Cache-Control': 'public, max-age=86400',
  });
});

// --- SEO utility routes ---
app.get('/robots.txt', (c) => {
  const origin = getOrigin(c.req.url);
  return c.text(`User-agent: *\nAllow: /\nDisallow: /order/\nDisallow: /admin\nDisallow: /api/\nSitemap: ${origin}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (c) => {
  const origin = getOrigin(c.req.url);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${origin}/</loc></url>
  <url><loc>${origin}/studio</loc></url>
</urlset>`;
  return c.body(xml, 200, { 'Content-Type': 'application/xml; charset=utf-8' });
});

app.get('/llms.txt', (c) => {
  const origin = getOrigin(c.req.url);
  return c.text(
    `# Seerty (سيرتي)\n\nEnglish-only, single-page A4, ATS-friendly CV builder with a bilingual Arabic RTL / English LTR interface.\n\n- Landing: ${origin}/\n- Studio: ${origin}/studio\n- Templates: Harvard Classic, Clean Tech (Jake's), Minimalist Modern, Executive Banner, Swiss Corporate\n- Customization: 6 curated executive accent colors and 3 ATS-safe font styles (default, serif, sans, hybrid)\n- Exports: Server-side PDF (pdf-lib) and DOCX (docx), selectable single-column text\n`,
  );
});

// --- HTML Pages ---
app.get('/', async (c) => {
  const settings = await getSiteSettings(c.env.DB);
  queueVisitLog(c, '/');
  return c.html(renderLandingPage(getOrigin(c.req.url), settings));
});

app.get('/studio', async (c) => {
  const tplParam = c.req.query('tpl');
  const orderParam = c.req.query('order');
  const initialTpl: TemplateId = isValidTemplate(tplParam) ? tplParam : 'harvard';
  const orderToken = orderParam && TOKEN_RE.test(orderParam) ? orderParam : null;
  const settings = await getSiteSettings(c.env.DB);
  queueVisitLog(c, '/studio');
  return c.html(renderStudioPage(initialTpl, orderToken, getOrigin(c.req.url), settings));
});

app.get('/order/:token', async (c) => {
  const token = c.req.param('token');
  if (!TOKEN_RE.test(token)) {
    return c.html(renderOrderPage(null, getOrigin(c.req.url)), 404);
  }
  const [order, settings] = await Promise.all([
    getOrderByToken(c.env.DB, token),
    getSiteSettings(c.env.DB),
  ]);
  if (order) queueVisitLog(c, '/order');
  return c.html(renderOrderPage(order, getOrigin(c.req.url), settings), order ? 200 : 404);
});

app.get('/admin', async (c) => {
  const authed = await isAdminAuthed(c);
  return c.html(renderAdminPage(authed));
});

// --- Public Studio Telemetry (non-PII, bot & admin filtered) ---
app.post('/api/telemetry/studio', async (c) => {
  if (isLikelyBot(c.req.raw) || (await isAdminAuthed(c))) {
    return c.body(null, 204);
  }

  const contentLength = Number(c.req.header('Content-Length') || 0);
  if (contentLength > 8192) {
    return c.body(null, 204);
  }

  let rawText: string;
  try {
    rawText = await c.req.text();
  } catch {
    return c.body(null, 204);
  }
  if (!rawText || rawText.length > 8192) {
    return c.body(null, 204);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return c.body(null, 204);
  }

  const input = validateStudioTelemetry(parsed);
  if (!input) {
    return c.body(null, 204);
  }

  const explicitRef =
    typeof parsed === 'object' && parsed && 'referrer' in parsed && typeof (parsed as Record<string, unknown>).referrer === 'string'
      ? String((parsed as Record<string, unknown>).referrer)
      : undefined;

  const task = (async () => {
    const meta = await extractRequestMeta(c.req.raw, c.env.ADMIN_PASSWORD || '', explicitRef, input.uiLang);
    await upsertStudioSession(c.env.DB, input, meta);
  })();
  safeWaitUntil(c, task);

  return c.body(null, 204);
});

// --- Public Order API ---
app.post('/api/orders', async (c) => {
  const settings = await getSiteSettings(c.env.DB);
  if (!settings.acceptingOrders) {
    return c.json(
      {
        error: settings.pausedMessageAr,
        errorEn: settings.pausedMessageEn,
        paused: true,
      },
      503,
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await c.req.json<Record<string, unknown>>();
  } catch {
    return c.json({ error: 'Invalid JSON body.' }, 400);
  }

  const template: TemplateId = isValidTemplate(body.template) ? body.template : 'harvard';
  const validated = validateCvInput(body.cv);
  if (!validated.ok) {
    return c.json({ error: validated.error, arabicFields: validated.arabicFields }, 400);
  }

  const photoRes = decodeAndValidatePhoto(body.photoBase64, body.photoMime, MAX_PHOTO_BYTES);
  if (!photoRes.ok) {
    return c.json({ error: photoRes.error }, 400);
  }

  const token = generateToken(32);
  const created = await createOrder(c.env.DB, {
    token,
    template,
    cv: validated.data,
    photoBase64: photoRes.base64,
    photoMime: photoRes.mime,
    pdfDownloads: settings.defaultPdfDownloads,
    docxDownloads: settings.defaultDocxDownloads,
    autoApprove: settings.autoApproveOrders,
    accessWindowHours: settings.accessWindowHours,
  });

  const studioSessionId =
    typeof body.studioSessionId === 'string' && STUDIO_SESSION_ID_RE.test(body.studioSessionId.trim())
      ? body.studioSessionId.trim()
      : null;

  const eventTasks: Promise<unknown>[] = [
    recordServiceEvent(c.env.DB, {
      eventType: 'order_created',
      template,
      meta: { hasPhoto: Boolean(photoRes.mime), autoApproved: settings.autoApproveOrders },
    }),
  ];
  if (settings.autoApproveOrders) {
    eventTasks.push(
      recordServiceEvent(c.env.DB, {
        eventType: 'order_auto_approved',
        template,
        meta: { accessWindowHours: settings.accessWindowHours },
      }),
    );
  }
  if (studioSessionId) {
    eventTasks.push(markStudioSessionSubmitted(c.env.DB, studioSessionId, token));
  }
  safeWaitUntil(c, Promise.allSettled(eventTasks));

  const trackingPath = `/order/${token}`;
  const trackingUrl = `${getOrigin(c.req.url)}${trackingPath}`;
  console.log(
    JSON.stringify({
      event: 'order_created',
      template,
      hasPhoto: Boolean(photoRes.mime),
      autoApproved: settings.autoApproveOrders,
    }),
  );

  return c.json(
    {
      token,
      status: created.status,
      trackingPath,
      trackingUrl,
      whatsappUrl: buildWhatsAppOrderUrl(trackingUrl, validated.data.fullName, template, settings.whatsappNumber),
    },
    201,
  );
});

app.get('/api/orders/:token', async (c) => {
  const token = c.req.param('token');
  if (!TOKEN_RE.test(token)) return c.json({ error: 'Not found.' }, 404);
  const order = await getOrderByToken(c.env.DB, token);
  if (!order) return c.json({ error: 'Not found.' }, 404);

  let cv: CVData;
  try {
    cv = JSON.parse(order.cv_json) as CVData;
  } catch {
    return c.json({ error: 'Corrupt order data.' }, 500);
  }

  return c.json({
    status: order.status,
    template: order.template,
    cv,
    photoBase64: order.photo_base64,
    photoMime: order.photo_mime,
    pdfDownloadsLeft: order.pdf_downloads_left,
    docxDownloadsLeft: order.docx_downloads_left,
    createdAt: order.created_at,
    approvedAt: order.approved_at,
    expiresAt: order.expires_at,
  });
});

app.put('/api/orders/:token', async (c) => {
  const token = c.req.param('token');
  if (!TOKEN_RE.test(token)) return c.json({ error: 'Not found.' }, 404);

  let body: Record<string, unknown>;
  try {
    body = await c.req.json<Record<string, unknown>>();
  } catch {
    return c.json({ error: 'Invalid JSON body.' }, 400);
  }

  const template: TemplateId = isValidTemplate(body.template) ? body.template : 'harvard';
  const validated = validateCvInput(body.cv);
  if (!validated.ok) {
    return c.json({ error: validated.error, arabicFields: validated.arabicFields }, 400);
  }

  const updatePhoto = 'photoBase64' in body;
  let photoBase64: string | null | undefined;
  let photoMime: 'image/jpeg' | 'image/png' | null | undefined;
  if (updatePhoto) {
    const photoRes = decodeAndValidatePhoto(body.photoBase64, body.photoMime, MAX_PHOTO_BYTES);
    if (!photoRes.ok) return c.json({ error: photoRes.error }, 400);
    photoBase64 = photoRes.base64;
    photoMime = photoRes.mime;
  }

  const updated = await updateOrderCv(c.env.DB, {
    token,
    template,
    cv: validated.data,
    photoBase64,
    photoMime,
    updatePhoto,
  });

  if (!updated) {
    return c.json({ error: 'Order not found or access window has expired.' }, 403);
  }

  return c.json({ ok: true, trackingPath: `/order/${token}` });
});

app.get('/api/orders/:token/download/:format', async (c) => {
  const token = c.req.param('token');
  const format = c.req.param('format');
  if (!TOKEN_RE.test(token)) return c.json({ error: 'Not found.' }, 404);
  if (format !== 'pdf' && format !== 'docx') return c.json({ error: 'Unsupported format.' }, 400);

  const order = await getOrderByToken(c.env.DB, token);
  if (!order) return c.json({ error: 'Order not found.' }, 404);
  if (order.status !== 'approved') return c.json({ error: 'Order is not active or has expired.' }, 403);

  const currentLeft = format === 'pdf' ? order.pdf_downloads_left : order.docx_downloads_left;
  if (currentLeft <= 0) {
    return c.json({ error: `No ${format.toUpperCase()} downloads remaining.` }, 403);
  }

  let cv: CVData;
  try {
    cv = JSON.parse(order.cv_json) as CVData;
  } catch {
    return c.json({ error: 'Invalid CV data.' }, 500);
  }

  const photo =
    order.photo_base64 && order.photo_mime
      ? { bytes: base64ToBytes(order.photo_base64), mime: order.photo_mime }
      : null;

  // Generate file FIRST so a transient failure never eats one of the user's downloads
  let fileBytes: Uint8Array;
  let cpuMs: number;
  try {
    if (format === 'pdf') {
      const res = await generateCvPdf(cv, order.template, photo);
      fileBytes = res.bytes;
      cpuMs = res.cpuMs;
    } else {
      const res = await generateCvDocx(cv, order.template, photo);
      fileBytes = res.bytes;
      cpuMs = res.cpuMs;
    }
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'export_failed',
        format,
        template: order.template,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    safeWaitUntil(
      c,
      recordServiceEvent(c.env.DB, {
        eventType: 'export_error',
        template: order.template,
        format,
        meta: { message: error instanceof Error ? error.message.slice(0, 140) : String(error).slice(0, 140) },
      }),
    );
    return c.json({ error: 'Failed to generate document.' }, 500);
  }

  // Atomically decrement counter only after successful generation
  const remaining = await decrementDownloadCounter(c.env.DB, token, format);
  if (remaining === null) {
    return c.json({ error: `No ${format.toUpperCase()} downloads remaining.` }, 403);
  }

  const safeName = (cv.fullName || 'cv').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cv';
  const ext = format === 'pdf' ? 'pdf' : 'docx';
  const contentType =
    format === 'pdf'
      ? 'application/pdf'
      : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  safeWaitUntil(
    c,
    recordServiceEvent(c.env.DB, {
      eventType: format === 'pdf' ? 'download_pdf' : 'download_docx',
      template: order.template,
      format,
      cpuMs,
    }),
  );

  console.log(
    JSON.stringify({
      event: 'export_downloaded',
      format,
      template: order.template,
      label: TEMPLATE_LABELS[order.template].en,
      bytes: fileBytes.byteLength,
      cpuMs,
      remaining,
    }),
  );

  return new Response(new Uint8Array(fileBytes), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="${safeName}-${order.template}.${ext}"`,
      'Cache-Control': 'no-store',
      'X-Downloads-Remaining': String(remaining),
    },
  });
});

// --- Admin Auth & API ---
app.post('/api/admin/login', async (c) => {
  const secret = c.env.ADMIN_PASSWORD;
  if (!secret) {
    return c.json({ error: 'ADMIN_PASSWORD secret is not configured.' }, 500);
  }
  let body: { password?: unknown };
  try {
    body = await c.req.json<{ password?: unknown }>();
  } catch {
    return c.json({ error: 'Invalid request.' }, 400);
  }
  const provided = typeof body.password === 'string' ? body.password : '';
  const match = await timingSafeEqualStrings(provided, secret);
  if (!match) {
    return c.json({ error: 'كلمة المرور غير صحيحة.' }, 401);
  }
  const session = await createAdminSessionCookie(secret);
  const isHttps = new URL(c.req.url).protocol === 'https:';
  setCookie(c, ADMIN_COOKIE, session, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'Strict',
    path: '/',
    maxAge: 12 * 60 * 60,
  });
  return c.json({ ok: true });
});

app.post('/api/admin/logout', (c) => {
  deleteCookie(c, ADMIN_COOKIE, { path: '/' });
  return c.json({ ok: true });
});

app.get('/api/admin/dashboard', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const days = Number(c.req.query('days') || '7');
  const data = await getAdminDashboardData(c.env.DB, Number.isFinite(days) ? days : 7);
  return c.json(data);
});

app.get('/api/admin/orders', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const orders = await listOrdersForAdmin(c.env.DB);
  const counts = {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    approved: orders.filter((o) => o.status === 'approved').length,
    expired: orders.filter((o) => o.status === 'expired').length,
  };
  return c.json({ orders, counts });
});

app.get('/api/admin/orders/:token', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const token = c.req.param('token');
  if (!TOKEN_RE.test(token)) return c.json({ error: 'Invalid token' }, 400);
  const order = await getOrderByToken(c.env.DB, token);
  if (!order) return c.json({ error: 'Not found' }, 404);
  const adminNote = await getOrderNote(c.env.DB, token);

  let cv: CVData;
  try {
    cv = JSON.parse(order.cv_json) as CVData;
  } catch {
    return c.json({ error: 'Corrupt order data.' }, 500);
  }

  return c.json({
    token: order.token,
    status: order.status,
    template: order.template,
    cv,
    photoDataUrl:
      order.photo_base64 && order.photo_mime
        ? `data:${order.photo_mime};base64,${order.photo_base64}`
        : null,
    pdfDownloadsLeft: order.pdf_downloads_left,
    docxDownloadsLeft: order.docx_downloads_left,
    createdAt: order.created_at,
    approvedAt: order.approved_at,
    expiresAt: order.expires_at,
    adminNote,
  });
});

app.patch('/api/admin/orders/:token', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const token = c.req.param('token');
  if (!TOKEN_RE.test(token)) return c.json({ error: 'Invalid token' }, 400);

  let body: Record<string, unknown>;
  try {
    body = await c.req.json<Record<string, unknown>>();
  } catch {
    return c.json({ error: 'Invalid JSON body.' }, 400);
  }

  const settings = await getSiteSettings(c.env.DB);
  const status: OrderStatus | undefined =
    body.status === 'pending' || body.status === 'approved' || body.status === 'expired'
      ? body.status
      : undefined;

  const res = await adminUpdateOrder(
    c.env.DB,
    token,
    {
      status,
      extendHours: typeof body.extendHours === 'number' ? body.extendHours : undefined,
      pdfDownloadsLeft: typeof body.pdfDownloadsLeft === 'number' ? body.pdfDownloadsLeft : undefined,
      docxDownloadsLeft: typeof body.docxDownloadsLeft === 'number' ? body.docxDownloadsLeft : undefined,
      adminNote: typeof body.adminNote === 'string' ? body.adminNote : undefined,
    },
    settings.accessWindowHours,
  );
  if (!res.ok) return c.json({ error: 'Order not found' }, 404);

  if (res.transitionedToApproved) {
    safeWaitUntil(
      c,
      recordServiceEvent(c.env.DB, {
        eventType: 'order_approved',
        template: res.order.template,
        meta: { source: 'admin_patch' },
      }),
    );
  }
  return c.json({ ok: true, order: res.order });
});

app.post('/api/admin/orders/:token/approve', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const token = c.req.param('token');
  if (!TOKEN_RE.test(token)) return c.json({ error: 'Invalid token' }, 400);
  const settings = await getSiteSettings(c.env.DB);
  const res = await approveOrder(c.env.DB, token, settings.accessWindowHours);
  if (!res.ok) return c.json({ error: 'Order not pending or not found' }, 404);
  safeWaitUntil(
    c,
    recordServiceEvent(c.env.DB, {
      eventType: 'order_approved',
      meta: { accessWindowHours: settings.accessWindowHours },
    }),
  );
  console.log(JSON.stringify({ event: 'order_approved' }));
  return c.json({ ok: true, expiresAt: res.expiresAt });
});

app.get('/api/admin/orders/:token/export/:format', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const token = c.req.param('token');
  const format = c.req.param('format');
  if (!TOKEN_RE.test(token)) return c.json({ error: 'Invalid token' }, 400);
  if (format !== 'pdf' && format !== 'docx') return c.json({ error: 'Unsupported format.' }, 400);

  const order = await getOrderByToken(c.env.DB, token);
  if (!order) return c.json({ error: 'Order not found.' }, 404);

  let cv: CVData;
  try {
    cv = JSON.parse(order.cv_json) as CVData;
  } catch {
    return c.json({ error: 'Invalid CV data.' }, 500);
  }

  const photo =
    order.photo_base64 && order.photo_mime
      ? { bytes: base64ToBytes(order.photo_base64), mime: order.photo_mime }
      : null;

  let fileBytes: Uint8Array;
  try {
    if (format === 'pdf') {
      const res = await generateCvPdf(cv, order.template, photo);
      fileBytes = res.bytes;
    } else {
      const res = await generateCvDocx(cv, order.template, photo);
      fileBytes = res.bytes;
    }
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'admin_export_failed',
        format,
        template: order.template,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
    return c.json({ error: 'Failed to generate document.' }, 500);
  }

  const safeName = (cv.fullName || 'cv').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cv';
  const ext = format === 'pdf' ? 'pdf' : 'docx';
  const contentType =
    format === 'pdf'
      ? 'application/pdf'
      : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  return new Response(new Uint8Array(fileBytes), {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': `attachment; filename="admin-${safeName}-${order.template}.${ext}"`,
      'Cache-Control': 'no-store',
    },
  });
});

app.delete('/api/admin/orders/:token', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const token = c.req.param('token');
  if (!TOKEN_RE.test(token)) return c.json({ error: 'Invalid token' }, 400);
  const deleted = await deleteOrder(c.env.DB, token);
  if (!deleted) return c.json({ error: 'Not found' }, 404);
  safeWaitUntil(c, recordServiceEvent(c.env.DB, { eventType: 'order_deleted' }));
  return c.json({ ok: true });
});

app.get('/api/admin/settings', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const settings = await getSiteSettings(c.env.DB);
  return c.json({ settings });
});

app.put('/api/admin/settings', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  let body: Record<string, unknown>;
  try {
    body = await c.req.json<Record<string, unknown>>();
  } catch {
    return c.json({ error: 'Invalid JSON body.' }, 400);
  }
  const settings = await updateSiteSettings(c.env.DB, body);
  console.log(
    JSON.stringify({
      event: 'settings_updated',
      acceptingOrders: settings.acceptingOrders,
      autoApproveOrders: settings.autoApproveOrders,
      announcementEnabled: settings.announcementEnabled,
    }),
  );
  return c.json({ ok: true, settings });
});

app.post('/api/admin/cleanup', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  let body: Record<string, unknown> = {};
  try {
    const text = await c.req.text();
    if (text) body = JSON.parse(text) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const settings = await getSiteSettings(c.env.DB);
  const result = await cleanupExpiredOrders(c.env.DB, settings.accessWindowHours);
  let analyticsPruned: { deletedVisits: number; deletedSessions: number } | null = null;
  if (typeof body.pruneAnalyticsDays === 'number' && Number.isFinite(body.pruneAnalyticsDays)) {
    const days = Math.max(7, Math.min(365, Math.round(body.pruneAnalyticsDays)));
    analyticsPruned = await pruneOldAnalytics(c.env.DB, days);
  }

  safeWaitUntil(
    c,
    recordServiceEvent(c.env.DB, {
      eventType: 'manual_cleanup',
      meta: { ...result, ...(analyticsPruned ? analyticsPruned : {}) },
    }),
  );
  console.log(JSON.stringify({ event: 'manual_cleanup', ...result, analyticsPruned }));
  return c.json({ ...result, analyticsPruned });
});

app.notFound((c) => {
  const pathname = new URL(c.req.url).pathname;
  if (pathname.startsWith('/api/')) {
    return c.json({ error: 'Not found.' }, 404);
  }
  return c.html(renderNotFoundPage(), 404);
});

app.onError((err, c) => {
  console.error(
    JSON.stringify({
      event: 'unhandled_error',
      path: new URL(c.req.url).pathname,
      error: err instanceof Error ? err.message : String(err),
    }),
  );
  return c.json({ error: 'Internal server error' }, 500);
});

export default {
  fetch: app.fetch,
  async scheduled(_controller: ScheduledController, env: AppBindings, ctx: ExecutionContext) {
    ctx.waitUntil(
      (async () => {
        const settings = await getSiteSettings(env.DB);
        const res = await cleanupExpiredOrders(env.DB, settings.accessWindowHours);
        const pruned = await pruneOldAnalytics(env.DB, 90);
        await recordServiceEvent(env.DB, {
          eventType: 'cron_cleanup',
          meta: { ...res, ...pruned },
        });
        console.log(JSON.stringify({ event: 'cron_cleanup', ...res, ...pruned }));
      })().catch((err) => {
        console.error(
          JSON.stringify({
            event: 'cron_cleanup_failed',
            error: err instanceof Error ? err.message : String(err),
          }),
        );
      }),
    );
  },
} satisfies ExportedHandler<AppBindings>;
