# SRCA Operations, Admin & Technical Handoff Guide

This runbook equips **SRCA staff** (no developer required) and **future technical maintainers** to operate, monitor, troubleshoot, and extend the SRCA platform (`https://solomonriseandcare.com`) in **AWS `us-east-2`**.

---

## 1. Why SRCA Can Trust This Solution
- **Data Integrity & Human Control:** Every public metric (`1,602` people helped, `977` students, `105` WASH stations, `110` staff) calculates directly from admin-approved PostgreSQL field records, every AI draft requires human approval before sending, and every consent withdrawal revokes public media immediately (`HTTP 403`).
- **Defense-in-Depth Architecture:** Multi-AZ HTTPS traffic behind Cloudflare Full (Strict) TLS flows through a least-privilege Application Load Balancer (`AlbSecurityGroup`) to Elastic Beanstalk EC2 instances (`AppSecurityGroup`) and private-subnet PostgreSQL RDS (`DbSecurityGroup` on port `5432` only), with credentials managed in AWS Secrets Manager and MFA + RBAC enforced on every admin endpoint.

### Key Architecture Pillars
- **Security Features:**
  - Cloudflare Full (Strict) TLS + ALB HTTP-to-HTTPS redirection + Helmet CSP (`script-src 'self'`) & HSTS.
  - Salted `scrypt` password hashing, RFC 6238 6-digit TOTP MFA, HMAC-SHA256 signed `HttpOnly`/`Secure`/`SameSite=Lax` cookies, and server-side RBAC (`admin`, `editor`, `viewer`, `field`).
  - 100% parameterized SQL queries, Zod input schemas, rate limiting, CSV formula neutralization, `promptGuard.ts` nonce boundaries, and immutable `admin_audit_logs`.
- **Reliability Features:**
  - Offline-first Field PWA (`IndexedDB` queue, `clientUuid` idempotency preventing duplicates, side-by-side offline conflict resolution, and `/field`-isolated service worker).
  - Automated daily AWS RDS PostgreSQL snapshots with point-in-time recovery and deterministic non-AI fallbacks whenever DeepSeek or Z.ai APIs are unavailable.
- **Scalability Features:**
  - Custom Multi-AZ VPC (`10.42.0.0/16`) with Multi-AZ Elastic Beanstalk Auto Scaling (`min: 1`, scaling seamlessly across `us-east-2a` and `us-east-2b`), gzip compression, immutable `/assets/*` caching, and route-level React lazy loading.

---

## 2. Routine Staff Tasks (Zero Developer Help Required)

1. **Approve a Field Entry & Update Public Numbers:**
   - Sign in at `/admin` (Editor or Admin) → open **Workers** → **Approvals** tab → review the pending entry, GPS, and consent status → click **Approve & Publish**.
   - Public metrics on `/`, `/work`, and `/impact-map` recalculate automatically on next load/focus.
2. **Resolve an Offline Edit Conflict:**
   - Open **Workers** → **Approvals** → locate any flagged conflict card → inspect **Version A** (office) vs. **Version B** (field device) side-by-side → choose the authoritative version (logged automatically in Audit Log).
3. **Publish or Roll Back a Site Copy Update:**
   - Open **Site & Programs** → **Site CMS** → edit draft headline/summary → click **Save Draft** (does not change the live site) → click **Publish** when ready. Use **Version History → Rollback** to restore any prior version.
4. **Withdraw Photo or Story Consent Immediately:**
   - Open **Site & Programs** → **Consent Registry** → click **Withdraw Consent** next to the record. Media immediately returns `403`, stories/names redact across `/` and `/impact-map`, and the action is recorded in the Audit Log.
5. **Triage Inquiries & Export CRM CSV (Admin Only):**
   - Open **Donors & Contacts** → filter by status (`New`, `Contacted`, `In conversation`, `Partner/Donor`, `Closed`), pillar, or `> 5 business days` SLA alert → review/edit AI draft replies and send manually → click **Export CSV** (restricted to `admin`).
6. **Review University Applications & Release Milestone Funding:**
   - Open **Site & Programs** → **University Board** → score each application across the 4-criterion 100-point rubric → accept qualified teams → verify submitted milestone reports → Admins click **Release Funding** per verified milestone.

---

## 3. Traffic Flow & Technical Health Checks

