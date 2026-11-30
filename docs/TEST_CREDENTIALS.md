# Demo & Grader Test Credentials (Prototype / Non-Production)

These accounts are strictly for local prototype exploration and TA grading. Production credentials are managed via AWS Secrets Manager and MFA enrollment.

| Role | Email | Prototype Password | MFA Code (Prototype) | Permissions |
|---|---|---|---|---|
| **Admin** | `admin@solomonriseandcare.org` | `DemoAdmin!2026` | `123456` | Full CRM + CSV export, CMS publish, Field approval, Consent withdrawal, Audit log |
| **Editor** | `editor@solomonriseandcare.org` | `DemoEditor!2026` | `123456` | CRM updates, CMS publish, Field review, Consent registry (no CSV export) |
| **Viewer** | `viewer@solomonriseandcare.org` | `DemoViewer!2026` | `123456` | Read-only operational views |
