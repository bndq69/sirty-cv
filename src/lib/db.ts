import {
  ACCESS_WINDOW_MS,
  MAX_DOCX_DOWNLOADS,
  MAX_PDF_DOWNLOADS,
  resolveCvTheme,
  type CVData,
  type TemplateId,
} from '../shared/schema';
import { ensureDashboardTables, isMissingTableError } from './analytics';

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
  title: string;
  email: string;
  phone: string;
  location: string;
  hasPhoto: boolean;
  accent: string;
  font: string;
  expCount: number;
  projCount: number;
  eduCount: number;
  skillCount: number;
  pdf_downloads_left: number;
  docx_downloads_left: number;
  created_at: number;
  approved_at: number | null;
  expires_at: number | null;
  adminNote: string;
}

function clampCount(val: unknown, fallback: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function toOrderSummary(
  row: Pick<
    OrderRow,
    | 'token'
    | 'status'
    | 'template'
    | 'cv_json'
    | 'photo_mime'
    | 'pdf_downloads_left'
    | 'docx_downloads_left'
    | 'created_at'
    | 'approved_at'
    | 'expires_at'
  >,
  adminNote: string,
  now: number,
): AdminOrderSummary {
  let fullName = '';
  let title = '';
  let email = '';
  let phone = '';
  let location = '';
  let accent = '';
  let font = 'default';
  let expCount = 0;
  let projCount = 0;
  let eduCount = 0;
  let skillCount = 0;

  try {
    const parsed = JSON.parse(row.cv_json) as Partial<CVData>;
    fullName = parsed.fullName ?? '';
    title = parsed.title ?? '';
    email = parsed.email ?? '';
    phone = parsed.phone ?? '';
    location = parsed.location ?? '';
    expCount = Array.isArray(parsed.experience) ? parsed.experience.length : 0;
    projCount = Array.isArray(parsed.projects) ? parsed.projects.length : 0;
    eduCount = Array.isArray(parsed.education) ? parsed.education.length : 0;
    skillCount = Array.isArray(parsed.skills) ? parsed.skills.length : 0;
    const theme = resolveCvTheme(row.template, parsed.style);
    accent = theme.accentId;
    font = theme.fontId;
  } catch {
    const theme = resolveCvTheme(row.template);
    accent = theme.accentId;
    font = theme.fontId;
  }

  const effectiveStatus: OrderStatus =
    row.status === 'approved' && row.expires_at !== null && row.expires_at <= now ? 'expired' : row.status;

  return {
    token: row.token,
    status: effectiveStatus,
    template: row.template,
    fullName,
    title,
    email,
    phone,
    location,
    hasPhoto: Boolean(row.photo_mime),
    accent,
    font,
    expCount,
    projCount,
    eduCount,
    skillCount,
    pdf_downloads_left: row.pdf_downloads_left,
    docx_downloads_left: row.docx_downloads_left,
    created_at: row.created_at,
    approved_at: row.approved_at,
    expires_at: row.expires_at,
    adminNote,
  };
}

export async function createOrder(
  db: D1Database,
  params: {
    token: string;
    template: TemplateId;
    cv: CVData;
    photoBase64: string | null;
    photoMime: 'image/jpeg' | 'image/png' | null;
    pdfDownloads?: number;
    docxDownloads?: number;
    autoApprove?: boolean;
    accessWindowHours?: number;
  },
): Promise<{ createdAt: number; status: OrderStatus; approvedAt: number | null; expiresAt: number | null }> {
  const now = Date.now();
  const pdfQuota = clampCount(params.pdfDownloads, MAX_PDF_DOWNLOADS, 1, 20);
  const docxQuota = clampCount(params.docxDownloads, MAX_DOCX_DOWNLOADS, 1, 20);
  const windowHours = clampCount(params.accessWindowHours, 72, 1, 720);
  const status: OrderStatus = params.autoApprove ? 'approved' : 'pending';
  const approvedAt = params.autoApprove ? now : null;
  const expiresAt = params.autoApprove ? now + windowHours * 3_600_000 : null;

  await db
    .prepare(
      `INSERT INTO orders
        (token, status, template, cv_json, photo_base64, photo_mime, pdf_downloads_left, docx_downloads_left, created_at, approved_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      params.token,
      status,
      params.template,
      JSON.stringify(params.cv),
      params.photoBase64,
      params.photoMime,
      pdfQuota,
      docxQuota,
      now,
      approvedAt,
      expiresAt,
    )
    .run();

  return { createdAt: now, status, approvedAt, expiresAt };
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

export async function approveOrder(
  db: D1Database,
  token: string,
  accessWindowHours = 72,
): Promise<{ ok: boolean; expiresAt?: number }> {
  const now = Date.now();
  const windowMs = clampCount(accessWindowHours, 72, 1, 720) * 3_600_000;
  const expiresAt = now + windowMs;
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

export async function getOrderNote(db: D1Database, token: string): Promise<string> {
  try {
    const row = await db
      .prepare(`SELECT admin_note FROM order_meta WHERE token = ? LIMIT 1`)
      .bind(token)
      .first<{ admin_note: string }>();
    return row?.admin_note ?? '';
  } catch (err) {
    if (isMissingTableError(err)) return '';
    throw err;
  }
}

export async function setOrderNote(db: D1Database, token: string, note: string): Promise<void> {
  const cleanNote = note.trim().slice(0, 500);
  const now = Date.now();
  const exec = () =>
    cleanNote
      ? db
          .prepare(
            `INSERT INTO order_meta (token, admin_note, updated_at)
             VALUES (?, ?, ?)
             ON CONFLICT(token) DO UPDATE SET admin_note = excluded.admin_note, updated_at = excluded.updated_at`,
          )
          .bind(token, cleanNote, now)
          .run()
      : db.prepare(`DELETE FROM order_meta WHERE token = ?`).bind(token).run();

  try {
    await exec();
  } catch (err) {
    if (isMissingTableError(err)) {
      await ensureDashboardTables(db);
      await exec();
    } else {
      throw err;
    }
  }
}

export interface AdminOrderPatch {
  status?: OrderStatus;
  extendHours?: number;
  pdfDownloadsLeft?: number;
  docxDownloadsLeft?: number;
  adminNote?: string;
}

export async function adminUpdateOrder(
  db: D1Database,
  token: string,
  patch: AdminOrderPatch,
  defaultWindowHours = 72,
): Promise<{ ok: true; transitionedToApproved: boolean; order: AdminOrderSummary } | { ok: false }> {
  const existing = await db.prepare(`SELECT * FROM orders WHERE token = ? LIMIT 1`).bind(token).first<OrderRow>();
  if (!existing) return { ok: false };

  const now = Date.now();
  const safeWindowHours = clampCount(defaultWindowHours, 72, 1, 720);
  const prevEffectiveStatus: OrderStatus =
    existing.status === 'approved' && existing.expires_at !== null && existing.expires_at <= now
      ? 'expired'
      : existing.status;

  let nextStatus: OrderStatus = existing.status;
  let nextApprovedAt: number | null = existing.approved_at;
  let nextExpiresAt: number | null = existing.expires_at;
  let nextPdfLeft = existing.pdf_downloads_left;
  let nextDocxLeft = existing.docx_downloads_left;

  if (patch.status === 'pending' || patch.status === 'approved' || patch.status === 'expired') {
    nextStatus = patch.status;
    if (patch.status === 'pending') {
      nextApprovedAt = null;
      nextExpiresAt = null;
    } else if (patch.status === 'approved') {
      if (!nextApprovedAt) nextApprovedAt = now;
      if (!nextExpiresAt || nextExpiresAt <= now) {
        nextExpiresAt = now + safeWindowHours * 3_600_000;
      }
    } else if (patch.status === 'expired') {
      nextExpiresAt = now - 1000;
    }
  }

  if (typeof patch.extendHours === 'number' && Number.isFinite(patch.extendHours) && patch.extendHours > 0) {
    const extHours = clampCount(patch.extendHours, 24, 1, 720);
    const base = nextExpiresAt && nextExpiresAt > now ? nextExpiresAt : now;
    nextStatus = 'approved';
    if (!nextApprovedAt) nextApprovedAt = now;
    nextExpiresAt = base + extHours * 3_600_000;
  }

  if (typeof patch.pdfDownloadsLeft === 'number' && Number.isFinite(patch.pdfDownloadsLeft)) {
    nextPdfLeft = clampCount(patch.pdfDownloadsLeft, existing.pdf_downloads_left, 0, 50);
  }
  if (typeof patch.docxDownloadsLeft === 'number' && Number.isFinite(patch.docxDownloadsLeft)) {
    nextDocxLeft = clampCount(patch.docxDownloadsLeft, existing.docx_downloads_left, 0, 50);
  }

  await db
    .prepare(
      `UPDATE orders
       SET status = ?, approved_at = ?, expires_at = ?, pdf_downloads_left = ?, docx_downloads_left = ?
       WHERE token = ?`,
    )
    .bind(nextStatus, nextApprovedAt, nextExpiresAt, nextPdfLeft, nextDocxLeft, token)
    .run();

  let note = await getOrderNote(db, token);
  if (typeof patch.adminNote === 'string') {
    await setOrderNote(db, token, patch.adminNote);
    note = patch.adminNote.trim().slice(0, 500);
  }

  const updatedRow = await db.prepare(`SELECT * FROM orders WHERE token = ? LIMIT 1`).bind(token).first<OrderRow>();
  if (!updatedRow) return { ok: false };

  const transitionedToApproved = prevEffectiveStatus !== 'approved' && nextStatus === 'approved';
  return {
    ok: true,
    transitionedToApproved,
    order: toOrderSummary(updatedRow, note, now),
  };
}

export async function deleteOrder(db: D1Database, token: string): Promise<boolean> {
  const res = await db.prepare(`DELETE FROM orders WHERE token = ?`).bind(token).run();
  try {
    await db.prepare(`DELETE FROM order_meta WHERE token = ?`).bind(token).run();
  } catch (err) {
    if (!isMissingTableError(err)) throw err;
  }
  return (res.meta?.changes ?? 0) > 0;
}

export async function decrementDownloadCounter(
  db: D1Database,
  token: string,
  format: 'pdf' | 'docx',
): Promise<number | null> {
  const now = Date.now();
  const col = format === 'pdf' ? 'pdf_downloads_left' : 'docx_downloads_left';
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
  type JoinedRow = Pick<
    OrderRow,
    | 'token'
    | 'status'
    | 'template'
    | 'cv_json'
    | 'photo_mime'
    | 'pdf_downloads_left'
    | 'docx_downloads_left'
    | 'created_at'
    | 'approved_at'
    | 'expires_at'
  > & { admin_note?: string | null };

  let results: JoinedRow[] = [];
  try {
    const res = await db
      .prepare(
        `SELECT o.token, o.status, o.template, o.cv_json, o.photo_mime,
                o.pdf_downloads_left, o.docx_downloads_left,
                o.created_at, o.approved_at, o.expires_at,
                COALESCE(m.admin_note, '') AS admin_note
         FROM orders o
         LEFT JOIN order_meta m ON m.token = o.token
         ORDER BY o.created_at DESC
         LIMIT 200`,
      )
      .all<JoinedRow>();
    results = res.results ?? [];
  } catch (err) {
    if (isMissingTableError(err)) {
      const res = await db
        .prepare(
          `SELECT token, status, template, cv_json, photo_mime, pdf_downloads_left, docx_downloads_left, created_at, approved_at, expires_at
           FROM orders
           ORDER BY created_at DESC
           LIMIT 200`,
        )
        .all<JoinedRow>();
      results = res.results ?? [];
    } else {
      throw err;
    }
  }

  return results.map((row) => toOrderSummary(row, row.admin_note ?? '', now));
}

export async function cleanupExpiredOrders(
  db: D1Database,
  accessWindowHours = 72,
): Promise<{ deletedPending: number; deletedExpired: number }> {
  const now = Date.now();
  const windowMs = Number.isFinite(accessWindowHours) && accessWindowHours > 0
    ? Math.round(accessWindowHours) * 3_600_000
    : ACCESS_WINDOW_MS;
  const pendingCutoff = now - windowMs;

  const [pendingRes, expiredRes] = await db.batch([
    db.prepare(`DELETE FROM orders WHERE status = 'pending' AND created_at <= ?`).bind(pendingCutoff),
    db
      .prepare(`DELETE FROM orders WHERE status = 'expired' OR (status = 'approved' AND expires_at IS NOT NULL AND expires_at <= ?)`)
      .bind(now),
  ]);

  try {
    await db.prepare(`DELETE FROM order_meta WHERE token NOT IN (SELECT token FROM orders)`).run();
  } catch (err) {
    if (!isMissingTableError(err)) throw err;
  }

  return {
    deletedPending: pendingRes.meta?.changes ?? 0,
    deletedExpired: expiredRes.meta?.changes ?? 0,
  };
}
