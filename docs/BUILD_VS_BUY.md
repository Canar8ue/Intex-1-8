# Build vs. Buy Analysis

Per the SRCA brief, we evaluated **Custom Build**, **Configure Existing Tool**, and **Buy SaaS** across three operational pillars—optimizing for low ongoing monthly cost (`<$70/mo` total), single-account SRCA ownership, maintainability for a small non-technical team, and tight integration with verified field data.

---

| Capability | Option A: Custom Build | Option B: Configure Existing Tool | Option C: Buy Commercial SaaS | Final Recommendation & Justification |
|---|---|---|---|---|
| **Lite CRM & Inquiry Triage** | Integrated PostgreSQL CRM + 5-day SLA flags + DeepSeek triage + override logs inside `/admin` | Airtable / Notion form + Zapier glue (`$20–$45/seat/mo`) | HubSpot / Salesforce Nonprofit (`$50–$150+/mo` once marketing/automation tiers apply; high admin learning curve) | **Recommended: Custom Build.** Zero per-seat licensing fees, native integration with SRCA's consent/audit logs and role mailboxes, deterministic 5-business-day SLA alerting, and full SQL ownership inside SRCA's single RDS database. |
| **Site Management (CMS)** | Draft/publish/rollback CMS (`cms_pages` + `cms_page_versions`) coupled directly to `field_entries` | Headless CMS (Sanity / Strapi — extra hosting/API tier + content sync scripts) | Squarespace / Wix (`$25–$40/mo`, cannot dynamically compute metrics from offline-synced field records) | **Recommended: Custom Build.** Directly satisfies the core requirement that public numbers calculate automatically from approved field entries—eliminating manual copy-paste errors while still letting staff edit headlines and summaries with version history and rollback. |
| **Transactional Email & Role Inboxes** | Self-managed Postfix/SMTP on EC2 (**Rejected:** IP reputation, deliverability, and maintenance risk) | **Amazon SES (`us-east-2`) + Cloudflare DNS** (`SPF`, `DKIM`, `DMARC`) + lightweight webmail console in `/admin/mail` | Google Workspace / Microsoft 365 (`$6–$12/user/mo` per mailbox) + SendGrid/Postmark (`$15–$20/mo`) | **Recommended: Configure Amazon SES + Cloudflare DNS.** Costs `<$1/mo` at SRCA's volume (`$0.10 / 1,000 emails`), keeps all credentials and domain reputation inside SRCA's own AWS project and Cloudflare zone, and pairs cleanly with role inboxes (`contact@`, `partnerships@`, `universities@`, `field@`) plus default-OFF AI draft assistance. |

---

## Maintainability & Handoff Summary
- **Single Stack to Own:** One TypeScript/Node.js codebase (`client/` + `server/`), one PostgreSQL database, one AWS project (`us-east-2`), and one Cloudflare domain (`solomonriseandcare.com`).
- **Zero Per-Seat Cost Traps:** Adding a new Honiara field worker or U.S. board viewer adds **`$0/mo`** in SaaS license fees.
- **Clean Exit Path:** Because CRM contacts export to standard RFC-4180 CSV (`GET /api/crm/export.csv`) and all data resides in standard PostgreSQL 16 tables, SRCA can migrate to any enterprise CRM later with zero vendor lock-in.
