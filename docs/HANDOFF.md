# SRCA Operations & Handoff Guide (Outline)

## Routine Staff Tasks (Zero Developer Help Required)
1. **Publish a Public Site Update:** Sign in at `/admin` (Editor or Admin) → open **Site CMS** → edit draft copy → click **Publish** (previous version is preserved in version history).
2. **Approve Field Entries & Resolve Conflicts:** Open **Field Review** → verify photos and consent checkboxes → click **Approve** (public metrics and Impact Map update automatically). For offline conflicts, compare Version A vs Version B side-by-side and select the authoritative record.
3. **Export CRM Contacts:** Sign in as **Admin** → open **Lite CRM** → apply filters → click **Export CSV**.
4. **Withdraw Photo/Story Consent:** Open **Consent Registry** → click **Withdraw Consent** → item is immediately removed from public pages and logged in **Audit Log**.

## Operational Health Check
- Verify API health: `GET /api/health` returns `{"status":"ok"}`.
- Check AWS Elastic Beanstalk environment health in `us-east-2` and RDS automated daily backup status.
