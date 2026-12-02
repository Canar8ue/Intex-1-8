-- SRCA Core Platform Schema: Staff Auth/MFA, Lite CRM, AI Donor Updates, CMS, University Board, Audit Log
-- Idempotent migration executed at server boot when RDS/Postgres is configured.

CREATE TABLE IF NOT EXISTS staff_users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'editor', 'viewer')),
  password_hash TEXT NOT NULL,
  mfa_secret TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crm_inquiries (
  id TEXT PRIMARY KEY,
  contact_email TEXT NOT NULL,
  inquiry_type TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  organization_and_role TEXT,
  country_or_state TEXT NOT NULL,
  pillars_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  support_types_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  giving_range TEXT,
  university_and_program TEXT,
  message TEXT NOT NULL,
  newsletter_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  consent_to_contact BOOLEAN NOT NULL DEFAULT TRUE,
  source_page TEXT NOT NULL DEFAULT '/contact',
  submitted_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'In conversation', 'Partner/Donor', 'Closed')),
  owner TEXT NOT NULL DEFAULT 'Tanner Abbott',
  ai_suggested_type TEXT NOT NULL DEFAULT 'other',
  ai_suggested_pillar TEXT NOT NULL DEFAULT 'Education',
  ai_suggested_owner TEXT NOT NULL DEFAULT 'Tanner Abbott',
  ai_confidence NUMERIC NOT NULL DEFAULT 0.9,
  ai_spam_flag BOOLEAN NOT NULL DEFAULT FALSE,
  staff_override_reason TEXT,
  draft_reply TEXT NOT NULL DEFAULT '',
  reply_sent_by_human BOOLEAN NOT NULL DEFAULT FALSE,
  notes_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  additional_contacts_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  repeat_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_inquiries_email ON crm_inquiries(LOWER(contact_email));
CREATE INDEX IF NOT EXISTS idx_crm_inquiries_status ON crm_inquiries(status, created_at DESC);

CREATE TABLE IF NOT EXISTS ai_donor_updates (
  id TEXT PRIMARY KEY,
  period_label TEXT NOT NULL,
  title TEXT NOT NULL,
  draft_markdown TEXT NOT NULL,
  source_entry_ids_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  model_used TEXT NOT NULL DEFAULT 'deepseek-flash',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved')),
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_pages (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  published_headline TEXT NOT NULL,
  published_summary TEXT NOT NULL,
  draft_headline TEXT NOT NULL,
  draft_summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Published' CHECK (status IN ('Published', 'Draft')),
  version INTEGER NOT NULL DEFAULT 1,
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cms_page_versions (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES cms_pages(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  headline TEXT NOT NULL,
  summary TEXT NOT NULL,
  status TEXT NOT NULL,
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_cms_versions_page ON cms_page_versions(page_id, version DESC);

CREATE TABLE IF NOT EXISTS university_problems (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  pillar TEXT NOT NULL CHECK (pillar IN ('education', 'basic-human-needs', 'job-creation')),
  sponsor_lead TEXT NOT NULL,
  budget_label TEXT NOT NULL,
  milestone_budget_usd INTEGER NOT NULL DEFAULT 3000,
  timeline_weeks INTEGER NOT NULL DEFAULT 12,
  summary TEXT NOT NULL,
  milestones_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  rubric_weights_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Under Review', 'Funded', 'Completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS university_applications (
  id TEXT PRIMARY KEY,
  problem_id TEXT NOT NULL REFERENCES university_problems(id) ON DELETE CASCADE,
  university_name TEXT NOT NULL,
  program_name TEXT NOT NULL,
  team_name TEXT NOT NULL,
  team_size INTEGER NOT NULL DEFAULT 3,
  contact_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  faculty_advisor TEXT NOT NULL DEFAULT '',
  semester_term TEXT NOT NULL DEFAULT 'Fall 2026',
  proposal_summary TEXT NOT NULL,
  proposal_url TEXT NOT NULL DEFAULT '',
  requested_budget_usd INTEGER NOT NULL DEFAULT 3000,
  rubric_scores_json JSONB NOT NULL DEFAULT '{"localFit":0,"feasibility":0,"impact":0,"sustainability":0}'::jsonb,
  total_score INTEGER NOT NULL DEFAULT 0,
  reviewer_notes TEXT NOT NULL DEFAULT '',
  decision_status TEXT NOT NULL DEFAULT 'submitted' CHECK (decision_status IN ('submitted', 'under_review', 'accepted', 'declined')),
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_uni_apps_problem ON university_applications(problem_id, created_at DESC);

CREATE TABLE IF NOT EXISTS university_milestones (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES university_applications(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL REFERENCES university_problems(id) ON DELETE CASCADE,
  milestone_no INTEGER NOT NULL,
  title TEXT NOT NULL,
  funding_amount_usd INTEGER NOT NULL DEFAULT 1000,
  progress_report_text TEXT NOT NULL DEFAULT '',
  report_url TEXT NOT NULL DEFAULT '',
  reported_at TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'report_submitted', 'verified', 'funded')),
  verified_by TEXT,
  released_at TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_uni_milestones_app ON university_milestones(application_id, milestone_no ASC);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_logs(created_at DESC);
