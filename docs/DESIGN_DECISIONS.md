# Design Decisions, Empirical UX Research & Architecture Decision Records (ADRs)

This document explains **why every major section, user flow, and architectural trade-off** in the **Solomon Rise & Care Association (SRCA)** platform was designed the way it is—linking each decision to peer-reviewed behavioral studies, published nonprofit/UX benchmarks, iterative supporter usability feedback, and verified repository measurements.

Where our team intentionally refined or simplified items from the initial client wishlist, this document records the underlying problem and the data-backed rationale.

---

## 1. Audience Model & Information Architecture

SRCA serves **four external audiences** and **two internal operational teams**:

| Audience | Core Need | Platform Response |
|---|---|---|
| **Individual Donors (U.S. & Global)** | Grasp the mission within 5 seconds, see tangible outcomes for any dollar amount, and verify funds reach real work | Single-hero homepage (`Help Communities Rise Across the Islands`), live field-verified KPIs (`1,602` people helped), `96.2%` Orchard Charities 990-PF bar, and a zero-bloat `/donate` impact slider with per-step photography |
| **Major Donors & Institutional Funders** | Verify 501(c)(3) governance, inspect public filings, and coordinate wire/stock/DAF/non-cash asset gifts personally | Two-entity legal split (`Orchard Charities` vs. `SRCA CT 134 of 2026`), 3 downloadable governance PDFs + ProPublica 990-PF table on `/accountability`, and a frictionless 1-field email/phone callback on `/donate` |
| **Universities, Businesses & Volunteers** | Find concrete field challenges, clear rubric criteria, and direct human contacts | Dedicated `/university-board` with 4-criterion scoring and milestone tracking, honest `/businesses` pilot profiles, and role-routed `/contact` intake |
| **SRCA Board & U.S. Staff** | Manage inquiries on a 5-day SLA, review field reports/conflicts, govern photo consent, and publish updates without a developer | Password + TOTP MFA `/admin` portal with RBAC (`admin`, `editor`, `viewer`), Lite CRM, draft/publish CMS, Consent Registry, and Audit Log |
| **SRCA Field Staff (Solomon Islands)** | Log visits, counts, photos, and Pijin/English voice notes reliably on budget Android phones over intermittent or absent 3G | Isolated `/field` PWA (`scope: "/field"`), IndexedDB offline queue, idempotent `clientUuid` sync, automatic `<= 150 KB` WebP compression, and side-by-side conflict resolution |

---

## 2. Research-Backed Design & Product Decisions (ADRs)

### ADR-1: Home-Only Hero Banner & Compact Editorial Interior Headers
- **Decision:** Keep a full visual hero (coastal lagoon photography with directional contrast scrim and coastal wave cutout) **exclusively on the Home page** ([HomePage.tsx](../client/src/pages/public/HomePage.tsx)). Replace interior hero banners across all 10 subpages with a lightweight editorial header on the `#F8F4E8` canvas ([InteriorHero.tsx](../client/src/components/public/InteriorHero.tsx)), and open `/donate` straight into the donation slider card with the 501(c)(3) note tucked quietly at the bottom.
- **Evidence & Justification:**
  - **Nielsen Norman Group (NN/g)** nonprofit website usability studies found that visitors arrive with a concrete task and scan rapidly; only **43%** of nonprofit homepages pass the 5-second *"What do you do?"* clarity test, making the homepage hero essential for mission orientation, whereas repeating oversized hero banners on interior task pages pushes actual content below the fold and slows task completion.
  - Removing duplicate hero imagery on interior pages reduced interior header JS to `1.00 KB` (`0.54 KB` gzip), eliminated duplicate photo reuse across `/work/*`, and placed primary tools (`/donate` calculator, `/impact-map` KPIs, `/accountability` filings) immediately above the fold on both `1280×720` laptops and `375×812` phones.

