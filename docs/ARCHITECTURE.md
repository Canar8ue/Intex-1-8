# System Architecture — SRCA Platform

See visual diagrams in [`docs/diagrams/system-architecture.png`](./diagrams/system-architecture.png) and [`docs/diagrams/data-flow-diagram.png`](./diagrams/data-flow-diagram.png) (Mermaid source: `.mmd`).

---

## 1. End-to-End Application Topology

```text
Internet Users (Donors / Staff / Solomon Islands Field Phones)
        │  HTTPS (TLS 1.3 · Cloudflare Full Strict + SPF/DKIM/DMARC DNS)
        ▼
AWS Application Load Balancer (Multi-AZ Public Subnets: 10.42.1.0/24, 10.42.2.0/24)
        │  HTTP → HTTPS redirect · AlbSecurityGroup (80/443 only)
        ▼
AWS Elastic Beanstalk (Node.js 24 on Amazon Linux 2023 · AppSecurityGroup: port 80 from ALB only)
  ├── Static React 19 + Vite SPA & Isolated Field PWA (compression + immutable asset caching)
  └── Express 5 TypeScript REST API (Helmet CSP, CORS, Cookie Auth/MFA, Zod, Rate Limiters)
        ├──► AWS RDS PostgreSQL 16 (Private DB Subnets: 10.42.11.0/24, 10.42.12.0/24 · DbSecurityGroup: 5432 from AppSG only)
        ├──► AWS Secrets Manager (DB & staff auth credentials injected into EB env properties)
        ├──► Amazon SES (us-east-2 · transactional auto-replies & staff alerts)
        ├──► DeepSeek API (deepseek-flash · server-side only, default-OFF triage/drafts/updates)
        └──► Z.ai Speech API (glm-asr · server-side only, EN & Pijin field voice transcription)
```

---

## 2. Client Architecture & Payload Discipline (`client/`)
- **Stack:** React 19, React Router 7, TypeScript, Vite 6, Tailwind CSS v4.
- **Route-Level Code Splitting:** Every route (`HomePage`, `DonatePage`, `OurWorkPage`, `ImpactMapPage`, `AccountabilityPage`, `Admin*`, `Field*`, `DemoPage`) is lazy-loaded via `React.lazy`, keeping the core entry bundle at **`286.8 KB` (`89.6 KB` gzip)** and CSS at **`21.7 KB` gzip**.
- **Route-Aware API Hydration (`PrototypeContext.tsx`):** Public routes fetch only approved field records and CMS copy (zero staff/auth endpoints fired on `/`), with cross-tab `focus`/`visibilitychange` live sync so Admin approvals immediately roll up into `/` KPIs (`1,602` → `1,626`+).
- **Isolated Offline-First Field PWA (`/field`):**
  - `manifest.webmanifest` scoped strictly to `"/field"`.
  - `sw.js` (`srca-field-shell-v3`) precaches only `/field*` app-shell routes (never `/`) to conserve Solomon Islands 3G bandwidth.
  - IndexedDB offline store (`client/src/lib/fieldOfflineDb.ts`) persists queued reports and `<= 150 KB` WebP photos (`client/src/lib/imageCompress.ts`) across restarts and airplane mode, syncing idempotently via `clientUuid`.

---

## 3. Server & Database Architecture (`server/` & `database/`)
- **Express 5 API (`server/src/index.ts`):**
  - `trust proxy` configured for Cloudflare → ALB → nginx → Express.
  - `fieldRoutes` mounted before the global `1mb` JSON limit so authenticated batch offline sync (`POST /api/field/sync`) supports up to `3mb` of compressed WebP batches while all public endpoints remain capped at `1mb`.
  - Known SPA routes return `index.html` with `200 OK` (`Cache-Control: no-cache, no-store, must-revalidate`); unknown paths return HTTP **`404`** while rendering the branded `NotFoundPage`.
- **Dual Persistence Stores (`server/src/db/*Store.ts`):**
  - **Production:** Parameterized PostgreSQL (`pg.Pool`) against private-VPC RDS (`us-east-2`) initialized via idempotent migrations `001`–`004`.
  - **Local / CI Fallback:** Automatic built-in `node:sqlite` driver with identical schema/queries so all **40 tests** run deterministically with zero external dependencies.
- **Security & Auth (`server/src/middleware/auth.ts`):**
  - Staff accounts use per-user salted `scrypt` password hashes + RFC 6238 6-digit TOTP MFA + HMAC-SHA256 signed `HttpOnly` `SameSite=Lax` cookies (`srca_session`, 8h expiry).
  - Field accounts use 4-digit PINs + isolated `srca_field_session` cookies scoped exclusively to field capture and `field@` office chat threads.
