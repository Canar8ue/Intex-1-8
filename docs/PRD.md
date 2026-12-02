# Product Requirements Document (PRD) — Solomon Rise & Care Association (SRCA)

## 1. Mission & Background
Founded in 2025, **Solomon Rise & Care Association (SRCA)** is a charitable association in the Solomon Islands employing ~115 staff across three pillars:
1. **Education** — Computers, digital literacy, and hard technical skills training.
2. **Basic Human Needs** — Clean water, shelter, and direct community support.
3. **Job Creation** — Launching small local businesses so community members build steady work habits before leading enterprises of their own.

## 2. Target User Groups
- **Individual Donors (US/Global):** Learn mission, verify real field outcomes, submit support ideas, contact a named person.
- **Institutional Funders:** Audit governance, financial allocation, annual reports, and verified field metrics before submitting proposals.
- **Partners (Universities, NGOs, Businesses):** Propose partnerships or apply to open university student challenges.
- **SRCA Board & Staff (US):** Manage inquiries in Lite CRM, review/approve field entries, publish site content, track university milestones.
- **SRCA Field Staff (Solomon Islands):** Capture visits, people served, business metrics, consented photos, and voice notes offline on budget Android devices.

## 3. Core Deliverables
1. **Brand & Logo System** (`brand/`): Full + compact marks in color, black, and white (`SVG`, `PNG`, `PDF`).
2. **Public / Donor Website** (`https://solomonriseandcare.com`): Home, About, Our Work (3 pillars), Impact Map, Our Businesses, Accountability, Get Involved, University Project Board, Contact, Privacy Policy. **Exempt from the `< 1 MB` cap** — designed for rich visual storytelling, authentic photography, and donor conversion using the 2025/2026W winners (`lunas-project.site`) as the baseline benchmark (while maintaining WCAG 2.2 AA contrast).
3. **Admin Portal** (`/admin`): Strict **`< 1 MB` per-page payload budget**, MFA + RBAC (`admin`, `editor`, `viewer`), Lite CRM (5-business-day SLA alerts, CSV export for admins), CMS draft/publish with version history, Consent Registry with instant withdrawal, Field Review & Offline Conflict Queue, University Rubric & Milestones, Audit Log.
4. **Offline-First Field PWA** (`/field`): Strict **`< 1 MB` initial load**, readable in `<= 5s` on slow 3G, IndexedDB offline queue, automatic client-side photo compression (`<= 150 KB` WebP), resumable upload, Z.ai `glm-asr` voice dictation.

## 4. AI Guardrails (Human-in-the-Loop)
- **DeepSeek (`deepseek-flash` / DeepSeek-V4.1-Flash):** Inquiry triage (with logged staff overrides & >=30-inquiry benchmark), draft replies (never auto-sent), and donor updates linked to source `field_entry` IDs.
- **Z.ai (`glm-asr`):** Voice-to-field-entry transcription queued offline when disconnected.
- Zero beneficiary PII or unconsented photos are ever sent to an external AI API.
