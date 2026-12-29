-- Seerty (سيرتي) visitor analytics, studio telemetry, persistent service events, site settings & admin order notes

CREATE TABLE IF NOT EXISTS page_visits (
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
);

CREATE INDEX IF NOT EXISTS idx_page_visits_day ON page_visits (day_key);
CREATE INDEX IF NOT EXISTS idx_page_visits_visited_at ON page_visits (visited_at);
CREATE INDEX IF NOT EXISTS idx_page_visits_visitor_day ON page_visits (visitor_hash, day_key);

CREATE TABLE IF NOT EXISTS studio_sessions (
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
);

CREATE INDEX IF NOT EXISTS idx_studio_sessions_last_seen ON studio_sessions (last_seen_at);
CREATE INDEX IF NOT EXISTS idx_studio_sessions_day ON studio_sessions (day_key);
CREATE INDEX IF NOT EXISTS idx_studio_sessions_visitor ON studio_sessions (visitor_hash);

CREATE TABLE IF NOT EXISTS service_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at INTEGER NOT NULL,
  day_key TEXT NOT NULL,
  event_type TEXT NOT NULL,
  template TEXT,
  format TEXT,
  cpu_ms INTEGER,
  meta_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_service_events_type_created ON service_events (event_type, created_at);
CREATE INDEX IF NOT EXISTS idx_service_events_day ON service_events (day_key);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS order_meta (
  token TEXT PRIMARY KEY,
  admin_note TEXT NOT NULL DEFAULT '',
  updated_at INTEGER NOT NULL
);
