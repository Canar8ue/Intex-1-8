# Express Domain Routers (`server/src/routes/`)

- `fieldRoutes.ts` — Public approved impact summary (`/api/public/impact-summary`), approved field entries feed, 3 MB offline batch sync (`/api/field/sync`), consent-gated media delivery (`/api/field/media/:id`), admin review/consent/conflict resolution, worker PIN auth, and Z.ai voice transcription.
- `platformRoutes.ts` — Staff password+MFA auth, role preview switching, cookie preference endpoint, Lite CRM + admin-only CSV export, 30-inquiry triage benchmark, source-cited AI donor updates, CMS draft/publish/rollback, University Project Board + rubric/milestones, and audit logs.
- `mailRoutes.ts` — Rate-limited public `/api/contact` & major-gift callback intake, constant-time secret-verified `/api/mail/inbound` webhook, role inboxes, worker direct chat threads, spam filters, and knowledge base CRUD.
- `aiRoutes.ts` — Admin-gated DeepSeek email assistant settings (default OFF), rules, draft reply generation, and AI audit log.
- `opsRoutes.ts` — Admin operations dashboard rollups, office ledger entries, and field worker time logs.