### ADR-2: Concise, Scannable Copy Over Dense Explanatory Paragraphs
- **Decision:** Systematically tightened copy across every public page, keeping section intros to one direct sentence, card descriptions concise, and removing filler paragraphs and marketing clichés.
- **Evidence & Justification:**
  - **Morkes & Nielsen (NN/g — *"How Users Read on the Web"* & *"Concise, Scannable, and Objective"*)** demonstrated that **79%** of web users scan new pages while only **16%** read word-by-word. Making copy **concise (+58%)**, **scannable (+47%)**, and **objective (+27%)** improved measured usability by **+124%** combined.

### ADR-3: Tangible-Impact Donation Slider with Per-Step Photography & Pledge Flow (`/donate`)
- **Decision:** Built a centered, thicker (`18px` track, `36px` desktop / `44px` coarse-touch thumb) slider across 4 focus tracks (`Where Needed Most`, `Education`, `Clean Water & Homes`, `Local Jobs & Businesses`) in a compact `2×2` mobile grid. Every single dollar stop (`$5` to `$5,000`) swaps both the concrete outcome AND a matching 640×480 WebP photograph (preloaded per active track for instant transitions), backed by a transparent 501(c)(3) pledge/instructions flow rather than storing payment card details in our app.
- **Evidence & Justification:**
  - **Cryder, Loewenstein, & Scheines (2013, *Organizational Behavior and Human Decision Processes* — *"The Donor Is in the Details"*)** proved the *Identified Intervention Effect*: tying donations to concrete, vivid interventions measurably increases perceived donor efficacy and giving.
  - **NextAfter** digital fundraising experiments confirm that explicit tangible value propositions lift donation conversion dramatically (exceeding +150% in controlled A/B tests), while unnecessary form clutter suppresses completion.
  - **M+R Benchmarks (2025/2026 cycles)** report desktop donation conversion (~**11%**) significantly outpacing mobile (~**8%**) even though mobile exceeds half of site traffic, primarily due to small-screen tap friction and typing overhead. Using a `2×2` focus grid, `44×44px` coarse-pointer touch targets, and instant one-tap preset stops directly targets mobile drop-off.
  - **Security & Compliance Rationale:** Processing pledges into SRCA's CRM for direct Orchard Charities (`EIN 87-1167341`) wire/check/DAF follow-up avoids PCI-DSS cardholder scope, eliminates third-party checkout scripts that violate strict CSP, and matches how SRCA currently receives U.S. charitable grants.

### ADR-4: 1-Field Callback for Large Donations & Non-Liquid Assets (Replacing a 7-Field Form)
- **Decision:** Replaced a multi-field major-gift intake form on `/donate` with a single `"Email or phone number"` input + explicit consent checkbox (`Have Our Team Contact Me`), backed by named direct contacts (`Corey & Janis Lindley`, `Devin Lindley`) and explicit IRS Form 8283 / Orchard Charities 501(c)(3) guidance for wires, fine art, gold/silver, stocks, DAFs, IRAs, and real estate.
- **Evidence & Justification:**
  - **Fidelity Charitable** reports that **60%–70%** of DAF contributions arrive as non-cash assets (appreciated securities, real estate, and complex assets) rather than cash checks.
  - **Bank of America's Study of Philanthropy** confirms that affluent/major donors make strategic, advisor-coordinated gifts and respond to **personal human outreach**, not lengthy anonymous web forms.
  - **Baymard Institute** checkout/form usability benchmarks show **17%** of users abandon flows solely because the form feels *"too long or complex,"* and reducing form fields eliminates up to **~35%** of friction-driven abandonment. **NextAfter** similarly documents steep conversion penalties for every unnecessary required field. A 1-field callback captures high-intent major donors immediately and lets Corey, Janis, or Devin coordinate directly with the donor's CPA or broker.

