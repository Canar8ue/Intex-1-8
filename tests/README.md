# Automated Verification & Security Test Suites

Run the complete verification pipeline from the repository root:

```bash
npm run typecheck
npm run test
npm run build
```

## Suite Coverage (42 Automated Tests)

### Server Integration, Security & Offline Sync (`server/src/*.test.ts` — 27 tests)
- **`server/src/fieldSync.test.ts` (8 tests):**
  - 10-entry offline acceptance test with WebP media and strict `clientUuid` deduplication (zero lost/duplicated records).
  - Guardian consent enforcement for minors, read-only viewer write blocking, and immediate media HTTP `403` revocation upon consent withdrawal.
  - Field worker PIN login, account registration, `approvedAt`/`approvedBy` review audit timestamps, and live `/api/public/impact-summary` recalculation strictly from approved entries.
- **`server/src/platform.test.ts` (8 tests):**
  - Staff password + RFC 6238 TOTP MFA cookie login, `SRCA_STAFF_MFA_CODE` enforcement, role-preview restrictions (admin-only), viewer read-only RBAC, admin-only CSV export with spreadsheet formula neutralization.
  - Field session isolation to `field@` messenger threads and logout cookie clearing.
  - Repeat CRM submitter tracking, CMS draft vs. published separation, source-cited AI donor updates (`field_entry` IDs), full University Project Board lifecycle (apply → 4-criterion rubric score → milestone report → editor `403` block → admin funding release), **30-inquiry AI triage accuracy benchmark** (`100%` type, `96.7%` pillar, `100%` spam, `96.7%` overall), and **`Sec-GPC: 1` opt-out + `Permissions-Policy` / `Referrer-Policy` headers**.
- **`server/src/mailAi.test.ts` (9 tests):**
  - Deterministic spam scoring, pre-LLM prompt-injection detection, cryptographic nonce wrapping (`promptGuard.ts`), post-LLM outbound secret/URL blocking, default-OFF AI master toggle, and inbound email escalation to Human Review.
- **`server/src/opsStats.test.ts` (2 tests):**
  - Period financial rollups, worker shift hours, live Field PWA sync reflection, and viewer RBAC enforcement.

### Client Routes, Accessibility & End-to-End Flow (`client/src/App.test.tsx` — 15 tests)
- Public Home KPI accuracy (`1,602` total, `977` students, `450+` clean water, `105` WASH stations), Orchard Charities `96.2%` 990-PF proof, and national statistics.
- Interactive `/donate` slider (4 focus tracks, per-step image swapping, pledge flow, 1-field major/non-liquid asset phone/email callback).
- `/work` 3-pillar hub, deduplicated `/work/education` imagery, `/impact-map` interactive report `<dialog>` modal, `/accountability` two-entity split & 3 downloadable PDFs, `/university-board` `Escape`-closable application modal, `/contact` conditional fields, `/accessibility` (WCAG 2.2 AA), `/terms` (IRC § 170(f)(8)), `/privacy` (COPPA, Utah UCPA/CCPA, GPC), and unknown-route `404` page.
- Unauthenticated `/admin` MFA gate (zero pre-filled credentials, password visibility toggle), authenticated Admin workspaces, and live Field entry approval incrementing Home `Total People Helped` (`1,602` → `1,626`).
