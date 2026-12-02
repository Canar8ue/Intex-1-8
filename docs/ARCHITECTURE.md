# System Architecture — SRCA Platform

## Application Topology
- **Client & Field PWA (`client/`):** React 19, Vite, TypeScript, Tailwind CSS v4. Code-split routes keep **Field PWA (`/field`)** and **Admin Portal (`/admin`)** first loads strictly `< 1 MB`, while keeping the **Public / Donor Website (`/`)** free of the `1 MB` cap so it can match the 2025/2026W winners (`lunas-project.site`) visual benchmark with rich imagery and editorial polish.
- **API Server (`server/`):** Node.js + Express + TypeScript (`helmet`, `cors`, `cookie-parser`, `express-rate-limit`, `zod`, `pg`).
- **Database (`database/`):** PostgreSQL on AWS RDS (`us-east-2` private subnets), credentials stored in AWS Secrets Manager. Migrations `001`–`004` cover Mail/AI, Field Ops, Operations Ledger, and Platform Core (`staff_users`, `crm_inquiries`, `ai_donor_updates`, `cms_pages`, `university_problems`/`applications`/`milestones`, `admin_audit_logs`).
- **Staff & Field Auth (`server/src/middleware/auth.ts`):** Signed HMAC-SHA256 `HttpOnly` session cookies (`srca_session` with password scrypt + RFC 6238 TOTP MFA; `srca_field_session` for 4-digit PIN field accounts) and strict RBAC enforcement (`admin`, `editor`, `viewer`, `field`).
- **Media Storage:** Amazon S3 / PostgreSQL private storage for consented field photos compressed client-side to WebP (`<= 150 KB`).
- **Email Delivery:** Amazon SES with Cloudflare SPF, DKIM, and DMARC records on `solomonriseandcare.com`.
- **AI Services (Server-Side Proxies):**
  - DeepSeek (`deepseek-flash` / DeepSeek-V4.1-Flash) for inquiry triage, draft replies, and donor updates linked to source entry IDs.
  - Z.ai (`glm-asr`) for mobile field voice transcription (queued locally offline when disconnected).
