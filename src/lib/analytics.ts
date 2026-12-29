import {
  CAREER_TRACK_IDS,
  FONT_STYLE_IDS,
  ACCENT_IDS,
  isValidAccent,
  isValidCareerTrack,
  isValidFontStyle,
  isValidTemplate,
  MAX_DOCX_DOWNLOADS,
  MAX_PDF_DOWNLOADS,
  normalizeWhatsAppPhone,
  TEMPLATE_IDS,
  WHATSAPP_NUMBER,
  type CareerTrackKey,
  type TemplateId,
} from '../shared/schema';
import { hashVisitorId } from './crypto';

export type DeviceType = 'mobile' | 'tablet' | 'desktop';
export type UiLang = 'ar' | 'en';
export type ServiceEventType =
  | 'order_created'
  | 'order_approved'
  | 'order_auto_approved'
  | 'order_deleted'
  | 'download_pdf'
  | 'download_docx'
  | 'export_error'
  | 'cron_cleanup'
  | 'manual_cleanup';

export interface SiteSettings {
  acceptingOrders: boolean;
  pausedMessageAr: string;
  pausedMessageEn: string;
  autoApproveOrders: boolean;
  accessWindowHours: number;
  defaultPdfDownloads: number;
  defaultDocxDownloads: number;
  whatsappNumber: string;
  announcementEnabled: boolean;
  announcementAr: string;
  announcementEn: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  acceptingOrders: true,
  pausedMessageAr: 'نوقف استقبال الطلبات الجديدة مؤقتًا للصيانة. جرّب مرة أخرى قريبًا.',
  pausedMessageEn: 'New orders are temporarily paused for maintenance. Please try again shortly.',
  autoApproveOrders: false,
  accessWindowHours: 72,
  defaultPdfDownloads: MAX_PDF_DOWNLOADS,
  defaultDocxDownloads: MAX_DOCX_DOWNLOADS,
  whatsappNumber: WHATSAPP_NUMBER,
  announcementEnabled: false,
  announcementAr: '',
  announcementEn: '',
};

const DASHBOARD_SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS page_visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    visited_at INTEGER NOT NULL,
    day_key TEXT NOT NULL,
    visitor_hash TEXT NOT NULL,
    path TEXT NOT NULL,
    referrer_host TEXT NOT NULL DEFAULT 'direct',
    utm_source TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL DEFAULT 'XX',
    device TEXT NOT NULL DEFAULT 'desktop' CHECK (device IN ('mobile', 'tablet', 'desktop')),
    lang TEXT NOT NULL DEFAULT 'ar'
  )`,
  `CREATE INDEX IF NOT EXISTS idx_page_visits_day ON page_visits (day_key)`,
  `CREATE INDEX IF NOT EXISTS idx_page_visits_visited_at ON page_visits (visited_at)`,
  `CREATE INDEX IF NOT EXISTS idx_page_visits_visitor_day ON page_visits (visitor_hash, day_key)`,
  `CREATE TABLE IF NOT EXISTS studio_sessions (
    session_id TEXT PRIMARY KEY,
    visitor_hash TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    last_seen_at INTEGER NOT NULL,
    duration_sec INTEGER NOT NULL DEFAULT 0,
    day_key TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'XX',
    device TEXT NOT NULL DEFAULT 'desktop' CHECK (device IN ('mobile', 'tablet', 'desktop')),
    ui_lang TEXT NOT NULL DEFAULT 'ar',
    referrer_host TEXT NOT NULL DEFAULT 'direct',
    entry_template TEXT NOT NULL DEFAULT 'harvard',
    current_template TEXT NOT NULL DEFAULT 'harvard',
    templates_tried TEXT NOT NULL DEFAULT '["harvard"]',
    accent_picked TEXT NOT NULL DEFAULT 'default',
    font_picked TEXT NOT NULL DEFAULT 'default',
    career_track TEXT NOT NULL DEFAULT 'fresh',
    used_quick_fill INTEGER NOT NULL DEFAULT 0,
    started_blank INTEGER NOT NULL DEFAULT 0,
    used_translit INTEGER NOT NULL DEFAULT 0,
    used_suggestions INTEGER NOT NULL DEFAULT 0,
    uploaded_photo INTEGER NOT NULL DEFAULT 0,
    opened_preview INTEGER NOT NULL DEFAULT 0,
    hit_arabic_error INTEGER NOT NULL DEFAULT 0,
    hit_overflow_warn INTEGER NOT NULL DEFAULT 0,
    entered_personal_info INTEGER NOT NULL DEFAULT 0,
    is_edit_mode INTEGER NOT NULL DEFAULT 0,
    submitted_order INTEGER NOT NULL DEFAULT 0,
    max_step INTEGER NOT NULL DEFAULT 1,
    completion_score INTEGER NOT NULL DEFAULT 0,
    interaction_count INTEGER NOT NULL DEFAULT 0,
    order_token TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_studio_sessions_last_seen ON studio_sessions (last_seen_at)`,
  `CREATE INDEX IF NOT EXISTS idx_studio_sessions_day ON studio_sessions (day_key)`,
  `CREATE INDEX IF NOT EXISTS idx_studio_sessions_visitor ON studio_sessions (visitor_hash)`,
  `CREATE TABLE IF NOT EXISTS service_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at INTEGER NOT NULL,
    day_key TEXT NOT NULL,
    event_type TEXT NOT NULL,
    template TEXT,
    format TEXT,
    cpu_ms INTEGER,
    meta_json TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_service_events_type_created ON service_events (event_type, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_service_events_day ON service_events (day_key)`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS order_meta (
    token TEXT PRIMARY KEY,
    admin_note TEXT NOT NULL DEFAULT '',
    updated_at INTEGER NOT NULL
  )`,
];

export function isMissingTableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /no such table/i.test(msg);
}

export async function ensureDashboardTables(db: D1Database): Promise<void> {
  await db.batch(DASHBOARD_SCHEMA_STATEMENTS.map((sql) => db.prepare(sql)));
}

const CAIRO_DAY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Cairo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function getCairoDayKey(ts = Date.now()): string {
  return CAIRO_DAY_FORMATTER.format(new Date(ts));
}

