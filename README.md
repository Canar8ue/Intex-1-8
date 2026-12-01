# INTEX-1-8 — Solomon Rise & Care Association (SRCA)

Fall 2026 BYU Information Systems INTEX — **Section 1, Group 8 (`1-08`)**  
**Team:** Tanner Abbott (Product Owner & Dev) · Austin Pence (Scrum Master & Dev) · Jarin Canar (Dev)

This repository is structured for rapid TA, grader, and client handoff review across IS 401, IS 402, IS 403, and IS 404.

## Quick Links
- **Production Domain:** https://solomonriseandcare.com
- **IS 401 FigJam Board:** https://www.figma.com/board/PGtEXUnmC2V79Ho3exwCwi/2026F-INTEX-Figma-template--Copy-
- **Product Requirements:** [docs/PRD.md](docs/PRD.md)
- **Requirements Checklist:** [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)
- **Security Proof Matrix:** [docs/SECURITY_POC.md](docs/SECURITY_POC.md)
- **Prototype Demo Credentials:** [docs/TEST_CREDENTIALS.md](docs/TEST_CREDENTIALS.md)
- **Brand Guide & SVGs:** [brand/BRAND_GUIDE.md](brand/BRAND_GUIDE.md)
- **Design Decisions & Research Justifications:** [docs/DESIGN_DECISIONS.md](docs/DESIGN_DECISIONS.md)
- **Data Sources & Methodology:** [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md)

## Repository Architecture

```text
INTEX-1-8/
├── .github/                  # CI workflow & PR verification template
├── brand/                    # SRCA logo & compact marks (color, black, white SVGs) + Brand Guide
├── client/                   # React + Vite + TypeScript + Tailwind v4 app (Public, Admin, Field PWA, /prototypes)
├── server/                   # Node.js + Express + TypeScript API server (Helmet, CORS, rate limiting, pg)
├── database/                 # IS 402 normalization workbook, ERD, SQL migrations & seed scripts
├── infra/                    # IS 404 AWS CloudFormation VPC (10.42.0.0/16), EB config & scripts
├── tests/                    # Security, integration & offline-PWA acceptance test suites
└── docs/                     # PRD, Architecture, Security POC, Build vs Buy, Costs, AI Disclosure, Handoff
```

## Local Setup & Run Guide

### Prerequisites
- Node.js 20+ (tested on Node 24)
- PostgreSQL 16+ (for full backend persistence)

### Run the Interactive Prototype (Public Site, Admin Portal, Field PWA & 3 UI Options)
```bash
npm run install:all
npm run dev:client
```
Open `http://localhost:5173`:
- `/` — Public site (Home, Work Pillars, Impact Map, Businesses, Accountability, University Board, Contact)
- `/admin` — Staff Admin Portal (MFA login, Lite CRM, Field Review + Conflict Resolver, Consent Registry, CMS, Audit Log)
- `/field` — Offline-First Field PWA (mobile-first capture, simulated Airplane Mode queue, voice memo & photo compression)
- `/prototypes` — Interactive showcase of all 3 AI-generated UI design options across 3 core screens

### Verify Builds & Tests
```bash
npm run typecheck
npm run build
npm run test
```

## Class Grading Map

| Track | Key Deliverables | Repository Locations |
|---|---|---|
| **IS 401 — Project Management & Design** | FigJam sections, Problem/Solution matrix, Trello backlog & burndown, 3 UI options | [docs/PRD.md](docs/PRD.md), [client/src/pages/prototypes/](client/src/pages/prototypes/), [brand/](brand/) |
| **IS 402 — Database** | 3NF Normalization workbook, Surrogate keys tab, ERD, PostgreSQL DDL + seed data | [database/](database/) |
| **IS 403 — Business Programming** | Public + Admin + Field PWA, MFA/RBAC, HttpOnly cookies, DeepSeek + Z.ai + SES integrations | [client/](client/), [server/](server/), [docs/SECURITY_POC.md](docs/SECURITY_POC.md) |
| **IS 404 — IT Infrastructure** | Non-overlapping VPC (`10.42.0.0/16`), CloudFormation IaC, Multi-AZ EB, RDS + Secrets Manager, Cloudflare HTTPS | [infra/](infra/), [.github/](.github/) |