### ADR-5: Replacing the Homepage Stories Carousel with 990-PF Stewardship + Single Field Spotlight
- **Decision:** Removed the multi-slide homepage carousel and replaced it with an asymmetric two-card band ([SupportStewardshipSection.tsx](../client/src/components/public/SupportStewardshipSection.tsx)): one consented **Field Spotlight** (`SR&C Women's Enterprise Team`) beside the verified **Orchard Charities IRS Form 990-PF** disbursement bar (`96.2%` direct grants in FY2024; `97.7%` 3-year average), while moving all verified field reports to an interactive `<dialog>` grid on `/impact-map#field-reports`.
- **Evidence & Justification:**
  - **Erik Runyon (University of Notre Dame, *Carousel Interaction Stats*) & NN/g:** Only **~1%** of homepage visitors click a carousel, and **84%–89%** of clicks occur on Slide 1 alone—making slides 2+ invisible.
  - **Kogut & Ritov (2005, *J. Behavioral Decision Making*) & Västfjäll, Slovic, Mayorga, & Peters (2014, *PLOS ONE* — *"Compassion Fade"*):** The Identified Victim Effect peaks on a **single** identifiable subject and measurably declines as soon as a second subject is stacked in the same appeal.
  - **Small, Loewenstein, & Slovic (2007, *OBHDP*):** Mixing statistical calculation into the same narrative card dampens emotional giving—so we physically separate the human Field Spotlight card from the analytical 990-PF bar card.
  - **Gneezy, Keenan, & Gneezy (2014, *Science*, N = 40,000):** Directly neutralizing overhead aversion increased donation rates by **+80%** and total dollars raised by **+75%** compared to seed-money framing. **Karlan & Wood (2017, *J. Behavioral and Experimental Economics*, N = 21,000)** confirmed analytical effectiveness proof lifts giving among larger donors while human stories sustain warm-glow donors—serving both donor segments side by side.
  - **NN/g Nonprofit Transparency Gap:** Only **4%** of tested nonprofit homepages clearly explain how donations are allocated. Putting `96.2%` direct grants and 3 downloadable governance PDFs front and center directly closes this trust gap.

### ADR-6: Live Database-Backed Impact Parity & Consent-First Redaction
- **Decision:** Public headline metrics on `/` (`1,602` Total People Helped, `977` Students, `450+` Clean Water, `105` WASH Stations, `110` Staff, `65` Widows), `/work`, `/impact-map`, `/about`, and `/get-involved` are computed dynamically from `reviewStatus === "approved"` rows in `field_entries` (`GET /api/field/entries`, `GET /api/public/impact-summary`). Unauthenticated requests never receive `pending` or `rejected` drafts. When staff withdraw photo/story consent, media endpoints return HTTP `403` (`Cache-Control: no-store`) and stories/names redact immediately while preserving accurate historical aggregate counts.
- **Evidence & Justification:** Directly satisfies the core client requirement (*"Results shown on the public site should come from data staff record, not from text typed into a page"*) while preventing unreviewed field drafts from leaking publicly and respecting beneficiary dignity without distorting audited program counts.

### ADR-7: Low-Bandwidth First, Isolated Field PWA & Performance Engineering
- **Decision:**
  - Scoped `client/public/manifest.webmanifest` strictly to `"scope": "/field"` and removed `"/"` from `client/public/sw.js` (`srca-field-shell-v3`) so Solomon Islands field phones never waste 3G mobile credit caching public donor marketing pages.
  - Applied route-level `React.lazy` code splitting across every public, admin, field, and demo route, cutting the core JS entry chunk to **`286.8 KB` (`89.6 KB` gzip)** and keeping `/field` initial loads well below the `< 1 MB` / `<= 5s` slow-3G budget.
  - Compressed client photos automatically to `<= 150 KB` WebP (`client/src/lib/imageCompress.ts`), queued offline entries in IndexedDB (`client/src/lib/fieldOfflineDb.ts`) with `clientUuid` idempotency keys preventing duplicates across retries, and provided a side-by-side Version A vs. Version B conflict resolver so no offline edit is silently overwritten.
  - Configured Express `compression()`, tiered `Cache-Control` headers (`1y immutable` for hashed `/assets/*`, `7d` for `/images/*`, `no-cache` for HTML & impact JSON), and disabled Cloudflare Bot Fight Mode JS injection on `solomonriseandcare.com` so our strict `script-src 'self'` CSP executes with zero browser console errors.
