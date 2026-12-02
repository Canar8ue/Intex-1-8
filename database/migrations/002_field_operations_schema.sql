-- SRCA Offline-First Field Operations, Media & Conflict Schema (PostgreSQL 16+)
-- Idempotent migration executed at server boot when RDS/Postgres is configured.

CREATE TABLE IF NOT EXISTS field_entries (
  id TEXT PRIMARY KEY,
  client_uuid TEXT UNIQUE,
  template_type TEXT NOT NULL DEFAULT 'general',
  project_or_business TEXT NOT NULL,
  province TEXT NOT NULL,
  site_name TEXT NOT NULL,
  pillar TEXT NOT NULL CHECK (pillar IN ('education', 'basic-human-needs', 'job-creation')),
  entry_type TEXT NOT NULL CHECK (entry_type IN ('visit', 'people served', 'business metrics', 'story')),
  entry_date TEXT NOT NULL,
  gps TEXT NOT NULL DEFAULT '-9.4456, 159.9729',
  people_served INTEGER NOT NULL DEFAULT 0,
  water_systems_built INTEGER NOT NULL DEFAULT 0,
  employees_count INTEGER NOT NULL DEFAULT 0,
  hours_worked NUMERIC NOT NULL DEFAULT 0,
  monthly_revenue_sbd NUMERIC NOT NULL DEFAULT 0,
  monthly_revenue_usd NUMERIC NOT NULL DEFAULT 0,
  template_data_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  photo_label TEXT,
  photo_compressed_kb INTEGER,
  photo_url TEXT,
  photo_alt TEXT,
  before_photo_url TEXT,
  photo_pending_wifi BOOLEAN NOT NULL DEFAULT FALSE,
  consent_person_name TEXT,
  is_minor BOOLEAN NOT NULL DEFAULT FALSE,
  guardian_name TEXT,
  consent_withdrawn BOOLEAN NOT NULL DEFAULT FALSE,
  note TEXT NOT NULL DEFAULT '',
  recorded_by TEXT NOT NULL,
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'rejected')),
  review_note TEXT,
  approved_at TIMESTAMPTZ,
  approved_by TEXT,
  revision INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE field_entries ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;
ALTER TABLE field_entries ADD COLUMN IF NOT EXISTS approved_by TEXT;

CREATE INDEX IF NOT EXISTS idx_field_entries_status_created ON field_entries(review_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_field_entries_uuid ON field_entries(client_uuid);

CREATE TABLE IF NOT EXISTS field_media (
  id TEXT PRIMARY KEY,
  entry_id TEXT NOT NULL REFERENCES field_entries(id) ON DELETE CASCADE,
  slot TEXT NOT NULL CHECK (slot IN ('primary', 'before')),
  mime_type TEXT NOT NULL DEFAULT 'image/webp',
  size_bytes INTEGER NOT NULL,
  data_base64 TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_field_media_entry ON field_media(entry_id);

CREATE TABLE IF NOT EXISTS field_conflicts (
  id TEXT PRIMARY KEY,
  entry_id TEXT NOT NULL,
  project_or_business TEXT NOT NULL,
  field_label TEXT NOT NULL,
  version_a_json JSONB NOT NULL,
  version_b_json JSONB NOT NULL,
  resolved_choice TEXT CHECK (resolved_choice IN ('A', 'B')),
  resolved_by TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_field_conflicts_entry ON field_conflicts(entry_id);

CREATE TABLE IF NOT EXISTS field_accounts (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'field',
  default_island TEXT NOT NULL DEFAULT 'Honiara',
  default_province TEXT NOT NULL DEFAULT 'Guadalcanal',
  avatar_color TEXT NOT NULL DEFAULT '#0A5C8A',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
