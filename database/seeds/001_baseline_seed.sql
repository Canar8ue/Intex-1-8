-- =============================================================================
-- SRCA Baseline Seed Script (PostgreSQL 16+) — IS 402 Deliverable
-- Idempotent seed data matching verified November 2026 SRCA program metrics.
-- Note: Staff password hashes and MFA secrets are seeded securely at server boot
-- from AWS Secrets Manager / Elastic Beanstalk environment properties (never in SQL).
-- =============================================================================

-- 1. Verified November 2026 SRCA Field Entries (approved baseline = 1,602 people served)
INSERT INTO field_entries (
  id, client_uuid, template_type, project_or_business, province, site_name,
  pillar, entry_type, entry_date, gps, people_served, water_systems_built,
  employees_count, photo_label, photo_compressed_kb, photo_url, photo_alt,
  consent_person_name, is_minor, guardian_name, consent_withdrawn, note,
  recorded_by, review_status, approved_at, approved_by
) VALUES
(
  'FE-2026-031', 'seed-fe-2026-031', 'p13_education',
  'School Fees & P-13 Education Support', 'Guadalcanal', 'Honiara',
  'education', 'people served', 'Nov 2026', '-9.4456, 159.9729',
  977, 0, 0, 'pillar-education.webp', 117, '/images/pillar-education.webp?v=8',
  'Solomon Islands uniformed school students with local teachers and SRCA founders',
  'SR&C Education Program (Nov 2026)', TRUE,
  'Honiara P-13 School Principal & Parent Committee (Signed Release)', FALSE,
  '977 students (Nursery–Form 7) supported through Church P-13 Subsidy Scholarships: fees, uniforms, books, and BYU Pathway mentoring.',
  'SR&C Honiara Team', 'approved', '2026-11-30T14:00:00Z', 'Tanner Abbott'
),
(
  'FE-2026-034', 'seed-fe-2026-034', 'wash_build',
  'Home WASH Stations (Water, Toilet, Shower & Sink)', 'Guadalcanal', 'Honiara',
  'basic-human-needs', 'people served', 'Nov 2026', '-9.4412, 159.9618',
  450, 105, 0, 'real-wash-station.webp', 112, '/images/real-wash-station.webp?v=8',
  'Solomon Islander women beside a newly installed rainwater tank and concrete wash sink',
  'SR&C WASH Construction Crew', FALSE, NULL, FALSE,
  '105 home WASH stations (water tank, toilet, shower, sink) serving 450+ people.',
  'SR&C WASH Team', 'approved', '2026-11-30T14:00:00Z', 'Tanner Abbott'
),
(
  'FE-2026-037', 'seed-fe-2026-037', 'home_repair',
  'Safe Homes & Widow Food Support', 'Guadalcanal', 'Honiara',
  'basic-human-needs', 'visit', 'Nov 2026', '-9.4390, 159.9585',
  65, 0, 0, 'real-home-repair-after.webp', 88, '/images/real-home-repair-after.webp',
  'Completed elevated cyclone-resilient home rebuilt by SR&C Guadalcanal crew',
  'SR&C Home Repair & Widow Care Team', FALSE, NULL, FALSE,
  'Cyclone-safe home repairs and food support for 65 widows and single mothers.',
  'SR&C Care Team', 'approved', '2026-11-30T14:00:00Z', 'Tanner Abbott'
),
(
  'FE-2026-039', 'seed-fe-2026-039', 'business_log',
  'Honiara Operations Staff & Farming Pilot', 'Guadalcanal', 'Honiara',
  'job-creation', 'business metrics', 'Nov 2026', '-9.4333, 159.9500',
  110, 0, 110, 'real-construction-crew.webp', 131, '/images/real-construction-crew.webp?v=8',
  'SR&C Honiara construction crew beside completed WASH facility',
  'SR&C Honiara Operations Crew', FALSE, NULL, FALSE,
  '110 local employees building work experience across WASH crews and Guadalcanal farming pilots.',
  'SR&C Honiara Team', 'approved', '2026-11-30T14:00:00Z', 'Tanner Abbott'
),
(
  'FE-2026-041', 'seed-fe-2026-041', 'business_log',
  'Honiara Café & Shave Ice Pilot', 'Guadalcanal', 'Honiara',
  'job-creation', 'story', 'Nov 2026', '-9.4321, 159.9522',
  0, 0, 0, 'real-womens-cafe-team.webp', 58, '/images/real-womens-cafe-team.webp',
  'SR&C women enterprise team reviewing site options for Honiara Café pilot',
  'SR&C Women''s Enterprise Team', FALSE, NULL, FALSE,
  'Women-led 6-month Honiara café & shave ice pilot evaluating Pematina Plaza and port sites.',
  'SR&C Enterprise Team', 'approved', '2026-11-30T14:00:00Z', 'Tanner Abbott'
),
(
  'FE-2026-042', 'seed-fe-2026-042', 'general',
  'Makira HER Reusable-Pad Pilot Scoping', 'Makira', 'Kirakira',
  'job-creation', 'visit', 'Nov 2026', '-10.4544, 161.9205',
  0, 0, 0, 'real-small-business-classes.webp', 86, '/images/real-small-business-classes.webp',
  'Solomon Islands women small business class in session',
  'SR&C & World Vision Scoping', FALSE, NULL, FALSE,
  'Proposed World Vision pilot in Makira: local women produce reusable sanitary pads paired with girls health education.',
  'SI Trip Report (Nov 2026)', 'approved', '2026-11-30T14:00:00Z', 'Tanner Abbott'
),
(
  'FE-2026-043', 'seed-fe-2026-043', 'wash_build',
  'Outer-Island WASH & Home Repair Follow-Up', 'Malaita', 'Auki',
  'basic-human-needs', 'visit', '2026-11-28', '-8.7712, 160.7089',
  24, 3, 0, 'island-auki-malaita.webp', 104, '/images/island-auki-malaita.webp',
  'Auki harbor and coastal community outreach shoreline in Malaita Province',
  'SR&C Field Crew (Demo Pending Entry)', FALSE, NULL, FALSE,
  'Offline-queued demo field visit ready for Admin Field Review approval workflow.',
  'Malaita Field Crew', 'pending', NULL, NULL
)
ON CONFLICT (id) DO NOTHING;

