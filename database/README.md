# IS 402 — Database Artifacts (`database/`)

This folder holds all PostgreSQL and normalization deliverables for SRCA:

- `migrations/` — Idempotent PostgreSQL DDL scripts (`001_schema.sql`, etc.)
- `seeds/` — Realistic Solomon Islands seed data (`seed.sql`) feeding dynamic metrics
- `erd/` — Entity-Relationship Diagram exports (fields, types, cardinality, optionality)
- `normalization/` — Excel workbook documenting Unnormalized → 1NF → 2NF → 3NF + separate surrogate key tab
