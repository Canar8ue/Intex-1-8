# INTEX-1-8 — Solomon Rise & Care Association (SRCA)

Fall 2026 BYU Information Systems INTEX — **Section 1, Group 8 (`1-08`)**  
**Team:** Tanner Abbott (Product Owner & Dev) · Austin Pence (Scrum Master & Dev) · Jarin Canar (Dev)

A full-stack public donor platform, staff Admin CRM/CMS/Review portal, and offline-first mobile Field PWA built for **Solomon Rise & Care Association (SRCA)** in the Solomon Islands (`Charitable Trust CT 134 of 2026`) and its U.S. 501(c)(3) funding partner **Orchard Charities** (`EIN 87-1167341`).

---

## Key Documentation & Deliverable Index

| Document | Purpose |
|---|---|
| [docs/DESIGN_DECISIONS.md](docs/DESIGN_DECISIONS.md) | Empirical UX/philanthropy research justifications, client-wishlist adaptations, and Architecture Decision Records (ADRs) |
| [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md) | Verified World Bank/ILOSTAT/ITU indicators, SRCA Nov 2026 metrics, Orchard Charities IRS 990-PF filings, and media attribution |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Full-stack topology, data flow, code-splitting payload budgets, and AWS Elastic Beanstalk + RDS network layout |
| [docs/SECURITY_POC.md](docs/SECURITY_POC.md) | Security verification matrix mapped to live code/tests + STRIDE Threat Model |
| [docs/AI_DISCLOSURE.md](docs/AI_DISCLOSURE.md) | Development & production AI disclosure, privacy guardrails, fallback behavior, and 30-inquiry triage benchmark (`96.7%`) |
| [docs/BUILD_VS_BUY.md](docs/BUILD_VS_BUY.md) | Build vs. configure vs. buy evaluation for CRM, CMS, and transactional email |
| [docs/RUNNING_COSTS.md](docs/RUNNING_COSTS.md) | Monthly AWS, Cloudflare, SES, and AI API cost breakdown & assumptions |
| [docs/HANDOFF.md](docs/HANDOFF.md) | Non-developer Admin Guide, technical runbook, health checks, backup/restore verification, and PostgreSQL roles/grants |
| [docs/PRD.md](docs/PRD.md) & [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) | Product specification and complete delivery checklist |
| [docs/TEST_CREDENTIALS.md](docs/TEST_CREDENTIALS.md) | Staff RBAC policy & environment-driven authentication setup |
| [brand/BRAND_GUIDE.md](brand/BRAND_GUIDE.md) | SRCA visual identity, WCAG 2.2 AA palette, and full/icon SVG, PNG, and PDF exports |

---

## Repository Structure

```text
INTEX-1-8/
├── .github/                  # GitHub Actions CI workflow & PR verification template
├── brand/                    # SRCA logo & compact icon sets (color, black, white — SVG, PNG, PDF) + Brand Guide
├── client/                   # React 19 + Vite + TypeScript + Tailwind CSS v4 (Public, Admin, Field PWA, /demo, /prototypes)
│   └── public/               # WebP assets, downloadable Accountability PDFs, Field PWA manifest & service worker, robots/sitemap
├── server/                   # Node.js 24 + Express 5 + TypeScript API (Helmet CSP, CORS, rate limiting, Zod, pg + node:sqlite)
│   └── src/
│       ├── db/               # Parameterized PostgreSQL + SQLite stores (field, mail, ops, platform)
│       ├── middleware/       # Scrypt password auth, RFC 6238 TOTP MFA, HMAC HttpOnly cookies, RBAC guards
│       ├── routes/           # Domain routers (field, platform/CRM/CMS/university, mail, AI, ops)
│       ├── services/         # Prompt-injection guard, spam scanner, DeepSeek, Z.ai ASR, Amazon SES
│       └── types/            # Shared TypeScript domain contracts
├── database/                 # IS 402 PostgreSQL migrations (001–004), idempotent baseline seed SQL, and ERD exports
├── infra/                    # IS 404 AWS CloudFormation VPC (10.42.0.0/16), Elastic Beanstalk config, and packaging script
├── tests/                    # Automated test documentation (42 unit/integration/security tests across server & client)
└── docs/                     # Complete engineering, security, research, cost, AI disclosure, and handoff documentation
```