-- 2. Public CMS Pages (Draft / Published separation with version history)
INSERT INTO cms_pages (
  id, slug, title, published_headline, published_summary,
  draft_headline, draft_summary, status, version, updated_by, updated_at
) VALUES
(
  'CMS-HOME', '/', 'Home Page',
  'Help Communities Rise Across the Islands',
  'School fees, clean water, safe homes, and local jobs across the Solomon Islands.',
  'Help Communities Rise Across the Islands',
  'School fees, clean water, safe homes, and local jobs across the Solomon Islands.',
  'Published', 1, 'Tanner Abbott', '2026-11-30'
),
(
  'CMS-ACCOUNTABILITY', '/accountability', 'Accountability & Filings',
  'Stewardship & Public Filings',
  'Public Orchard Charities IRS 990-PF filings (EIN 87-1167341) and SRCA field records.',
  'Stewardship & Public Filings',
  'Public Orchard Charities IRS 990-PF filings (EIN 87-1167341) and SRCA field records.',
  'Published', 1, 'Tanner Abbott', '2026-11-30'
)
ON CONFLICT (id) DO NOTHING;

-- 3. Default SRCA Role Mailboxes (Amazon SES / Lite Mail)
INSERT INTO mail_accounts (address, display_name, role_tag) VALUES
  ('contact@solomonriseandcare.com', 'SRCA General Contact', 'general'),
  ('partnerships@solomonriseandcare.com', 'SRCA Donor & Major Gifts', 'partnerships'),
  ('universities@solomonriseandcare.com', 'SRCA University Desk', 'universities'),
  ('field@solomonriseandcare.com', 'SRCA Honiara Field Ops', 'field')
ON CONFLICT (address) DO NOTHING;
