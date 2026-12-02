# Staff Authentication & Access Policy

Production Admin Portal (`/admin`) access requires an authorized staff email, password, and 6-digit MFA code.

- Production credentials (`SRCA_ADMIN_PASSWORD`, `SRCA_EDITOR_PASSWORD`, `SRCA_VIEWER_PASSWORD`, `SRCA_STAFF_MFA_CODE`, and `SESSION_SECRET`) are configured via AWS Elastic Beanstalk environment properties / AWS Secrets Manager and are never pre-filled or displayed in the `/admin` sign-in form.
- Local development and automated integration tests seed three RBAC test accounts (`admin@solomonriseandcare.com`, `editor@solomonriseandcare.com`, `viewer@solomonriseandcare.com`) whose passwords default only when environment overrides are unset.
- Only authenticated `admin` accounts can export CRM CSV files, delete CRM inquiries, approve/fund university milestones, or preview `editor`/`viewer` RBAC permissions.
