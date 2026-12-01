-- SRCA Unified Multi-Inbox Mail & AI Assistant Schema (PostgreSQL 16+)
-- Idempotent migration executed at server boot when RDS/Postgres is configured.

CREATE TABLE IF NOT EXISTS mail_accounts (
  address TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  purpose TEXT NOT NULL,
  color_hex TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mail_messages (
  id TEXT PRIMARY KEY,
  thread_key TEXT NOT NULL,
  message_id_header TEXT NOT NULL,
  in_reply_to TEXT,
  references_header TEXT,
  account_address TEXT NOT NULL REFERENCES mail_accounts(address) ON DELETE CASCADE,
  direction TEXT NOT NULL CHECK (direction IN ('in', 'out')),
  box TEXT NOT NULL CHECK (box IN ('inbox', 'human_review', 'sent', 'spam', 'archive', 'trash')),
  from_address TEXT NOT NULL,
  from_name TEXT NOT NULL DEFAULT '',
  to_addresses TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  body_text TEXT NOT NULL DEFAULT '',
  preview TEXT NOT NULL DEFAULT '',
  source_channel TEXT NOT NULL DEFAULT 'email',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  is_starred BOOLEAN NOT NULL DEFAULT FALSE,
  tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  spam_score INTEGER NOT NULL DEFAULT 0,
  spam_verdict TEXT NOT NULL DEFAULT 'clean',
  spam_reasons_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  injection_risk TEXT NOT NULL DEFAULT 'none' CHECK (injection_risk IN ('none', 'low', 'high')),
  injection_reasons_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ai_summary TEXT NOT NULL DEFAULT '',
  ai_triage_label TEXT NOT NULL DEFAULT '',
  human_review_reason TEXT NOT NULL DEFAULT '',
  via TEXT NOT NULL DEFAULT 'manual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mail_messages_account_box ON mail_messages(account_address, box, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_mail_messages_thread ON mail_messages(thread_key, created_at ASC);

CREATE TABLE IF NOT EXISTS mail_drafts (
  id TEXT PRIMARY KEY,
  account_address TEXT NOT NULL REFERENCES mail_accounts(address) ON DELETE CASCADE,
  reply_to_message_id TEXT,
  to_address TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  body_text TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT 'staff',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS knowledge_base (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_assistant_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  master_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  auto_reply_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  auto_summarize_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  show_inline_summaries BOOLEAN NOT NULL DEFAULT FALSE,
  auto_triage_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  human_review_fallback BOOLEAN NOT NULL DEFAULT TRUE,
  daily_auto_reply_cap INTEGER NOT NULL DEFAULT 50,
  custom_instructions TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_rules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  account_scope TEXT NOT NULL DEFAULT '*',
  action_type TEXT NOT NULL CHECK (action_type IN ('auto_reply_from_kb', 'mark_human_review', 'draft_for_review', 'tag_and_route')),
  condition_prompt TEXT NOT NULL DEFAULT '',
  reply_instructions TEXT NOT NULL DEFAULT '',
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  daily_cap INTEGER NOT NULL DEFAULT 50,
  runs_today INTEGER NOT NULL DEFAULT 0,
  runs_day TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_chat_history (
  id TEXT PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  tool_calls_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_audit_logs (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  actor TEXT NOT NULL,
  message_id TEXT,
  rule_id TEXT,
  detail TEXT NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS spam_filters (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('allow', 'block')),
  field TEXT NOT NULL CHECK (field IN ('from', 'domain', 'subject', 'body', 'any')),
  pattern TEXT NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  hits INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
