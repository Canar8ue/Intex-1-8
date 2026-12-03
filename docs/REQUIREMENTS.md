# Requirements & Delivery Verification Checklist

All functional, security, database, AI, and infrastructure requirements from the Fall 2026 INTEX Project Brief are verified below against live code and automated tests (`40/40` passing).

## 1. Brand & Visual Identity (`brand/`)
- [x] Full wordmark + compact icon mark in **color**, **one-color black**, and **one-color white**
- [x] Editable **SVG**, **PNG**, and **PDF** exports (`brand/svg/`, `brand/png/`, `brand/island-v3/`, `brand/pdf/SRCA-Logo-Brand-Sheet.pdf`)
- [x] Accessible WCAG 2.2 AA color palette, free web typography (`Plus Jakarta Sans`, `Inter`, `Source Serif 4`), and cultural fit documentation (`brand/BRAND_GUIDE.md`)

## 2. Public Site (`/`)
- [x] Home (exclusive hero, live approved KPIs, national context charts, map, Orchard Charities `96.2%` 990-PF proof, single consented Field Spotlight)
- [x] About, Our Work (`/work` hub + 3 dedicated pillar pages), Impact Map (interactive SVG map + clickable `<dialog>` verified reports), Our Businesses (honest pilot profiles), Accountability (two-entity split, responsive 990-PF table, 3 real downloadable PDFs), Get Involved (role-prefilled pathways), Donate (4-track per-step photo slider + 1-field major/non-liquid asset callback), University Project Board (open challenges + modal application + milestone reporting), Contact (all 14 brief fields + conditional logic + clickable `tel:` links), Privacy Policy (consent withdrawal contact + cookie/Cloudflare disclosures), and HTTP `404` page
- [x] Live PostgreSQL RDS API hydration (`/api/field/entries`, `/api/public/impact-summary`, `/api/cms/pages`, `/api/university/board`) with dynamic approval roll-ups (`1,602` → live increments)

## 3. Admin Site (`/admin`)
- [x] Password (`scrypt`) + 6-digit RFC 6238 TOTP MFA + HMAC-SHA256 `HttpOnly` cookie sessions + server-enforced RBAC (`admin`, `editor`, `viewer`)
- [x] Lite CRM (status pipeline, notes, additional contacts, owner assignment, 5-business-day SLA flag, repeat-submitter matching, spam/rate limiting, AI triage override logging, human-approved draft replies, admin-only formula-safe CSV export, full CRUD)
- [x] Field Review Queue (approve/reject/delete, `approvedAt`/`approvedBy` audit metadata) + Side-by-Side Offline Conflict Resolver
- [x] Consent Registry (minor guardian enforcement + instant HTTP `403` photo revocation and story redaction)
- [x] Site CMS (draft/publish separation + version history & rollback)
- [x] University Project Board Review (4-criterion 100-point rubric scoring + admin-only milestone funding release)
- [x] Multi-Inbox Role Mailboxes (`contact@`, `partnerships@`, `universities@`, `field@`) wired to Amazon SES + immutable Audit Log

## 4. Offline-First Field PWA (`/field`)
- [x] Isolated PWA (`manifest.webmanifest` `scope: "/field"`, `sw.js` `srca-field-shell-v3` without `"/"` precache) under `< 1 MB` initial load
- [x] IndexedDB offline queue (`fieldOfflineDb.ts`), automatic `<= 150 KB` WebP photo compression (`imageCompress.ts`), Wi-Fi-only photo defer toggle, and `clientUuid` idempotency
- [x] 10-entry offline acceptance test verified automatically (`server/src/fieldSync.test.ts` — zero lost/duplicated entries)
- [x] English & Solomon Islands Pijin UI + Z.ai `glm-asr` voice dictation proxy (queued safely offline)

## 5. AI Guardrails & Disclosure
- [x] DeepSeek (`deepseek-flash`) inquiry triage, draft replies (human approval required), and source-cited donor updates linked to `field_entry` IDs
- [x] Zero beneficiary PII or unconsented photos sent to any AI provider; pre/post-LLM prompt-injection protection (`promptGuard.ts`)
- [x] 30-inquiry triage accuracy benchmark implemented, exposed via API, and verified in CI (`96.7%` overall, `100%` type, `100%` spam)
- [x] Full AI Disclosure Statement published ([docs/AI_DISCLOSURE.md](./AI_DISCLOSURE.md))

## 6. Infrastructure, Database & Handoff (IS 402 & IS 404)
- [x] Normalized PostgreSQL migrations (`database/migrations/001`–`004`), idempotent baseline seed SQL (`database/seeds/001_baseline_seed.sql`), and ERD exports (`database/erd/`)
- [x] Custom non-overlapping VPC (`10.42.0.0/16`) CloudFormation IaC template (`infra/cloudformation/vpc.yaml`)
- [x] Multi-AZ AWS Elastic Beanstalk environments (`srca-prod` + `srca-dev`) in `us-east-2` with ALB HTTPS redirect, Cloudflare Full (Strict) TLS, private RDS PostgreSQL, AWS Secrets Manager credentials, and Amazon SES SPF/DKIM/DMARC
- [x] Complete Build vs. Buy ([BUILD_VS_BUY.md](./BUILD_VS_BUY.md)), Running Costs ([RUNNING_COSTS.md](./RUNNING_COSTS.md)), Threat Model ([SECURITY_POC.md](./SECURITY_POC.md)), and Operations Handoff Guide ([HANDOFF.md](./HANDOFF.md))
