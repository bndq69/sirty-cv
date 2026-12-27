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
  approveOrder,
  cleanupExpiredOrders,
  createOrder,
  decrementDownloadCounter,
  deleteOrder,
  getOrderByToken,
  listOrdersForAdmin,
  updateOrderCv,
} from './lib/db';
import { generateCvPdf } from './exporters/pdf';
import { generateCvDocx } from './exporters/docx';
import { renderLandingPage } from './ui/landing';
import { renderStudioPage } from './ui/studio';
import { renderOrderPage } from './ui/order';
import { renderAdminPage } from './ui/admin';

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
    `# Seerty (سيرتي)\n\nEnglish-only, single-page A4, ATS-friendly CV builder with a bilingual Arabic RTL / English LTR interface.\n\n- Landing: ${origin}/\n- Studio: ${origin}/studio\n- Templates: Harvard Classic, Clean Tech (Jake's), Minimalist Modern\n- Exports: Server-side PDF (pdf-lib) and DOCX (docx), selectable single-column text\n`,
  );
});

// --- HTML Pages ---
app.get('/', (c) => {
  return c.html(renderLandingPage(getOrigin(c.req.url)));
});

app.get('/studio', (c) => {
  const tplParam = c.req.query('tpl');
  const orderParam = c.req.query('order');
  const initialTpl: TemplateId = isValidTemplate(tplParam) ? tplParam : 'harvard';
  const orderToken = orderParam && TOKEN_RE.test(orderParam) ? orderParam : null;
  return c.html(renderStudioPage(initialTpl, orderToken));
});

app.get('/order/:token', async (c) => {
  const token = c.req.param('token');
  if (!TOKEN_RE.test(token)) {
    return c.html(renderOrderPage(null, getOrigin(c.req.url)), 404);
  }
  const order = await getOrderByToken(c.env.DB, token);
  return c.html(renderOrderPage(order, getOrigin(c.req.url)), order ? 200 : 404);
});

app.get('/admin', async (c) => {
  const authed = await isAdminAuthed(c);
  return c.html(renderAdminPage(authed));
});

// --- Public Order API ---
app.post('/api/orders', async (c) => {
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
  await createOrder(c.env.DB, {
    token,
    template,
    cv: validated.data,
    photoBase64: photoRes.base64,
    photoMime: photoRes.mime,
  });

  const trackingPath = `/order/${token}`;
  const trackingUrl = `${getOrigin(c.req.url)}${trackingPath}`;
  console.log(JSON.stringify({ event: 'order_created', template, hasPhoto: Boolean(photoRes.mime) }));

  return c.json(
    {
      token,
      trackingPath,
      trackingUrl,
      whatsappUrl: buildWhatsAppOrderUrl(trackingUrl, validated.data.fullName, template),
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

  // Generate file FIRST so a transient failure never eats one of the user's paid downloads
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

app.get('/api/admin/orders', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const orders = await listOrdersForAdmin(c.env.DB);
  return c.json({ orders });
});

app.post('/api/admin/orders/:token/approve', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const token = c.req.param('token');
  if (!TOKEN_RE.test(token)) return c.json({ error: 'Invalid token' }, 400);
  const res = await approveOrder(c.env.DB, token);
  if (!res.ok) return c.json({ error: 'Order not pending or not found' }, 404);
  console.log(JSON.stringify({ event: 'order_approved' }));
  return c.json({ ok: true, expiresAt: res.expiresAt });
});

app.delete('/api/admin/orders/:token', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const token = c.req.param('token');
  if (!TOKEN_RE.test(token)) return c.json({ error: 'Invalid token' }, 400);
  const deleted = await deleteOrder(c.env.DB, token);
  if (!deleted) return c.json({ error: 'Not found' }, 404);
  return c.json({ ok: true });
});

app.post('/api/admin/cleanup', async (c) => {
  if (!(await isAdminAuthed(c))) return c.json({ error: 'Unauthorized' }, 401);
  const result = await cleanupExpiredOrders(c.env.DB);
  console.log(JSON.stringify({ event: 'manual_cleanup', ...result }));
  return c.json(result);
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
      cleanupExpiredOrders(env.DB).then((res) => {
        console.log(JSON.stringify({ event: 'cron_cleanup', ...res }));
      }),
    );
  },
} satisfies ExportedHandler<AppBindings>;
