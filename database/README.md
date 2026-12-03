# IS 402 — Database Artifacts (`database/`)

This folder holds the PostgreSQL schema, seed scripts, and ERD documentation for the Solomon Rise & Care Association (SRCA) platform:

- `migrations/` — Idempotent PostgreSQL 16+ DDL scripts executed automatically on server boot:
  - `001_mail_and_ai_schema.sql` — Role mailboxes, threaded messages, spam filters, knowledge base, and AI audit log.
  - `002_field_operations_schema.sql` — Offline-first `field_entries` (unique `client_uuid` idempotency + `approved_at`/`approved_by` + consent withdrawal flags), `field_media`, `field_conflicts`, and `field_accounts`.
  - `003_ops_finance_and_hours.sql` — Operational cash-in/cash-out ledger and worker shift time logs.
  - `004_platform_core_schema.sql` — `staff_users`, `crm_inquiries`, `ai_donor_updates`, `cms_pages` + `cms_page_versions`, `university_problems`/`applications`/`milestones`, and `admin_audit_logs`.
- `seeds/001_baseline_seed.sql` — Idempotent PostgreSQL baseline seed script populating verified November 2026 SRCA field entries (`1,602` approved people helped + 1 pending review record), CMS pages, and role mailboxes. (Sensitive staff password hashes and TOTP MFA secrets are injected exclusively at runtime from AWS Secrets Manager / EB environment properties and are never stored in SQL.)
- `erd/` — Entity-Relationship Diagram exports (`srca-erd.mmd`, `srca-erd.png`, `srca-erd.html`) detailing tables, column types, primary/foreign surrogate keys, cardinality, and optionality.

## Dual Persistence Driver Design
Every store module (`server/src/db/*Store.ts`) shares an identical parameterized query contract supporting **PostgreSQL (`pg.Pool`)** in AWS RDS production and **built-in `node:sqlite`** in isolated local development and automated test suites (`npm run test`), ensuring zero SQL interpolation (`$1`/`?` bindings only) and 100% deterministic verification.
