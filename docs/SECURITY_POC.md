# Security Proof & Threat Model Matrix

| Control / Rubric Item | Implementation Plan | Verification Target |
|---|---|---|
| Transport Security (HTTPS) | Cloudflare Full (Strict) TLS + ALB HTTPS listener with HTTP-to-HTTPS redirect | `https://solomonriseandcare.com` |
| Authentication & MFA | Staff login with password hashing + TOTP MFA challenge | `/admin/login` |
| RBAC Authorization | Server-enforced `admin`, `editor`, `viewer` roles (e.g., CSV export restricted to `admin`) | `tests/security/` |
| Session Cookie Hygiene | `HttpOnly`, `Secure`, `SameSite=Lax` session cookies + explicit cookie preferences banner | `server/src/middleware/` |
| HTTP Security Headers | `helmet()` CSP, `X-Content-Type-Options`, HSTS in production | `server/src/index.ts` |
| Input Validation & SQLi Prevention | `zod` request validation + parameterized `pg` queries everywhere | `server/src/controllers/` |
| Rate Limiting & Spam Defense | `express-rate-limit` on public inquiry submissions + AI spam classification | `server/src/index.ts` |
| Secret Hygiene | `.env` gitignored; production secrets in AWS Secrets Manager & EB env properties | `.gitignore`, `.env.example` |
| Privacy & Consent | Guardian consent required for minors; instant removal upon withdrawal; zero PII sent to AI APIs | `client/src/pages/admin/ConsentRegistryPage.tsx` |
| Audit Logging | Immutable log of CRM exports, role changes, publishes, field approvals, and consent withdrawals | `client/src/pages/admin/AuditLogPage.tsx` |