### End-to-End Request Flow
`Visitor Browser / Android PWA` → **Cloudflare Edge DNS & TLS** (`solomonriseandcare.com`) → **AWS ALB** (`10.42.1.0/24` & `10.42.2.0/24`, port 443) → **Elastic Beanstalk nginx → Node.js 24 Express 5 API** (port 8080) → **AWS RDS PostgreSQL 16** (`10.42.11.0/24` & `10.42.12.0/24`, port 5432, private subnets only).

### Checking Application Health & Troubleshooting
1. **API Liveness Check:**
   ```bash
   curl -s https://solomonriseandcare.com/api/health
   # Expected: {"status":"ok","service":"srca-api","timestamp":"..."}
   ```
2. **Database Connectivity Check:**
   ```bash
   curl -s https://solomonriseandcare.com/api/db-health
   # Expected: {"status":"ok","database":"srca_db","serverTime":"..."}
   ```
3. **Approved Public Metrics Parity Check:**
   ```bash
   curl -s https://solomonriseandcare.com/api/public/impact-summary
   ```
4. **AWS Elastic Beanstalk Health & Logs (CLI):**
   ```bash
   aws elasticbeanstalk describe-environments --region us-east-2 --environment-names srca-prod
   aws elasticbeanstalk request-environment-info --region us-east-2 --environment-name srca-prod --info-type tail
   ```
5. **Common Troubleshooting:**
   - **`503` on `/api/db-health`:** Verify `PGHOST`/`PGUSER`/`PGPASSWORD` in EB environment properties (sourced from Secrets Manager) and confirm `DbSecurityGroup` allows TCP `5432` from `AppSecurityGroup`.
   - **Admin sign-in rejected:** Confirm `SRCA_ADMIN_PASSWORD` and `SRCA_STAFF_MFA_CODE` (or synced TOTP clock) in EB environment properties; check `authLimiter` (10 attempts per 15 min).
   - **SES emails not delivering:** Verify `SES_ENABLED=true`, verified sender identity `solomonriseandcare.com` in `us-east-2`, and Cloudflare SPF/DKIM/DMARC TXT/CNAME records.

---

## 4. Database Roles, Grants & Backup/Restore Procedure

### PostgreSQL Roles & Least-Privilege Grants (`srca_db`)
- **`srca_admin` (RDS Master / Migration Role — stored in AWS Secrets Manager):** Owns `srca_db` schema and executes idempotent startup migrations (`001`–`004`), automated backups, and emergency recovery.
- **`srca_app` (Least-Privilege Application Runtime Role — recommended for steady-state operations):**
  - `GRANT CONNECT ON DATABASE srca_db TO srca_app;`
  - `GRANT USAGE ON SCHEMA public TO srca_app;`
  - `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO srca_app;` (with `REVOKE DELETE ON admin_audit_logs FROM srca_app;` to enforce append-only audit immutability)
  - `GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO srca_app;`
- **`srca_readonly` (Optional Reporting/Audit Role):**
  - `GRANT CONNECT ON DATABASE srca_db TO srca_readonly;`
  - `GRANT USAGE ON SCHEMA public TO srca_readonly;`
  - `GRANT SELECT ON ALL TABLES IN SCHEMA public TO srca_readonly;`

### Automated Daily Backups & Restore Verification
- **Daily Schedule:** AWS RDS `srca-prod-pg` runs automated daily backups (`BackupRetentionPeriod >= 7 days`) with continuous transaction logs for point-in-time recovery.
- **Pre-Launch Restore Test Procedure:**
  1. Take or select the latest automated snapshot of `srca-prod-pg` in AWS RDS (`us-east-2`).
  2. Restore to a temporary verification instance (`srca-restore-test`) in the same private DB subnet group (`DbSubnetGroup`) and `DbSecurityGroup`.
  3. Verify row counts (`SELECT COUNT(*) FROM field_entries WHERE review_status='approved';` and `SELECT COUNT(*) FROM crm_inquiries;`) match production.
  4. Delete the temporary `srca-restore-test` instance immediately afterward to avoid extra RDS charges.

---

## 5. Deploying a New Release
1. Run `npm run typecheck && npm run test && npm run build` locally and confirm all 40 tests pass.
2. Package the Elastic Beanstalk artifact: `.\infra\scripts\package-eb.ps1 -VersionTag "vNext"`.
3. Upload the `.zip` to `s3://srca-eb-artifacts-<project-id>-us-east-2/releases/`, create an EB application version, deploy to `srca-dev` first for verification, and promote to `srca-prod` only after `/api/health`, `/api/db-health`, and UI smoke checks pass.
