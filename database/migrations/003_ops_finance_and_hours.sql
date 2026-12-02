-- SRCA Business Owner Operations Ledger ($ In / $ Out) & Clocked Hours Schema (PostgreSQL 16+)
-- Idempotent migration executed at server boot when RDS/Postgres is configured.

CREATE TABLE IF NOT EXISTS ops_ledger_entries (
  id TEXT PRIMARY KEY,
  entry_date TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('in', 'out')),
  category TEXT NOT NULL,
  pillar TEXT NOT NULL DEFAULT 'operations',
  description TEXT NOT NULL,
  amount_usd NUMERIC NOT NULL,
  amount_sbd NUMERIC NOT NULL,
  is_program BOOLEAN NOT NULL DEFAULT TRUE,
  source TEXT NOT NULL DEFAULT 'office',
  recorded_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ops_ledger_date ON ops_ledger_entries(entry_date DESC);

CREATE TABLE IF NOT EXISTS ops_time_logs (
  id TEXT PRIMARY KEY,
  work_date TEXT NOT NULL,
  staff_name TEXT NOT NULL,
  team_or_site TEXT NOT NULL,
  pillar TEXT NOT NULL DEFAULT 'operations',
  hours NUMERIC NOT NULL,
  source TEXT NOT NULL DEFAULT 'office',
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ops_time_logs_date ON ops_time_logs(work_date DESC);