---

## Local Setup & Verification

### Prerequisites
- **Node.js 22+** (deployed on Node.js 24 on Amazon Linux 2023)
- **PostgreSQL 16+** (optional locally — the server automatically falls back to built-in `node:sqlite` for zero-config offline development and CI testing)

### Install & Run Locally
```bash
npm run install:all
npm run dev:server   # API on http://localhost:8080
npm run dev:client   # Vite dev server on http://localhost:5173
```

### Primary Application Surfaces
- **`/`** — Public donor & partner site (Home, `/work`, `/work/:pillar`, `/impact-map`, `/businesses`, `/accountability`, `/about`, `/get-involved`, `/donate`, `/university-board`, `/contact`, `/privacy`, `/accessibility`, `/terms`)
- **`/admin`** — Staff portal gated by password + 6-digit TOTP MFA with RBAC (`admin`, `editor`, `viewer`): Operations Overview, Field Review & Conflict Resolver, Lite CRM (5-business-day SLA, AI triage, admin-only CSV export), Role Mailboxes + Default-OFF DeepSeek Assistant, Site CMS (draft/publish/version history), Consent Registry (instant withdrawal), University Rubric & Milestones, and Audit Log
- **`/field`** — Offline-first mobile Field PWA (`scope: "/field"`): IndexedDB queue, `clientUuid` idempotency, automatic `<= 150 KB` WebP compression, EN/Pijin UI, Z.ai `glm-asr` voice dictation, and offline conflict handling
- **`/demo`** — Interactive Wantok presentation deck & live walkthrough
- **`/prototypes`** — Interactive showcase of the 3 comparative IS 401 UI design options

### Automated Checks (CI Enforced)
```bash
npm run typecheck   # Strict TypeScript checks (server + client)
npm run test        # 42 automated tests (27 server + 15 client)
npm run build       # Production TypeScript + Vite code-split bundle
```

---

## Class Deliverable Map

| Course | Requirements Covered | Primary Locations |
|---|---|---|
| **IS 401 — Project Management & Design** | Problem/solution framing, documented client-wishlist adaptations, brand system, 3 comparative UI options | [docs/PRD.md](docs/PRD.md), [docs/DESIGN_DECISIONS.md](docs/DESIGN_DECISIONS.md), [brand/](brand/), [client/src/pages/prototypes/](client/src/pages/prototypes/) |
| **IS 402 — Database** | Normalized PostgreSQL schema (4 migrations), idempotent seed SQL, ERD exports, live parameterized SQL reads/writes | [database/migrations/](database/migrations/), [database/seeds/001_baseline_seed.sql](database/seeds/001_baseline_seed.sql), [database/erd/](database/erd/), [server/src/db/](server/src/db/) |
| **IS 403 — Business Programming** | Public/Admin/Field SPA + REST API, password+MFA auth, HttpOnly cookies, RBAC, external APIs (DeepSeek, Z.ai, Amazon SES), decision-commented code | [client/src/](client/src/), [server/src/](server/src/), [docs/SECURITY_POC.md](docs/SECURITY_POC.md), [docs/AI_DISCLOSURE.md](docs/AI_DISCLOSURE.md) |
| **IS 404 — IT Infrastructure** | Non-overlapping VPC (`10.42.0.0/16`) CloudFormation IaC, Multi-AZ Elastic Beanstalk ALB, private RDS PostgreSQL + Secrets Manager, Cloudflare HTTPS | [infra/cloudformation/vpc.yaml](infra/cloudformation/vpc.yaml), [infra/eb/](infra/eb/), [infra/scripts/package-eb.ps1](infra/scripts/package-eb.ps1), [docs/HANDOFF.md](docs/HANDOFF.md) |
