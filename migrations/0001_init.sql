-- Seerty (سيرتي) initial D1 schema
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'expired')),
  template TEXT NOT NULL DEFAULT 'harvard' CHECK (template IN ('harvard', 'tech', 'modern')),
  cv_json TEXT NOT NULL,
  photo_base64 TEXT,
  photo_mime TEXT CHECK (photo_mime IS NULL OR photo_mime IN ('image/jpeg', 'image/png')),
  pdf_downloads_left INTEGER NOT NULL DEFAULT 3 CHECK (pdf_downloads_left >= 0),
  docx_downloads_left INTEGER NOT NULL DEFAULT 3 CHECK (docx_downloads_left >= 0),
  created_at INTEGER NOT NULL,
  approved_at INTEGER,
  expires_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_orders_token ON orders (token);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON orders (status, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_status_expires ON orders (status, expires_at);
