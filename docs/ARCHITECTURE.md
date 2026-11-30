# System Architecture — SRCA Platform

## Application Topology
- **Client & Field PWA (`client/`):** React 19, Vite, TypeScript, Tailwind CSS v4. Code-split routes keep Public and Field first loads strictly `< 1 MB` (`~85 KB` gzipped JS+CSS target).
- **API Server (`server/`):** Node.js + Express + TypeScript (`helmet`, `cors`, `cookie-parser`, `express-rate-limit`, `zod`, `pg`).
- **Database (`database/`):** PostgreSQL on AWS RDS (`us-east-2` private subnets), credentials stored in AWS Secrets Manager.
- **Media Storage:** Amazon S3 private bucket for consented field photos compressed client-side to WebP (`<= 150 KB`).
- **Email Delivery:** Amazon SES with Cloudflare SPF, DKIM, and DMARC records on `solomonriseandcare.com`.
- **AI Services (Server-Side Proxies):**
  - DeepSeek (`deepseek-chat`) for inquiry triage, draft replies, and donor updates linked to source entry IDs.
  - Z.ai (`glm-asr`) for mobile field voice transcription (queued locally offline when disconnected).
