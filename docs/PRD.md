# Product Requirements Document (PRD) — Solomon Rise & Care Association (SRCA)

## 1. Mission & Background
Established in 2025 as a registered charitable trust in Honiara (`CT 134 of 2026`), **Solomon Rise & Care Association (SRCA)** employs **110 local staff** across three pillars of local self-reliance, funded primarily through U.S. 501(c)(3) partner **Orchard Charities** (`EIN 87-1167341`):
1. **Education** — P-13 school fees, uniforms, textbooks, digital literacy, and BYU Pathway mentoring (`977` students Nursery–Form 7).
2. **Basic Human Needs** — Home WASH stations (`105` built, `450+` served), cyclone-safe home repairs, and food support for `65` widows and single mothers.
3. **Job Creation** — *"A job first, then a business"* — building steady local employment inside SR&C-owned pilots (*Honiara Café & Shave Ice*, *Guadalcanal Farming & Gardens*, *Makira HER* scoping) before spin-out.

## 2. Target User Groups
- **Individual Donors (U.S. & Global):** Understand SRCA's mission immediately, explore tangible impact per dollar on `/donate`, verify `96.2%` Orchard Charities 990-PF grant disbursement, and submit a pledge or question.
- **Major Donors & Institutional Funders:** Inspect two-entity governance, download stewardship PDFs, verify IRS 990-PF filings on `/accountability`, and request a personal callback for wire or non-liquid asset gifts (`fine art, gold, silver, stocks, DAFs, IRAs, real estate`).
- **University, Business & Volunteer Partners:** Browse open field challenges on `/university-board`, apply with milestone budgets, explore business pilots, and connect with named leads on `/contact`.
- **SRCA Board & Staff (U.S.):** Manage inquiries in Lite CRM (5-business-day SLA, AI triage, admin CSV export), review/approve field submissions, resolve offline conflicts, manage photo consent, publish CMS copy, and review university milestones in `/admin`.
- **SRCA Field Staff (Solomon Islands):** Capture visits, counts, photos (`<= 150 KB` WebP), GPS, guardian consent, and EN/Pijin voice notes offline on budget Android phones in `/field`.

## 3. Core Delivered Surfaces
1. **Brand & Logo System (`brand/`):** Full wordmark and compact icon marks in color, one-color black, and one-color white across editable SVG, PNG, and PDF exports.
2. **Public Website (`/`):** Home (exclusive hero banner + live database-backed KPIs + national context charts + interactive map + 990-PF stewardship & single Field Spotlight), Our Work (`/work` + 3 pillar pages), Impact Map (`/impact-map` + interactive `<dialog>` field reports), Our Businesses (`/businesses`), Accountability (`/accountability` + 3 downloadable PDFs + responsive 990-PF table), About (`/about`), Get Involved (`/get-involved`), Donate (`/donate` interactive per-step photo slider + 1-field major-gift callback), University Project Board (`/university-board`), Contact (`/contact` with all 14 inquiry fields), Privacy Policy (`/privacy`), and branded `404` page.
3. **Staff Admin Portal (`/admin`):** Password + TOTP MFA + RBAC (`admin`, `editor`, `viewer`), Operations Overview, Workers Hub (Field Approvals, Offline Conflict Resolver, Worker Direct Chat, Team Map), Lite CRM, Role Mailboxes + Default-OFF DeepSeek Assistant, Site CMS (draft/publish/rollback), Consent Registry (instant withdrawal), University Rubric & Milestones, and immutable Audit Log.
4. **Offline-First Field PWA (`/field`):** Scoped strictly to `/field` (`manifest.webmanifest` + `sw.js`), IndexedDB offline queue, `clientUuid` idempotency, automatic `<= 150 KB` WebP compression, EN/Pijin UI, Z.ai `glm-asr` voice transcription, and conflict resolution.

## 4. Non-Functional & Compliance Guardrails
- **Data Integrity:** All public headline metrics compute dynamically from `reviewStatus === "approved"` database entries with an as-of date; zero fabricated statistics.
- **Accessibility:** WCAG 2.2 AA contrast (`>= 4.5:1` text, high-contrast `#F5C423` dark-surface focus rings), `>= 44×44px` touch targets, explicit form labels, `Escape`-dismissible dialogs/drawer.
- **Low Bandwidth:** Code-split Vite chunks (`89.6 KB` gzip core JS), optimized WebP photography, gzip compression, immutable asset caching, and isolated `/field` service worker precache (`< 1 MB` initial load).
- **AI Safety:** Human-in-the-loop approval on all external drafts, default-OFF email automation, `promptGuard.ts` nonce boundaries, 30-inquiry accuracy benchmark (`96.7%`), and zero beneficiary PII or unconsented photos sent to any AI provider.
