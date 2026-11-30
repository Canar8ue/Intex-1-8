# Build vs. Buy Analysis (Working Draft)

| Capability | Custom Build (Selected / Evaluated) | Configure Existing Tool | Buy SaaS | Recommendation & Reasoning |
|---|---|---|---|---|
| **Lite CRM & Inquiry Triage** | Integrated PostgreSQL CRM + DeepSeek triage | Airtable / Notion templates | HubSpot / Salesforce Nonprofit | **Custom Build** inside unified app: avoids per-seat SaaS fees, integrates directly with 5-day SLA flags, AI draft replies, and role-gated CSV exports. |
| **Site Management (CMS)** | Draft/publish CMS backed by PostgreSQL `cms_page_versions` | Headless CMS (Sanity / Strapi) | Squarespace / Wix | **Custom Build** for core results/business pages so headline metrics compute directly from approved field entries without manual copy-paste. |
| **Transactional Email** | Custom SMTP server (Avoid) | **Amazon SES + Cloudflare DNS** | Postmark / SendGrid | **Amazon SES** (~$0.10 per 1,000 emails): stays inside SRCA's AWS project with full SPF/DKIM/DMARC ownership on `solomonriseandcare.com`. |
