# Requirements & Delivery Checklist

## Public Site (`solomonriseandcare.com`)
- [x] Prototype UI covering Home, About, Our Work (3 pillars), Impact Map, Our Businesses, Accountability, Get Involved, University Board, Contact (14 fields), Privacy Policy
- [ ] Connected to live PostgreSQL RDS API for dynamic metrics and inquiry persistence

## Admin Site (`/admin`)
- [x] Interactive MFA + RBAC (`admin`, `editor`, `viewer`) prototype
- [x] Lite CRM (status workflow, 5-day SLA flag, AI triage override logging, human-approved draft replies, admin-only CSV export)
- [x] Field Entry Review + Side-by-Side Offline Conflict Resolver
- [x] Consent Registry (guardian consent for minors + instant withdrawal)
- [x] CMS Draft/Publish + Version History, University Rubric Scoring, Audit Log
- [ ] Wired to PostgreSQL + Amazon SES auto-replies & notifications

## Field App PWA (`/field`)
- [x] Mobile-first 11-field capture prototype with simulated Airplane Mode queue, image compression readout, and voice memo dictation
- [ ] IndexedDB + Service Worker background sync + S3 presigned upload + Z.ai `glm-asr` server proxy

## Class Deliverables
- [ ] **IS 401:** FigJam sections (Mon–Thu) + Problem/Solution Matrix (Cols 1–5) + Trello board & Burndown
- [ ] **IS 402:** 3NF Normalization `.xlsx` + Surrogate Keys tab + ERD + PostgreSQL `schema.sql` & `seed.sql`
- [ ] **IS 403:** Production full-stack app + security/cookies/external APIs + zipped archive
- [ ] **IS 404:** Custom VPC (`10.42.0.0/16`) CloudFormation + Multi-AZ Beanstalk + RDS + Secrets Manager + Cloudflare HTTPS + Merged PR + PDF
