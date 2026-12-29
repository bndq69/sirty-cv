import {
  ACCESS_WINDOW_MS,
  MAX_DOCX_DOWNLOADS,
  MAX_PDF_DOWNLOADS,
  type CVData,
  type TemplateId,
} from '../shared/schema';

export type OrderStatus = 'pending' | 'approved' | 'expired';

export interface OrderRow {
  id: number;
  token: string;
  status: OrderStatus;
  template: TemplateId;
  cv_json: string;
  photo_base64: string | null;
  photo_mime: 'image/jpeg' | 'image/png' | null;
  pdf_downloads_left: number;
  docx_downloads_left: number;
  created_at: number;
  approved_at: number | null;
  expires_at: number | null;
}

export interface AdminOrderSummary {
  token: string;
  status: OrderStatus;
  template: TemplateId;
  fullName: string;
  email: string;
  phone: string;
  hasPhoto: boolean;
  pdf_downloads_left: number;
  docx_downloads_left: number;
  created_at: number;
  approved_at: number | null;
  expires_at: number | null;
}

export async function createOrder(
  db: D1Database,
  params: {
    token: string;
    template: TemplateId;
    cv: CVData;
    photoBase64: string | null;
    photoMime: 'image/jpeg' | 'image/png' | null;
  },
): Promise<number> {
  const now = Date.now();
  await db
    .prepare(
      `INSERT INTO orders
        (token, status, template, cv_json, photo_base64, photo_mime, pdf_downloads_left, docx_downloads_left, created_at)
       VALUES (?, 'pending', ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      params.token,
      params.template,
      JSON.stringify(params.cv),
      params.photoBase64,
      params.photoMime,
      MAX_PDF_DOWNLOADS,
      MAX_DOCX_DOWNLOADS,
      now,
    )
    .run();
  return now;
}

export async function getOrderByToken(db: D1Database, token: string): Promise<OrderRow | null> {
  const row = await db
    .prepare(`SELECT * FROM orders WHERE token = ? LIMIT 1`)
    .bind(token)
    .first<OrderRow>();
  if (!row) return null;

  const now = Date.now();
  if (row.status === 'approved' && row.expires_at !== null && row.expires_at <= now) {
    return { ...row, status: 'expired' };
  }
  return row;
}

export async function updateOrderCv(
  db: D1Database,
  params: {
    token: string;
    template: TemplateId;
    cv: CVData;
    photoBase64?: string | null;
    photoMime?: 'image/jpeg' | 'image/png' | null;
    updatePhoto: boolean;
  },
): Promise<boolean> {
  const now = Date.now();
  // Allowed while pending (before activation) OR approved and not yet expired
  const sql = params.updatePhoto
    ? `UPDATE orders
       SET template = ?, cv_json = ?, photo_base64 = ?, photo_mime = ?
       WHERE token = ? AND (status = 'pending' OR (status = 'approved' AND expires_at > ?))`
    : `UPDATE orders
       SET template = ?, cv_json = ?
       WHERE token = ? AND (status = 'pending' OR (status = 'approved' AND expires_at > ?))`;

  const res = params.updatePhoto
    ? await db
        .prepare(sql)
        .bind(params.template, JSON.stringify(params.cv), params.photoBase64 ?? null, params.photoMime ?? null, params.token, now)
        .run()
    : await db.prepare(sql).bind(params.template, JSON.stringify(params.cv), params.token, now).run();

  return (res.meta?.changes ?? 0) > 0;
}

export async function approveOrder(db: D1Database, token: string): Promise<{ ok: boolean; expiresAt?: number }> {
  const now = Date.now();
  const expiresAt = now + ACCESS_WINDOW_MS;
  const res = await db
    .prepare(
      `UPDATE orders
       SET status = 'approved', approved_at = ?, expires_at = ?
       WHERE token = ? AND status = 'pending'`,
    )
    .bind(now, expiresAt, token)
    .run();

  if ((res.meta?.changes ?? 0) === 0) return { ok: false };
  return { ok: true, expiresAt };
}

export async function deleteOrder(db: D1Database, token: string): Promise<boolean> {
  const res = await db.prepare(`DELETE FROM orders WHERE token = ?`).bind(token).run();
  return (res.meta?.changes ?? 0) > 0;
}

export async function decrementDownloadCounter(
  db: D1Database,
  token: string,
  format: 'pdf' | 'docx',
): Promise<number | null> {
  const now = Date.now();
  const col = format === 'pdf' ? 'pdf_downloads_left' : 'docx_downloads_left';
  // Atomic check-and-decrement using RETURNING (supported by SQLite/D1)
  const row = await db
    .prepare(
      `UPDATE orders
       SET ${col} = ${col} - 1
       WHERE token = ? AND status = 'approved' AND expires_at > ? AND ${col} > 0
       RETURNING ${col} AS remaining`,
    )
    .bind(token, now)
    .first<{ remaining: number }>();
  return row ? row.remaining : null;
}

export async function listOrdersForAdmin(db: D1Database): Promise<AdminOrderSummary[]> {
  const now = Date.now();
  const { results } = await db
    .prepare(
      `SELECT token, status, template, cv_json, photo_mime, pdf_downloads_left, docx_downloads_left, created_at, approved_at, expires_at
       FROM orders
       ORDER BY created_at DESC
       LIMIT 100`,
    )
    .all<Pick<OrderRow, 'token' | 'status' | 'template' | 'cv_json' | 'photo_mime' | 'pdf_downloads_left' | 'docx_downloads_left' | 'created_at' | 'approved_at' | 'expires_at'>>();

  return (results ?? []).map((row) => {
    let fullName = '';
    let email = '';
    let phone = '';
    try {
      const parsed = JSON.parse(row.cv_json) as Partial<CVData>;
      fullName = parsed.fullName ?? '';
      email = parsed.email ?? '';
      phone = parsed.phone ?? '';
    } catch {
      // leave blank on corrupt JSON
    }
    const effectiveStatus: OrderStatus =
      row.status === 'approved' && row.expires_at !== null && row.expires_at <= now ? 'expired' : row.status;
    return {
      token: row.token,
      status: effectiveStatus,
      template: row.template,
      fullName,
      email,
      phone,
      hasPhoto: Boolean(row.photo_mime),
      pdf_downloads_left: row.pdf_downloads_left,
      docx_downloads_left: row.docx_downloads_left,
      created_at: row.created_at,
      approved_at: row.approved_at,
      expires_at: row.expires_at,
    };
  });
}

export async function cleanupExpiredOrders(db: D1Database): Promise<{ deletedPending: number; deletedExpired: number }> {
  const now = Date.now();
  const pendingCutoff = now - ACCESS_WINDOW_MS;

  const [pendingRes, expiredRes] = await db.batch([
    db.prepare(`DELETE FROM orders WHERE status = 'pending' AND created_at <= ?`).bind(pendingCutoff),
    db.prepare(`DELETE FROM orders WHERE status = 'expired' OR (status = 'approved' AND expires_at IS NOT NULL AND expires_at <= ?)`).bind(now),
  ]);

  return {
    deletedPending: pendingRes.meta?.changes ?? 0,
    deletedExpired: expiredRes.meta?.changes ?? 0,
  };
}