export function getPastDayKeys(days: number, now = Date.now()): string[] {
  const safeDays = Math.max(1, Math.min(90, Math.floor(days)));
  const out: string[] = [];
  const seen = new Set<string>();
  for (let i = safeDays - 1; i >= 0; i--) {
    const key = getCairoDayKey(now - i * 86_400_000);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  const today = getCairoDayKey(now);
  if (!seen.has(today)) out.push(today);
  return out;
}

function clampInt(val: unknown, fallback: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function clampStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function parseBoolSetting(raw: string | undefined, fallback: boolean): boolean {
  if (raw === 'true' || raw === '1') return true;
  if (raw === 'false' || raw === '0') return false;
  return fallback;
}

export function sanitizeSettingsPatch(raw: Record<string, unknown>, current: SiteSettings): SiteSettings {
  const next: SiteSettings = { ...current };
  if ('acceptingOrders' in raw) next.acceptingOrders = Boolean(raw.acceptingOrders);
  if ('pausedMessageAr' in raw) {
    next.pausedMessageAr = clampStr(raw.pausedMessageAr, 240) || DEFAULT_SITE_SETTINGS.pausedMessageAr;
  }
  if ('pausedMessageEn' in raw) {
    next.pausedMessageEn = clampStr(raw.pausedMessageEn, 240) || DEFAULT_SITE_SETTINGS.pausedMessageEn;
  }
  if ('autoApproveOrders' in raw) next.autoApproveOrders = Boolean(raw.autoApproveOrders);
  if ('accessWindowHours' in raw) {
    next.accessWindowHours = clampInt(raw.accessWindowHours, current.accessWindowHours, 1, 720);
  }
  if ('defaultPdfDownloads' in raw) {
    next.defaultPdfDownloads = clampInt(raw.defaultPdfDownloads, current.defaultPdfDownloads, 1, 20);
  }
  if ('defaultDocxDownloads' in raw) {
    next.defaultDocxDownloads = clampInt(raw.defaultDocxDownloads, current.defaultDocxDownloads, 1, 20);
  }
  if ('whatsappNumber' in raw) {
    const norm = normalizeWhatsAppPhone(String(raw.whatsappNumber ?? ''));
    if (norm) next.whatsappNumber = norm;
  }
  if ('announcementEnabled' in raw) next.announcementEnabled = Boolean(raw.announcementEnabled);
  if ('announcementAr' in raw) next.announcementAr = clampStr(raw.announcementAr, 220);
  if ('announcementEn' in raw) next.announcementEn = clampStr(raw.announcementEn, 220);
  return next;
}

export async function getSiteSettings(db: D1Database): Promise<SiteSettings> {
  let results: Array<{ key: string; value: string }> = [];
  try {
    const res = await db.prepare(`SELECT key, value FROM site_settings`).all<{ key: string; value: string }>();
    results = res.results ?? [];
  } catch (err) {
    if (isMissingTableError(err)) {
      return { ...DEFAULT_SITE_SETTINGS };
    }
    throw err;
  }
  const map = new Map<string, string>();
  for (const row of results) {
    map.set(row.key, row.value);
  }
  return {
    acceptingOrders: parseBoolSetting(map.get('acceptingOrders'), DEFAULT_SITE_SETTINGS.acceptingOrders),
    pausedMessageAr: map.get('pausedMessageAr') || DEFAULT_SITE_SETTINGS.pausedMessageAr,
    pausedMessageEn: map.get('pausedMessageEn') || DEFAULT_SITE_SETTINGS.pausedMessageEn,
    autoApproveOrders: parseBoolSetting(map.get('autoApproveOrders'), DEFAULT_SITE_SETTINGS.autoApproveOrders),
    accessWindowHours: clampInt(map.get('accessWindowHours'), DEFAULT_SITE_SETTINGS.accessWindowHours, 1, 720),
    defaultPdfDownloads: clampInt(map.get('defaultPdfDownloads'), DEFAULT_SITE_SETTINGS.defaultPdfDownloads, 1, 20),
    defaultDocxDownloads: clampInt(map.get('defaultDocxDownloads'), DEFAULT_SITE_SETTINGS.defaultDocxDownloads, 1, 20),
    whatsappNumber: normalizeWhatsAppPhone(map.get('whatsappNumber') || '') || DEFAULT_SITE_SETTINGS.whatsappNumber,
    announcementEnabled: parseBoolSetting(map.get('announcementEnabled'), DEFAULT_SITE_SETTINGS.announcementEnabled),
    announcementAr: map.get('announcementAr') ?? DEFAULT_SITE_SETTINGS.announcementAr,
    announcementEn: map.get('announcementEn') ?? DEFAULT_SITE_SETTINGS.announcementEn,
  };
}

export async function updateSiteSettings(db: D1Database, patch: Record<string, unknown>): Promise<SiteSettings> {
  const current = await getSiteSettings(db);
  const next = sanitizeSettingsPatch(patch, current);
  const now = Date.now();
  const entries: Array<[string, string]> = [
    ['acceptingOrders', String(next.acceptingOrders)],
    ['pausedMessageAr', next.pausedMessageAr],
    ['pausedMessageEn', next.pausedMessageEn],
    ['autoApproveOrders', String(next.autoApproveOrders)],
    ['accessWindowHours', String(next.accessWindowHours)],
    ['defaultPdfDownloads', String(next.defaultPdfDownloads)],
    ['defaultDocxDownloads', String(next.defaultDocxDownloads)],
    ['whatsappNumber', next.whatsappNumber],
    ['announcementEnabled', String(next.announcementEnabled)],
    ['announcementAr', next.announcementAr],
    ['announcementEn', next.announcementEn],
  ];

  const writeBatch = () =>
    db.batch(
      entries.map(([key, value]) =>
        db
          .prepare(
            `INSERT INTO site_settings (key, value, updated_at)
             VALUES (?, ?, ?)
             ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
          )
          .bind(key, value, now),
      ),
    );

  try {
    await writeBatch();
  } catch (err) {
    if (isMissingTableError(err)) {
      await ensureDashboardTables(db);
      await writeBatch();
    } else {
      throw err;
    }
  }
  return next;
}

// --- Bot filtering & privacy-preserving request metadata ---

const BOT_UA_RE =
  /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|discordbot|pinterest|bingpreview|lighthouse|gtmetrix|pingdom|uptimerobot|statuscake|headlesschrome|phantomjs|python-requests|go-http-client|wget|curl\/|java\/|httpclient|ahrefs|semrush|mj12bot|dotbot|bytespider|gptbot|claudebot|anthropic-ai|perplexitybot|applebot/i;

export function isLikelyBot(req: Request): boolean {
  if (req.method === 'HEAD') return true;
  const purpose = (req.headers.get('Sec-Purpose') || req.headers.get('Purpose') || '').toLowerCase();
  if (purpose.includes('prefetch') || purpose.includes('preview')) return true;
  const ua = (req.headers.get('User-Agent') || '').trim();
  if (!ua || ua.length < 12) return true;
  return BOT_UA_RE.test(ua);
}

export interface RequestMeta {
  visitorHash: string;
  country: string;
  device: DeviceType;
  referrerHost: string;
  utmSource: string;
  lang: UiLang;
}

export function detectDeviceFromUa(ua: string): DeviceType {
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) return 'tablet';
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) return 'mobile';
  return 'desktop';
}

function parseReferrerHost(referrerHeader: string | null, requestUrl: string): string {
  if (!referrerHeader) return 'direct';
  try {
    const refUrl = new URL(referrerHeader);
    const reqHost = new URL(requestUrl).hostname.toLowerCase();
    const refHost = refUrl.hostname.toLowerCase().replace(/^www\./, '');
    if (!refHost || refHost === reqHost.replace(/^www\./, '')) return 'direct';
    return refHost.slice(0, 80);
  } catch {
    return 'direct';
  }
}

export function extractPreferredLang(req: Request, url: URL): UiLang {
  const q = url.searchParams.get('lang');
  if (q === 'en') return 'en';
  if (q === 'ar') return 'ar';
  const accept = (req.headers.get('Accept-Language') || '').toLowerCase();
  if (accept.startsWith('en')) return 'en';
  return 'ar';
}

export async function extractRequestMeta(
  req: Request,
  secretSalt: string,
  explicitReferrer?: string,
  explicitLang?: string,
): Promise<RequestMeta> {
  const url = new URL(req.url);
  const ip =
    req.headers.get('CF-Connecting-IP') ||
    req.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'local';
  const ua = (req.headers.get('User-Agent') || '').slice(0, 300);
  const visitorHash = await hashVisitorId(ip, ua, secretSalt || 'seerty-default-salt');

  const cfObj = (req as Request & { cf?: { country?: unknown } }).cf;
  const rawCountry =
    (typeof cfObj?.country === 'string' && cfObj.country) ||
    req.headers.get('CF-IPCountry') ||
    'XX';
  const country = /^[A-Za-z]{2}$/.test(rawCountry) ? rawCountry.toUpperCase() : 'XX';

  const device = detectDeviceFromUa(ua);
  const referrerHost = parseReferrerHost(explicitReferrer || req.headers.get('Referer'), req.url);
  const utmRaw = (url.searchParams.get('utm_source') || '').trim().toLowerCase();
  const utmSource = utmRaw.replace(/[^a-z0-9._-]/g, '').slice(0, 48);
  const lang: UiLang =
    explicitLang === 'en' || explicitLang === 'ar'
      ? explicitLang
      : extractPreferredLang(req, url);

  return { visitorHash, country, device, referrerHost, utmSource, lang };
}

// --- Analytics & telemetry writes (with missing-table auto-bootstrap) ---

async function withAutoTables<T>(db: D1Database, fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (isMissingTableError(err)) {
      await ensureDashboardTables(db);
      return fn();
    }
    throw err;
  }
}

export async function recordPageVisit(
  db: D1Database,
  params: { path: '/' | '/studio' | '/order'; meta: RequestMeta; now?: number },
): Promise<void> {
  const now = params.now ?? Date.now();
  const dayKey = getCairoDayKey(now);
  await withAutoTables(db, () =>
    db
      .prepare(
        `INSERT INTO page_visits (visited_at, day_key, visitor_hash, path, referrer_host, utm_source, country, device, lang)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        now,
        dayKey,
        params.meta.visitorHash,
        params.path,
        params.meta.referrerHost,
        params.meta.utmSource,
        params.meta.country,
        params.meta.device,
        params.meta.lang,
      )
      .run(),
  );
}

export const STUDIO_SESSION_ID_RE = /^[A-Za-z0-9_-]{12,48}$/;

export interface StudioTelemetryInput {
  sessionId: string;
  durationSec: number;
  uiLang: UiLang;
  entryTemplate: TemplateId;
  currentTemplate: TemplateId;
  templatesTried: TemplateId[];
  accentPicked: string;
  fontPicked: string;
  careerTrack: CareerTrackKey;
  usedQuickFill: boolean;
  startedBlank: boolean;
  usedTranslit: boolean;
  usedSuggestions: boolean;
  uploadedPhoto: boolean;
  openedPreview: boolean;
  hitArabicError: boolean;
  hitOverflowWarn: boolean;
  enteredPersonalInfo: boolean;
  isEditMode: boolean;
  maxStep: number;
  completionScore: number;
  interactionCount: number;
}

export function validateStudioTelemetry(raw: unknown): StudioTelemetryInput | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const sid = typeof obj.sessionId === 'string' ? obj.sessionId.trim() : '';
  if (!STUDIO_SESSION_ID_RE.test(sid)) return null;

  const entryTemplate: TemplateId = isValidTemplate(obj.entryTemplate) ? obj.entryTemplate : 'harvard';
  const currentTemplate: TemplateId = isValidTemplate(obj.currentTemplate) ? obj.currentTemplate : entryTemplate;
  const triedSet = new Set<TemplateId>([entryTemplate, currentTemplate]);
  if (Array.isArray(obj.templatesTried)) {
    for (const item of obj.templatesTried.slice(0, 8)) {
      if (isValidTemplate(item)) triedSet.add(item);
    }
  }

  const accentPicked = isValidAccent(obj.accentPicked) ? obj.accentPicked : 'default';
  const fontPicked = isValidFontStyle(obj.fontPicked) ? obj.fontPicked : 'default';
  const careerTrack: CareerTrackKey = isValidCareerTrack(obj.careerTrack) ? obj.careerTrack : 'fresh';
  const uiLang: UiLang = obj.uiLang === 'en' ? 'en' : 'ar';

  return {
    sessionId: sid,
    durationSec: clampInt(obj.durationSec, 0, 0, 14_400),
    uiLang,
    entryTemplate,
    currentTemplate,
    templatesTried: Array.from(triedSet),
    accentPicked,
    fontPicked,
    careerTrack,
    usedQuickFill: Boolean(obj.usedQuickFill),
    startedBlank: Boolean(obj.startedBlank),
    usedTranslit: Boolean(obj.usedTranslit),
    usedSuggestions: Boolean(obj.usedSuggestions),
    uploadedPhoto: Boolean(obj.uploadedPhoto),
    openedPreview: Boolean(obj.openedPreview),
    hitArabicError: Boolean(obj.hitArabicError),
    hitOverflowWarn: Boolean(obj.hitOverflowWarn),
    enteredPersonalInfo: Boolean(obj.enteredPersonalInfo),
    isEditMode: Boolean(obj.isEditMode),
    maxStep: clampInt(obj.maxStep, 1, 1, 6),
    completionScore: clampInt(obj.completionScore, 0, 0, 5),
    interactionCount: clampInt(obj.interactionCount, 0, 0, 5_000),
  };
}

export async function upsertStudioSession(
  db: D1Database,
  input: StudioTelemetryInput,
  meta: RequestMeta,
): Promise<void> {
  const now = Date.now();
  const dayKey = getCairoDayKey(now);

  await withAutoTables(db, async () => {
    const existing = await db
      .prepare(`SELECT templates_tried, started_at FROM studio_sessions WHERE session_id = ? LIMIT 1`)
      .bind(input.sessionId)
      .first<{ templates_tried: string; started_at: number }>();

    const mergedTemplates = new Set<TemplateId>(input.templatesTried);
    if (existing?.templates_tried) {
      try {
        const parsed = JSON.parse(existing.templates_tried) as unknown;
        if (Array.isArray(parsed)) {
          for (const t of parsed) {
            if (isValidTemplate(t)) mergedTemplates.add(t);
          }
        }
      } catch {
        // ignore invalid json
      }
    }

    const serverDuration = existing?.started_at ? Math.max(0, Math.round((now - existing.started_at) / 1000)) : 0;
    const durationSec = Math.min(14_400, Math.max(input.durationSec, serverDuration));
    const templatesJson = JSON.stringify(Array.from(mergedTemplates));

    await db
      .prepare(
        `INSERT INTO studio_sessions (
          session_id, visitor_hash, started_at, last_seen_at, duration_sec, day_key,
          country, device, ui_lang, referrer_host,
          entry_template, current_template, templates_tried,
          accent_picked, font_picked, career_track,
          used_quick_fill, started_blank, used_translit, used_suggestions,
          uploaded_photo, opened_preview, hit_arabic_error, hit_overflow_warn,
          entered_personal_info, is_edit_mode, submitted_order,
          max_step, completion_score, interaction_count
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
        ON CONFLICT(session_id) DO UPDATE SET
          last_seen_at = excluded.last_seen_at,
          duration_sec = MAX(studio_sessions.duration_sec, excluded.duration_sec),
          ui_lang = excluded.ui_lang,
          current_template = excluded.current_template,
          templates_tried = excluded.templates_tried,
          accent_picked = excluded.accent_picked,
          font_picked = excluded.font_picked,
          career_track = excluded.career_track,
          used_quick_fill = MAX(studio_sessions.used_quick_fill, excluded.used_quick_fill),
          started_blank = MAX(studio_sessions.started_blank, excluded.started_blank),
          used_translit = MAX(studio_sessions.used_translit, excluded.used_translit),
          used_suggestions = MAX(studio_sessions.used_suggestions, excluded.used_suggestions),
          uploaded_photo = MAX(studio_sessions.uploaded_photo, excluded.uploaded_photo),
          opened_preview = MAX(studio_sessions.opened_preview, excluded.opened_preview),
          hit_arabic_error = MAX(studio_sessions.hit_arabic_error, excluded.hit_arabic_error),
          hit_overflow_warn = MAX(studio_sessions.hit_overflow_warn, excluded.hit_overflow_warn),
          entered_personal_info = MAX(studio_sessions.entered_personal_info, excluded.entered_personal_info),
          is_edit_mode = MAX(studio_sessions.is_edit_mode, excluded.is_edit_mode),
          max_step = MAX(studio_sessions.max_step, excluded.max_step),
          completion_score = MAX(studio_sessions.completion_score, excluded.completion_score),
          interaction_count = MAX(studio_sessions.interaction_count, excluded.interaction_count)`,
      )
      .bind(
        input.sessionId,
        meta.visitorHash,
        now,
        now,
        durationSec,
        dayKey,
        meta.country,
        meta.device,
        input.uiLang,
        meta.referrerHost,
        input.entryTemplate,
        input.currentTemplate,
        templatesJson,
        input.accentPicked,
        input.fontPicked,
        input.careerTrack,
        input.usedQuickFill ? 1 : 0,
        input.startedBlank ? 1 : 0,
        input.usedTranslit ? 1 : 0,
        input.usedSuggestions ? 1 : 0,
        input.uploadedPhoto ? 1 : 0,
        input.openedPreview ? 1 : 0,
        input.hitArabicError ? 1 : 0,
        input.hitOverflowWarn ? 1 : 0,
        input.enteredPersonalInfo ? 1 : 0,
        input.isEditMode ? 1 : 0,
        input.maxStep,
        input.completionScore,
        input.interactionCount,
      )
      .run();
  });
}

export async function markStudioSessionSubmitted(
  db: D1Database,
  sessionId: string,
  orderToken: string,
): Promise<void> {
  if (!STUDIO_SESSION_ID_RE.test(sessionId)) return;
  const now = Date.now();
  await withAutoTables(db, () =>
    db
      .prepare(
        `UPDATE studio_sessions
         SET submitted_order = 1, order_token = ?, last_seen_at = ?
         WHERE session_id = ?`,
      )
      .bind(orderToken, now, sessionId)
      .run(),
  );
}

export async function recordServiceEvent(
  db: D1Database,
  event: {
    eventType: ServiceEventType;
    template?: string | null;
    format?: string | null;
    cpuMs?: number | null;
    meta?: Record<string, unknown>;
  },
): Promise<void> {
  const now = Date.now();
  const dayKey = getCairoDayKey(now);
  await withAutoTables(db, () =>
    db
      .prepare(
        `INSERT INTO service_events (created_at, day_key, event_type, template, format, cpu_ms, meta_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        now,
        dayKey,
        event.eventType,
        event.template ?? null,
        event.format ?? null,
        typeof event.cpuMs === 'number' && Number.isFinite(event.cpuMs) ? Math.round(event.cpuMs) : null,
        event.meta ? JSON.stringify(event.meta) : null,
      )
      .run(),
  );
}

export async function pruneOldAnalytics(
  db: D1Database,
  olderThanDays = 90,
): Promise<{ deletedVisits: number; deletedSessions: number }> {
  const safeDays = clampInt(olderThanDays, 90, 7, 365);
  const cutoff = Date.now() - safeDays * 86_400_000;
  return withAutoTables(db, async () => {
    const [visitsRes, sessionsRes] = await db.batch([
      db.prepare(`DELETE FROM page_visits WHERE visited_at < ?`).bind(cutoff),
      db.prepare(`DELETE FROM studio_sessions WHERE last_seen_at < ?`).bind(cutoff),
    ]);
    return {
      deletedVisits: visitsRes.meta?.changes ?? 0,
      deletedSessions: sessionsRes.meta?.changes ?? 0,
    };
  });
}

// --- Admin dashboard aggregator ---

export interface DashboardDailyPoint {
  day: string;
  visitors: number;
  pageviews: number;
  studioSessions: number;
  orders: number;
  downloads: number;
}

export interface StudioSessionSummary {
  sessionId: string;
  startedAt: number;
  lastSeenAt: number;
  durationSec: number;
  country: string;
  device: DeviceType;
  uiLang: UiLang;
  referrerHost: string;
  entryTemplate: TemplateId;
  currentTemplate: TemplateId;
  templatesTried: string[];
  accentPicked: string;
  fontPicked: string;
  careerTrack: string;
  usedQuickFill: boolean;
  startedBlank: boolean;
  usedTranslit: boolean;
  usedSuggestions: boolean;
  uploadedPhoto: boolean;
  openedPreview: boolean;
  hitArabicError: boolean;
  hitOverflowWarn: boolean;
  enteredPersonalInfo: boolean;
  isEditMode: boolean;
  submittedOrder: boolean;
  maxStep: number;
  completionScore: number;
  interactionCount: number;
  orderToken: string | null;
}

export interface ServiceEventItem {
  id: number;
  createdAt: number;
  eventType: string;
  template: string | null;
  format: string | null;
  cpuMs: number | null;
  meta: Record<string, unknown> | null;
}

export interface AdminDashboardData {
  rangeDays: number;
  todayKey: string;
  generatedAt: number;
  kpis: {
    visitorsToday: number;
    pageviewsToday: number;
    uniqueVisitors: number;
    pageviews: number;
    allTimeVisitors: number;
    allTimePageviews: number;
    studioSessions: number;
    engagedSessions: number;
    engagementRate: number;
    livePendingOrders: number;
    liveApprovedOrders: number;
    liveExpiredOrders: number;
    liveTotalOrders: number;
    ordersCreatedRange: number;
    ordersApprovedRange: number;
    ordersCreatedAllTime: number;
    downloadsPdfRange: number;
    downloadsDocxRange: number;
    downloadsPdfAllTime: number;
    downloadsDocxAllTime: number;
    exportErrorsRange: number;
    conversionRate: number;
  };
  dailySeries: DashboardDailyPoint[];
  funnel: Array<{ key: string; label: string; count: number }>;
  breakdowns: {
    templates: Array<{ id: TemplateId; studioCount: number; orderCount: number }>;
    tracks: Array<{ id: CareerTrackKey; count: number }>;
    accents: Array<{ key: string; count: number }>;
    fonts: Array<{ key: string; count: number }>;
    devices: Array<{ key: string; count: number }>;
    countries: Array<{ key: string; count: number }>;
    referrers: Array<{ key: string; count: number }>;
    utms: Array<{ key: string; count: number }>;
    pages: Array<{ key: string; count: number }>;
    stepsReached: Array<{ step: number; count: number }>;
    uxSignals: {
      totalSessions: number;
      avgDurationSec: number;
      avgCompletionScore: number;
      quickFill: number;
      startedBlank: number;
      usedTranslit: number;
      usedSuggestions: number;
      uploadedPhoto: number;
      openedPreview: number;
      enteredPersonalInfo: number;
      hitArabicError: number;
      hitOverflowWarn: number;
      submittedOrder: number;
      langAr: number;
      langEn: number;
    };
  };
  recentSessions: StudioSessionSummary[];
  serviceHealth: {
    lastCronCleanup: { createdAt: number; deletedPending: number; deletedExpired: number } | null;
    lastManualCleanup: { createdAt: number; deletedPending: number; deletedExpired: number } | null;
    avgPdfCpuMs: number;
    avgDocxCpuMs: number;
    exportErrorsAllTime: number;
    tableCounts: {
      orders: number;
      pageVisits: number;
      studioSessions: number;
      serviceEvents: number;
    };
    recentEvents: ServiceEventItem[];
  };
  settings: SiteSettings;
}

const VALID_RANGES = new Set([1, 7, 14, 30, 90]);

export async function getAdminDashboardData(db: D1Database, rawRangeDays = 7): Promise<AdminDashboardData> {
  const rangeDays = VALID_RANGES.has(rawRangeDays) ? rawRangeDays : 7;
  const now = Date.now();
  const todayKey = getCairoDayKey(now);
  const dayKeys = getPastDayKeys(rangeDays, now);
  const startDayKey = dayKeys[0];

  const loadAll = () =>
    db.batch([
      // 0: today visits
      db
        .prepare(`SELECT COUNT(DISTINCT visitor_hash) AS uv, COUNT(*) AS pv FROM page_visits WHERE day_key = ?`)
        .bind(todayKey),
      // 1: range visits
      db
        .prepare(`SELECT COUNT(DISTINCT visitor_hash) AS uv, COUNT(*) AS pv FROM page_visits WHERE day_key >= ?`)
        .bind(startDayKey),
      // 2: all-time visits
      db.prepare(`SELECT COUNT(DISTINCT visitor_hash) AS uv, COUNT(*) AS pv FROM page_visits`),
      // 3: daily visits
      db
        .prepare(
          `SELECT day_key, COUNT(DISTINCT visitor_hash) AS uv, COUNT(*) AS pv
           FROM page_visits WHERE day_key >= ? GROUP BY day_key`,
        )
        .bind(startDayKey),
      // 4: range pages
      db
        .prepare(
          `SELECT path AS k, COUNT(*) AS c FROM page_visits WHERE day_key >= ? GROUP BY path ORDER BY c DESC LIMIT 10`,
        )
        .bind(startDayKey),
      // 5: range countries
      db
        .prepare(
          `SELECT country AS k, COUNT(DISTINCT visitor_hash) AS c
           FROM page_visits WHERE day_key >= ? GROUP BY country ORDER BY c DESC LIMIT 12`,
        )
        .bind(startDayKey),
      // 6: range devices
      db
        .prepare(
          `SELECT device AS k, COUNT(DISTINCT visitor_hash) AS c
           FROM page_visits WHERE day_key >= ? GROUP BY device ORDER BY c DESC`,
        )
        .bind(startDayKey),
      // 7: range referrers
      db
        .prepare(
          `SELECT referrer_host AS k, COUNT(DISTINCT visitor_hash) AS c
           FROM page_visits WHERE day_key >= ? GROUP BY referrer_host ORDER BY c DESC LIMIT 12`,
        )
        .bind(startDayKey),
      // 8: range utm sources
      db
        .prepare(
          `SELECT utm_source AS k, COUNT(DISTINCT visitor_hash) AS c
           FROM page_visits WHERE day_key >= ? AND utm_source != '' GROUP BY utm_source ORDER BY c DESC LIMIT 10`,
        )
        .bind(startDayKey),
      // 9: daily studio sessions
      db
        .prepare(`SELECT day_key, COUNT(*) AS c FROM studio_sessions WHERE day_key >= ? AND is_edit_mode = 0 GROUP BY day_key`)
        .bind(startDayKey),
      // 10: range studio aggregates
      db
        .prepare(
          `SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN interaction_count >= 2 OR used_quick_fill = 1 OR entered_personal_info = 1 OR completion_score >= 1 THEN 1 ELSE 0 END) AS engaged,
            SUM(CASE WHEN max_step >= 4 THEN 1 ELSE 0 END) AS step4plus,
            SUM(CASE WHEN submitted_order = 1 THEN 1 ELSE 0 END) AS submitted,
            AVG(duration_sec) AS avg_dur,
            AVG(completion_score) AS avg_comp,
            SUM(used_quick_fill) AS quick_fill,
            SUM(started_blank) AS started_blank,
            SUM(used_translit) AS used_translit,
            SUM(used_suggestions) AS used_suggestions,
            SUM(uploaded_photo) AS uploaded_photo,
            SUM(opened_preview) AS opened_preview,
            SUM(entered_personal_info) AS entered_personal,
            SUM(hit_arabic_error) AS hit_ar,
            SUM(hit_overflow_warn) AS hit_overflow,
            SUM(CASE WHEN ui_lang = 'ar' THEN 1 ELSE 0 END) AS lang_ar,
            SUM(CASE WHEN ui_lang = 'en' THEN 1 ELSE 0 END) AS lang_en,
            SUM(CASE WHEN max_step >= 1 THEN 1 ELSE 0 END) AS s1,
            SUM(CASE WHEN max_step >= 2 THEN 1 ELSE 0 END) AS s2,
            SUM(CASE WHEN max_step >= 3 THEN 1 ELSE 0 END) AS s3,
            SUM(CASE WHEN max_step >= 4 THEN 1 ELSE 0 END) AS s4,
            SUM(CASE WHEN max_step >= 5 THEN 1 ELSE 0 END) AS s5,
            SUM(CASE WHEN max_step >= 6 THEN 1 ELSE 0 END) AS s6
           FROM studio_sessions
           WHERE day_key >= ? AND is_edit_mode = 0`,
        )
        .bind(startDayKey),
      // 11: studio career tracks
      db
        .prepare(
          `SELECT career_track AS k, COUNT(*) AS c
           FROM studio_sessions WHERE day_key >= ? AND is_edit_mode = 0
           GROUP BY career_track ORDER BY c DESC`,
        )
        .bind(startDayKey),
      // 12: studio accents
      db
        .prepare(
          `SELECT accent_picked AS k, COUNT(*) AS c
           FROM studio_sessions WHERE day_key >= ? AND is_edit_mode = 0
           GROUP BY accent_picked ORDER BY c DESC`,
        )
        .bind(startDayKey),
      // 13: studio fonts
      db
        .prepare(
          `SELECT font_picked AS k, COUNT(*) AS c
           FROM studio_sessions WHERE day_key >= ? AND is_edit_mode = 0
           GROUP BY font_picked ORDER BY c DESC`,
        )
        .bind(startDayKey),
      // 14: studio templates_tried raw rows (bounded to recent 1000 in range)
      db
        .prepare(
          `SELECT current_template, templates_tried
           FROM studio_sessions WHERE day_key >= ? AND is_edit_mode = 0
           ORDER BY last_seen_at DESC LIMIT 1000`,
        )
        .bind(startDayKey),
      // 15: recent 40 studio sessions
      db
        .prepare(
          `SELECT * FROM studio_sessions ORDER BY last_seen_at DESC LIMIT 40`,
        ),
      // 16: live orders counts
      db
        .prepare(
          `SELECT
            COUNT(*) AS total,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
            SUM(CASE WHEN status = 'approved' AND (expires_at IS NULL OR expires_at > ?) THEN 1 ELSE 0 END) AS approved,
            SUM(CASE WHEN status = 'expired' OR (status = 'approved' AND expires_at IS NOT NULL AND expires_at <= ?) THEN 1 ELSE 0 END) AS expired
           FROM orders`,
        )
        .bind(now, now),
      // 17: service_events counts in range
      db
        .prepare(
          `SELECT event_type AS k, COUNT(*) AS c
           FROM service_events WHERE day_key >= ? GROUP BY event_type`,
        )
        .bind(startDayKey),
      // 18: service_events counts all-time
      db.prepare(`SELECT event_type AS k, COUNT(*) AS c FROM service_events GROUP BY event_type`),
      // 19: daily service_events (orders & downloads)
      db
        .prepare(
          `SELECT day_key,
            SUM(CASE WHEN event_type = 'order_created' THEN 1 ELSE 0 END) AS orders,
            SUM(CASE WHEN event_type IN ('download_pdf', 'download_docx') THEN 1 ELSE 0 END) AS downloads
           FROM service_events WHERE day_key >= ? GROUP BY day_key`,
        )
        .bind(startDayKey),
      // 20: order counts by template (all-time from service_events)
      db
        .prepare(
          `SELECT template AS k, COUNT(*) AS c
           FROM service_events WHERE event_type = 'order_created' AND day_key >= ? AND template IS NOT NULL
           GROUP BY template`,
        )
        .bind(startDayKey),
      // 21: average export cpu ms
      db
        .prepare(
          `SELECT event_type AS k, AVG(cpu_ms) AS avg_cpu
           FROM service_events WHERE event_type IN ('download_pdf', 'download_docx') AND cpu_ms IS NOT NULL
           GROUP BY event_type`,
        ),
      // 22: last cron & manual cleanup
      db
        .prepare(
          `SELECT event_type, created_at, meta_json FROM service_events
           WHERE event_type = 'cron_cleanup' ORDER BY created_at DESC LIMIT 1`,
        ),
      // 23: last manual cleanup
      db
        .prepare(
          `SELECT event_type, created_at, meta_json FROM service_events
           WHERE event_type = 'manual_cleanup' ORDER BY created_at DESC LIMIT 1`,
        ),
      // 24: recent 25 service events
      db
        .prepare(
          `SELECT id, created_at, event_type, template, format, cpu_ms, meta_json
           FROM service_events ORDER BY created_at DESC LIMIT 25`,
        ),
      // 25: table counts
      db.prepare(
        `SELECT
          (SELECT COUNT(*) FROM orders) AS orders_c,
          (SELECT COUNT(*) FROM page_visits) AS visits_c,
          (SELECT COUNT(*) FROM studio_sessions) AS sessions_c,
          (SELECT COUNT(*) FROM service_events) AS events_c`,
      ),
    ]);

  const batch = await withAutoTables(db, loadAll);
  const settings = await getSiteSettings(db);

  const row0 = <T>(idx: number): T => ((batch[idx].results?.[0] ?? {}) as T);
  const rows = <T>(idx: number): T[] => ((batch[idx].results ?? []) as T[]);

  const todayRow = row0<{ uv?: number; pv?: number }>(0);
  const rangeVisitRow = row0<{ uv?: number; pv?: number }>(1);
  const allVisitRow = row0<{ uv?: number; pv?: number }>(2);

  const dailyVisitsMap = new Map<string, { uv: number; pv: number }>();
  for (const r of rows<{ day_key: string; uv: number; pv: number }>(3)) {
    dailyVisitsMap.set(r.day_key, { uv: Number(r.uv || 0), pv: Number(r.pv || 0) });
  }
  const dailyStudioMap = new Map<string, number>();
  for (const r of rows<{ day_key: string; c: number }>(9)) {
    dailyStudioMap.set(r.day_key, Number(r.c || 0));
  }
  const dailyServiceMap = new Map<string, { orders: number; downloads: number }>();
  for (const r of rows<{ day_key: string; orders: number; downloads: number }>(19)) {
    dailyServiceMap.set(r.day_key, { orders: Number(r.orders || 0), downloads: Number(r.downloads || 0) });
  }

  const dailySeries: DashboardDailyPoint[] = dayKeys.map((day) => ({
    day,
    visitors: dailyVisitsMap.get(day)?.uv ?? 0,
    pageviews: dailyVisitsMap.get(day)?.pv ?? 0,
    studioSessions: dailyStudioMap.get(day) ?? 0,
    orders: dailyServiceMap.get(day)?.orders ?? 0,
    downloads: dailyServiceMap.get(day)?.downloads ?? 0,
  }));

  const st = row0<Record<string, number | null>>(10);
  const studioSessions = Number(st.total || 0);
  const engagedSessions = Number(st.engaged || 0);
  const step4plus = Number(st.step4plus || 0);
  const submittedInStudio = Number(st.submitted || 0);

  const liveOrders = row0<{ total?: number; pending?: number; approved?: number; expired?: number }>(16);

  const rangeEvents = new Map<string, number>();
  for (const r of rows<{ k: string; c: number }>(17)) {
    rangeEvents.set(r.k, Number(r.c || 0));
  }
  const allEvents = new Map<string, number>();
  for (const r of rows<{ k: string; c: number }>(18)) {
    allEvents.set(r.k, Number(r.c || 0));
  }

  const ordersCreatedRange = rangeEvents.get('order_created') ?? 0;
  const ordersApprovedRange =
    (rangeEvents.get('order_approved') ?? 0) + (rangeEvents.get('order_auto_approved') ?? 0);
  const downloadsPdfRange = rangeEvents.get('download_pdf') ?? 0;
  const downloadsDocxRange = rangeEvents.get('download_docx') ?? 0;
  const totalDownloadsRange = downloadsPdfRange + downloadsDocxRange;

  const uniqueVisitors = Number(rangeVisitRow.uv || 0);
  const engagementRate = studioSessions > 0 ? Math.round((engagedSessions / studioSessions) * 100) : 0;
  const conversionBase = studioSessions > 0 ? studioSessions : uniqueVisitors;
  const conversionRate = conversionBase > 0 ? Math.round((ordersCreatedRange / conversionBase) * 100) : 0;

  // Templates breakdown: studio tries + orders created
  const studioTplCounts = new Map<TemplateId, number>();
  for (const id of TEMPLATE_IDS) studioTplCounts.set(id, 0);
  for (const r of rows<{ current_template: string; templates_tried: string }>(14)) {
    const counted = new Set<TemplateId>();
    if (isValidTemplate(r.current_template)) counted.add(r.current_template);
    try {
      const parsed = JSON.parse(r.templates_tried) as unknown;
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (isValidTemplate(item)) counted.add(item);
        }
      }
    } catch {
      // ignore
    }
    for (const id of counted) {
      studioTplCounts.set(id, (studioTplCounts.get(id) ?? 0) + 1);
    }
  }
  const orderTplCounts = new Map<string, number>();
  for (const r of rows<{ k: string; c: number }>(20)) {
    orderTplCounts.set(r.k, Number(r.c || 0));
  }
  const templates = TEMPLATE_IDS.map((id) => ({
    id,
    studioCount: studioTplCounts.get(id) ?? 0,
    orderCount: orderTplCounts.get(id) ?? 0,
  }));

  // Tracks breakdown (include all 9 tracks with >=0 so admin sees gaps too)
  const trackMap = new Map<string, number>();
  for (const r of rows<{ k: string; c: number }>(11)) trackMap.set(r.k, Number(r.c || 0));
  const tracks = CAREER_TRACK_IDS.map((id) => ({ id, count: trackMap.get(id) ?? 0 })).sort(
    (a, b) => b.count - a.count,
  );

  const normalizeKv = (idx: number) =>
    rows<{ k: string; c: number }>(idx).map((r) => ({ key: String(r.k || ''), count: Number(r.c || 0) }));

  // Ensure accent/font lists stay clean
  const accents = normalizeKv(12).filter((x) => x.key === 'default' || ACCENT_IDS.includes(x.key as never));
  const fonts = normalizeKv(13).filter((x) => FONT_STYLE_IDS.includes(x.key as never));

  const recentSessions: StudioSessionSummary[] = rows<Record<string, unknown>>(15).map((r) => {
    let tried: string[] = [];
    try {
      const p = JSON.parse(String(r.templates_tried || '[]')) as unknown;
      if (Array.isArray(p)) tried = p.filter((x) => typeof x === 'string');
    } catch {
      tried = [];
    }
    return {
      sessionId: String(r.session_id || ''),
      startedAt: Number(r.started_at || 0),
      lastSeenAt: Number(r.last_seen_at || 0),
      durationSec: Number(r.duration_sec || 0),
      country: String(r.country || 'XX'),
      device: (r.device === 'mobile' || r.device === 'tablet' ? r.device : 'desktop') as DeviceType,
      uiLang: r.ui_lang === 'en' ? 'en' : 'ar',
      referrerHost: String(r.referrer_host || 'direct'),
      entryTemplate: isValidTemplate(r.entry_template) ? r.entry_template : 'harvard',
      currentTemplate: isValidTemplate(r.current_template) ? r.current_template : 'harvard',
      templatesTried: tried,
      accentPicked: String(r.accent_picked || 'default'),
      fontPicked: String(r.font_picked || 'default'),
      careerTrack: String(r.career_track || 'fresh'),
      usedQuickFill: Boolean(r.used_quick_fill),
      startedBlank: Boolean(r.started_blank),
      usedTranslit: Boolean(r.used_translit),
      usedSuggestions: Boolean(r.used_suggestions),
      uploadedPhoto: Boolean(r.uploaded_photo),
      openedPreview: Boolean(r.opened_preview),
      hitArabicError: Boolean(r.hit_arabic_error),
      hitOverflowWarn: Boolean(r.hit_overflow_warn),
      enteredPersonalInfo: Boolean(r.entered_personal_info),
      isEditMode: Boolean(r.is_edit_mode),
      submittedOrder: Boolean(r.submitted_order),
      maxStep: Number(r.max_step || 1),
      completionScore: Number(r.completion_score || 0),
      interactionCount: Number(r.interaction_count || 0),
      orderToken: typeof r.order_token === 'string' && r.order_token ? r.order_token : null,
    };
  });

  const parseCleanup = (idx: number) => {
    const r = batch[idx].results?.[0] as { created_at?: number; meta_json?: string | null } | undefined;
    if (!r || !r.created_at) return null;
    let parsed: Record<string, unknown> = {};
    try {
      if (r.meta_json) parsed = JSON.parse(r.meta_json) as Record<string, unknown>;
    } catch {
      parsed = {};
    }
    return {
      createdAt: Number(r.created_at),
      deletedPending: Number(parsed.deletedPending || 0),
      deletedExpired: Number(parsed.deletedExpired || 0),
    };
  };

  let avgPdfCpuMs = 0;
  let avgDocxCpuMs = 0;
  for (const r of rows<{ k: string; avg_cpu: number | null }>(21)) {
    if (r.k === 'download_pdf') avgPdfCpuMs = Math.round(Number(r.avg_cpu || 0));
    if (r.k === 'download_docx') avgDocxCpuMs = Math.round(Number(r.avg_cpu || 0));
  }

  const tc = row0<{ orders_c?: number; visits_c?: number; sessions_c?: number; events_c?: number }>(25);

  const recentEvents: ServiceEventItem[] = rows<{
    id: number;
    created_at: number;
    event_type: string;
    template: string | null;
    format: string | null;
    cpu_ms: number | null;
    meta_json: string | null;
  }>(24).map((r) => {
    let meta: Record<string, unknown> | null = null;
    if (r.meta_json) {
      try {
        meta = JSON.parse(r.meta_json) as Record<string, unknown>;
      } catch {
        meta = null;
      }
    }
    return {
      id: Number(r.id),
      createdAt: Number(r.created_at),
      eventType: r.event_type,
      template: r.template,
      format: r.format,
      cpuMs: r.cpu_ms !== null ? Number(r.cpu_ms) : null,
      meta,
    };
  });

  return {
    rangeDays,
    todayKey,
    generatedAt: now,
    kpis: {
      visitorsToday: Number(todayRow.uv || 0),
      pageviewsToday: Number(todayRow.pv || 0),
      uniqueVisitors,
      pageviews: Number(rangeVisitRow.pv || 0),
      allTimeVisitors: Number(allVisitRow.uv || 0),
      allTimePageviews: Number(allVisitRow.pv || 0),
      studioSessions,
      engagedSessions,
      engagementRate,
      livePendingOrders: Number(liveOrders.pending || 0),
      liveApprovedOrders: Number(liveOrders.approved || 0),
      liveExpiredOrders: Number(liveOrders.expired || 0),
      liveTotalOrders: Number(liveOrders.total || 0),
      ordersCreatedRange,
      ordersApprovedRange,
      ordersCreatedAllTime: allEvents.get('order_created') ?? 0,
      downloadsPdfRange,
      downloadsDocxRange,
      downloadsPdfAllTime: allEvents.get('download_pdf') ?? 0,
      downloadsDocxAllTime: allEvents.get('download_docx') ?? 0,
      exportErrorsRange: rangeEvents.get('export_error') ?? 0,
      conversionRate,
    },
    dailySeries,
    funnel: [
      { key: 'visitors', label: 'زوار الموقع', count: uniqueVisitors },
      { key: 'studio', label: 'دخلوا الاستوديو', count: studioSessions },
      { key: 'engaged', label: 'جرّبوا فعليًا', count: engagedSessions },
      { key: 'step4', label: 'وصلوا للخطوة 4+', count: step4plus },
      { key: 'orders', label: 'أرسلوا طلب', count: Math.max(ordersCreatedRange, submittedInStudio) },
      { key: 'approved', label: 'تم التفعيل', count: ordersApprovedRange },
      { key: 'downloads', label: 'تحميلات ملفات', count: totalDownloadsRange },
    ],
    breakdowns: {
      templates,
      tracks,
      accents,
      fonts,
      devices: normalizeKv(6),
      countries: normalizeKv(5),
      referrers: normalizeKv(7),
      utms: normalizeKv(8),
      pages: normalizeKv(4),
      stepsReached: [1, 2, 3, 4, 5, 6].map((step) => ({
        step,
        count: Number(st[`s${step}`] || 0),
      })),
      uxSignals: {
        totalSessions: studioSessions,
        avgDurationSec: Math.round(Number(st.avg_dur || 0)),
        avgCompletionScore: Number((Number(st.avg_comp || 0)).toFixed(1)),
        quickFill: Number(st.quick_fill || 0),
        startedBlank: Number(st.started_blank || 0),
        usedTranslit: Number(st.used_translit || 0),
        usedSuggestions: Number(st.used_suggestions || 0),
        uploadedPhoto: Number(st.uploaded_photo || 0),
        openedPreview: Number(st.opened_preview || 0),
        enteredPersonalInfo: Number(st.entered_personal || 0),
        hitArabicError: Number(st.hit_ar || 0),
        hitOverflowWarn: Number(st.hit_overflow || 0),
        submittedOrder: submittedInStudio,
        langAr: Number(st.lang_ar || 0),
        langEn: Number(st.lang_en || 0),
      },
    },
    recentSessions,
    serviceHealth: {
      lastCronCleanup: parseCleanup(22),
      lastManualCleanup: parseCleanup(23),
      avgPdfCpuMs,
      avgDocxCpuMs,
      exportErrorsAllTime: allEvents.get('export_error') ?? 0,
      tableCounts: {
        orders: Number(tc.orders_c || 0),
        pageVisits: Number(tc.visits_c || 0),
        studioSessions: Number(tc.sessions_c || 0),
        serviceEvents: Number(tc.events_c || 0),
      },
      recentEvents,
    },
    settings,
  };
}
