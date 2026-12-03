# Express Middleware (`server/src/middleware/`)

- `auth.ts` — Scrypt password hashing, RFC 6238 6-digit TOTP MFA verification (with `SRCA_STAFF_MFA_CODE` / `SRCA_STRICT_MFA` support), HMAC-SHA256 signed `HttpOnly` `SameSite=Lax` session cookies (`srca_session`, `srca_field_session`), and role-based access guards (`requireStaffRead`, `requireStaffOrFieldRead`, `requireStaffWrite`, `requireFieldOrStaffWrite`, `requireAdmin`).
