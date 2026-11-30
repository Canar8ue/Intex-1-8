# Automated Verification & Security Proof (`tests/`)

Inspired by the `caydnbaldwin/INTEX-II` verification structure, tests are organized by compliance and functional domain:

- `security/` — Automated proof checks for TLS/HTTPS, MFA, RBAC (`admin`, `editor`, `viewer`), CSP/Helmet headers, no committed secrets, and instant consent withdrawal.
- `integration/` — API, parameterized SQL, and AI fallback verification (including >= 30 inquiry triage accuracy benchmark).
- `acceptance/` — End-to-end checks for the 10-entry airplane-mode Field PWA sync test and `< 1 MB` slow-3G payload budgets on `/field` and `/admin`.