- **Evidence & Justification:**
  - **World Bank / ITU (2024):** **71.0%** (`581k`) of Solomon Islanders remain offline and only **17%** of households have grid electricity.
  - **Google & Deloitte (*"Milliseconds Make Millions"*, 2020, 30M mobile sessions):** Each `0.1s` improvement in mobile load speed lifted conversion by **+8.4%–10.1%** and lowered bounce rates.

### ADR-8: WCAG 2.2 AA Accessibility & Critical Supporter Feedback Triage
- **Decision:** Audited every page against WCAG 2.2 AA and critically triaged three rounds of external supporter usability reviews—implementing every genuine accessibility/UX fix while deliberately rejecting suggestions that would violate data honesty or reintroduce clutter:
  - **Implemented:** High-contrast `#F5C423` `:focus-visible` outlines on dark surfaces (`footer`, Home hero, Admin/Field headers), SVG map pin keyboard focus halos, `>= 4.5:1` contrast across all public, Field PWA, and Admin views, skip-to-main links on all 3 layouts + live screen-reader route announcer + `lang="pis"` Pijin tagging, `>= 44×44px` touch targets across nav/forms/slider/map controls, explicit `<label htmlFor>` + `autocomplete` + `aria-invalid`/`aria-describedby`/`role="alert"` validation on all forms, `Escape`-dismissible `<dialog>` modals and mobile drawer with focus restoration, responsive mobile stacked cards + semantic `<caption>`/`<th scope="col">` on `/accountability`, clickable `tel:` phone links, SVG map label de-collision, Open Graph / Twitter Card / Apple Touch Icon metadata, dedicated `/accessibility` (DOJ ADA Title III / WCAG 2.2 AA statement), `/terms` (IRS § 170(f)(8) & no-tax-advice disclaimers), expanded `/privacy` (COPPA, Utah UCPA, CCPA/CPRA, `Sec-GPC: 1`, TCPA, CAN-SPAM), and a real `404` page returning HTTP `404`.
  - **Deliberately Rejected (with rationale):** Rejected fabricating per-business headcounts or fake revenue `%` progress bars on `/businesses` (the 3 pilots are verified early-stage/pre-launch pilots; inventing numbers violates reporting integrity), rejected bloating `/donate` with 5 dense tax/bequest sections (contradicting simple 1-field personal callback), and rejected inline Stripe card handling (avoiding unnecessary PCI scope).
- **Evidence & Justification:**
  - **WebAIM Million (2024–2025):** Low-contrast text impacts **79.1%–81%** of homepages, and missing form labels persist on **~48%–50%** of sites—making strict contrast verification (`>= 4.5:1` text, `>= 3:1` UI/focus outlines), explicit `<label>` bindings, and WCAG 2.2 SC 2.5.8 target sizing our highest-leverage accessibility priorities.

### ADR-9: Dual PostgreSQL + SQLite Persistence & Default-OFF Human-in-the-Loop AI
- **Decision:** Every server store (`server/src/db/*Store.ts`) executes parameterized SQL against **PostgreSQL 16 (AWS RDS)** in production and automatically falls back to built-in **`node:sqlite`** in isolated local development and CI tests (`40/40` passing without external DB dependencies). Production AI email automation defaults to **`masterEnabled: false`**, routes untrusted inbound email through pre-LLM prompt-injection scanning (`promptGuard.ts`) and per-request cryptographic nonce delimiters, validates outbound text for secret/URL leaks, and requires human review before sending.
- **Evidence & Justification:** Guarantees zero SQL injection (100% bound parameters), rapid deterministic CI testing, zero silent AI misbehavior when API keys are unset or external APIs fail, and strict compliance with the human-in-the-loop and zero-beneficiary-PII guardrails.
