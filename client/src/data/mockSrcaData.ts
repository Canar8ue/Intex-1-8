import { SRCA_PROGRAM_BASELINE } from "./solomonStatsData";

export type PillarId = "education" | "basic-human-needs" | "job-creation";
export type StaffRole = "admin" | "editor" | "viewer";
export type ReviewStatus = "pending" | "approved" | "rejected";
export type InquiryStatus = "New" | "Contacted" | "In conversation" | "Partner/Donor" | "Closed";
export type FieldTemplateType =
  | "wash_build"
  | "home_repair"
  | "p13_education"
  | "business_log"
  | "general";

export interface FieldEntry {
  id: string;
  clientUuid?: string;
  templateType?: FieldTemplateType;
  projectOrBusiness: string;
  province: "Guadalcanal" | "Malaita" | "Western Province" | "Isabel" | "Makira";
  siteName: string;
  pillar: PillarId;
  entryType: "visit" | "people served" | "business metrics" | "story";
  date: string;
  gps: string;
  peopleServed: number;
  computersPlaced?: number;
  waterSystemsBuilt?: number;
  employeesCount?: number;
  hoursWorked?: number;
  monthlyRevenueUsd?: number;
  monthlyRevenueSbd?: number;
  templateData?: Record<string, unknown>;
  photoLabel?: string;
  photoCompressedKb?: number;
  photoUrl?: string;
  photoAlt?: string;
  beforePhotoUrl?: string;
  photoPendingWifi?: boolean;
  consentPersonName?: string;
  isMinor?: boolean;
  guardianName?: string;
  consentWithdrawn?: boolean;
  note: string;
  recordedBy: string;
  reviewStatus: ReviewStatus;
  reviewNote?: string;
  revision?: number;
  offlineRevision?: number;
}

export const SRCA_FIELD_PROJECTS: {
  name: string;
  pillar: PillarId;
  defaultProvince: FieldEntry["province"];
  defaultSite: string;
  template: FieldTemplateType;
}[] = [
  {
    name: "Home WASH Stations (Honiara & Guadalcanal)",
    pillar: "basic-human-needs",
    defaultProvince: "Guadalcanal",
    defaultSite: "Honiara",
    template: "wash_build"
  },
  {
    name: "Cyclone-Safe Home Repairs & Widow Support",
    pillar: "basic-human-needs",
    defaultProvince: "Guadalcanal",
    defaultSite: "Honiara",
    template: "home_repair"
  },
  {
    name: "Church P-13 School Fees & Supplies",
    pillar: "education",
    defaultProvince: "Guadalcanal",
    defaultSite: "Honiara",
    template: "p13_education"
  },
  {
    name: "Pilot 1: Café & Shave Ice Shop",
    pillar: "job-creation",
    defaultProvince: "Guadalcanal",
    defaultSite: "Honiara",
    template: "business_log"
  },
  {
    name: "Pilot 2: Guadalcanal Farming & Gardens",
    pillar: "job-creation",
    defaultProvince: "Guadalcanal",
    defaultSite: "Honiara",
    template: "business_log"
  },
  {
    name: "Possible Pilot: Makira HER Project (World Vision)",
    pillar: "job-creation",
    defaultProvince: "Makira",
    defaultSite: "Kirakira",
    template: "business_log"
  },
  {
    name: "Outer-Island Outreach (Malaita / Ulawa)",
    pillar: "basic-human-needs",
    defaultProvince: "Malaita",
    defaultSite: "Auki",
    template: "wash_build"
  }
];

export interface OfflineConflict {
  id: string;
  entryId: string;
  projectOrBusiness: string;
  fieldLabel: string;
  versionA: {
    editor: string;
    device: string;
    capturedAt: string;
    peopleServed: number;
    employeesCount: number;
    note: string;
  };
  versionB: {
    editor: string;
    device: string;
    capturedAt: string;
    peopleServed: number;
    employeesCount: number;
    note: string;
  };
  resolvedChoice?: "A" | "B";
}

export interface SrcaBusiness {
  id: string;
  name: string;
  province: string;
  startedDate: string;
  stageStep: 1 | 2 | 3;
  employees: number;
  selfSustainingPct: number;
  monthlyRevenueUsd: number;
  pilotStage?: string;
  leadTeam?: string;
  sourceCitation?: string;
  summary: string;
  sourceEntryId: string;
  photoUrl?: string;
  photoAlt?: string;
}

export interface CrmInquiry {
  id: string;
  inquiryType: "donor" | "funder" | "university" | "business" | "volunteer/mentor" | "other";
  name: string;
  email: string;
  phone?: string;
  organizationAndRole?: string;
  countryOrState: string;
  pillarsOfInterest: PillarId[];
  supportTypes: string[];
  givingRange?: string;
  universityAndProgram?: string;
  message: string;
  newsletterOptIn: boolean;
  consentToContact: boolean;
  sourcePage: string;
  submittedAt: string;
  businessDaysOpen: number;
  status: InquiryStatus;
  owner: string;
  aiSuggestedType: string;
  aiSuggestedPillar: string;
  aiSuggestedOwner: string;
  aiConfidence: number;
  aiSpamFlag: boolean;
  staffOverrideReason?: string;
  draftReply: string;
  replySentByHuman?: boolean;
  notes: string[];
}

export interface UniversityProblem {
  id: string;
  title: string;
  pillar: PillarId;
  sponsorLead: string;
  budgetLabel: string;
  milestoneBudgetUsd?: number;
  timelineWeeks?: number;
  summary: string;
  milestones: string[];
  applicantsCount?: number;
  rubricScore?: number;
  status: "Open" | "Under Review" | "Funded";
}

export interface CmsPageItem {
  id: string;
  slug: string;
  title: string;
  headline: string;
  summary: string;
  status: "Published" | "Draft";
  version: number;
  updatedBy: string;
  updatedAt: string;
  history: { version: number; updatedBy: string; updatedAt: string; headline: string }[];
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  role: StaffRole;
  action: string;
  entity: string;
  timestamp: string;
}

export const PILLAR_LABELS: Record<PillarId, string> = {
  "education": "Education",
  "basic-human-needs": "Basic Human Needs",
  "job-creation": "Job Creation"
};

export const INITIAL_FIELD_ENTRIES: FieldEntry[] = [
  {
    id: "FE-2026-031",
    projectOrBusiness: "School Fees & P-13 Education Support",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "education",
    entryType: "people served",
    date: "Nov 2026",
    gps: "-9.4456, 159.9729",
    peopleServed: 977,
    photoLabel: "pillar-education.webp",
    photoCompressedKb: 117,
    photoUrl: "/images/pillar-education.webp?v=8",
    photoAlt: "Solomon Islands uniformed school students with local teachers and SRCA founders Corey and Janis Lindley",
    consentPersonName: "SR&C Education Program (Nov 2026)",
    isMinor: false,
    note: "977 students (Nursery–Form 7) supported through Church P-13 Subsidy Scholarships: fees, uniforms, books, and BYU Pathway mentoring.",
    recordedBy: "SR&C Honiara Team",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-034",
    projectOrBusiness: "Home WASH Stations (Water, Toilet, Shower & Sink)",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "basic-human-needs",
    entryType: "people served",
    date: "Nov 2026",
    gps: "-9.4412, 159.9618",
    peopleServed: 450,
    waterSystemsBuilt: 105,
    photoLabel: "real-wash-station.webp",
    photoCompressedKb: 112,
    photoUrl: "/images/real-wash-station.webp?v=8",
    photoAlt: "Solomon Islander women beside a newly installed rainwater tank and concrete wash sink",
    consentPersonName: "SR&C WASH Construction Crew",
    isMinor: false,
    note: "105 home WASH stations (water tank, toilet, shower, sink) serving 450+ people.",
    recordedBy: "SR&C WASH Team",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-037",
    projectOrBusiness: "Safe Homes & Widow Food Support",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "basic-human-needs",
    entryType: "visit",
    date: "Nov 2026",
    gps: "-9.4390, 159.9585",
    peopleServed: 65,
    photoLabel: "real-home-repair-after.webp",
    photoCompressedKb: 88,
    photoUrl: "/images/real-home-repair-after.webp",
    photoAlt: "Completed blue elevated cyclone-safe home with covered porch and rainwater tank built by SR&C crews",
    consentPersonName: "SR&C Home Repair & Relief Crew",
    isMinor: false,
    note: "Regular food support for 65 widows and single mothers, plus cyclone-safe home repairs.",
    recordedBy: "SR&C Relief Society Liaison",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-039",
    projectOrBusiness: "Honiara Local Workforce & Microloan Transition",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "job-creation",
    entryType: "business metrics",
    date: "Nov 2026",
    gps: "-9.4381, 159.9554",
    peopleServed: 110,
    employeesCount: 110,
    photoLabel: "real-honiara-team.webp",
    photoCompressedKb: 158,
    photoUrl: "/images/real-honiara-team.webp?v=8",
    photoAlt: "Solomon Rise & Care Association Honiara office team and advisors",
    consentPersonName: "SR&C Honiara Local Team",
    isMinor: false,
    note: "110 local Honiara staff. After 600+ microloans, SR&C shifted to jobs first, then businesses.",
    recordedBy: "SR&C Honiara Office",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-041",
    projectOrBusiness: "Pilot 1: Café & Shave Ice Shop",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "job-creation",
    entryType: "story",
    date: "Nov 2026",
    gps: "-9.4310, 159.9502",
    peopleServed: 0,
    photoLabel: "real-womens-cafe-team.webp",
    photoCompressedKb: 59,
    photoUrl: "/images/real-womens-cafe-team.webp",
    photoAlt: "SR&C women's enterprise team reviewing site quotes and plans for the Honiara café and shave ice pilot",
    consentPersonName: "SR&C Women's Enterprise Team",
    isMinor: false,
    note: "Women-led 6-month pilot scoping high-traffic Honiara sites (Pematina Plaza or port), with rent quotes and forecasts underway.",
    recordedBy: "SR&C Women's Team",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-042",
    projectOrBusiness: "Possible Pilot: Makira HER Project (World Vision)",
    province: "Makira",
    siteName: "Kirakira",
    pillar: "job-creation",
    entryType: "visit",
    date: "Nov 2026",
    gps: "-10.4544, 161.9205",
    peopleServed: 0,
    photoLabel: "real-small-business-classes.webp",
    photoCompressedKb: 86,
    photoUrl: "/images/real-small-business-classes.webp",
    photoAlt: "Solomon Islands women's small business class with notebooks, phones, and Janis Lindley",
    consentPersonName: "SR&C & World Vision Scoping",
    isMinor: false,
    note: "Proposed World Vision pilot in Makira: local women make reusable sanitary pads paired with girls' health education.",
    recordedBy: "SI Trip Report (Nov 2026)",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-043",
    projectOrBusiness: "Outer-Island WASH & Home Repair Follow-Up",
    province: "Malaita",
    siteName: "Auki",
    pillar: "basic-human-needs",
    entryType: "visit",
    date: "2026-11-28",
    gps: "-8.7712, 160.7089",
    peopleServed: 24,
    waterSystemsBuilt: 3,
    photoLabel: "auki-wash-pending.webp",
    photoCompressedKb: 112,
    photoUrl: "/images/real-wash-station.webp?v=8",
    photoAlt: "Rainwater tank and concrete wash sink at a household WASH installation site",
    consentPersonName: "SR&C Field Crew (Demo Pending Entry)",
    isMinor: false,
    note: "Prototype demo entry queued offline after 36 hours without signal. Ready for admin verification in Field Review.",
    recordedBy: "Malaita Field Crew",
    reviewStatus: "pending"
  }
];

export const INITIAL_CONFLICTS: OfflineConflict[] = [
  {
    id: "CNF-01",
    entryId: "FE-2026-044",
    projectOrBusiness: "Home WASH Station Crew · Honiara",
    fieldLabel: "November Home Repair & Tank Installation Count",
    versionA: {
      editor: "Crew Lead A (Honiara)",
      device: "Budget Android Device",
      capturedAt: "2026-11-27 14:15 SBT",
      peopleServed: 446,
      employeesCount: 110,
      note: "Logged morning tank plumbing inspection at 104th household WASH station."
    },
    versionB: {
      editor: "Crew Lead B (Honiara)",
      device: "Budget Android Device",
      capturedAt: "2026-11-27 17:40 SBT",
      peopleServed: 450,
      employeesCount: 110,
      note: "Completed 105th WASH station sink/shower hookup and widow home roof reinforcement."
    }
  }
];

export const SRCA_BUSINESSES: SrcaBusiness[] = [
  {
    id: "BIZ-01",
    name: "Honiara Café & Shave Ice Shop",
    province: "Guadalcanal",
    startedDate: "Nov 2026 (6-Month Pilot)",
    stageStep: 2,
    employees: 0,
    selfSustainingPct: 0,
    monthlyRevenueUsd: 0,
    pilotStage: "Location & Forecast in Progress",
    leadTeam: "SR&C Women's Team",
    sourceCitation: "SR&C program data; SI trip report, Nov 2026",
    summary:
      "Women-led 6-month pilot evaluating Honiara sites like Pematina Plaza or the port, with rent quotes and forecasts underway.",
    sourceEntryId: "FE-2026-041",
    photoUrl: "/images/real-womens-cafe-team.webp",
    photoAlt: "SR&C women's team discussing the Honiara café and shave ice pilot"
  },
  {
    id: "BIZ-02",
    name: "Guadalcanal Farming & Gardens",
    province: "Guadalcanal",
    startedDate: "Nov 2026 (6-Month Pilot)",
    stageStep: 2,
    employees: 0,
    selfSustainingPct: 0,
    monthlyRevenueUsd: 0,
    pilotStage: "6-Month Pilot Launch",
    leadTeam: "SR&C Agriculture Team",
    sourceCitation: "SR&C program data; SI trip report, Nov 2026",
    summary:
      "Raising chickens, pigs, and crops for Honiara markets where one supplier imports all day-old chicks.",
    sourceEntryId: "FE-2026-039",
    photoUrl: "/images/real-construction-crew.webp?v=8",
    photoAlt: "Local SR&C work crew building community infrastructure in Honiara"
  },
  {
    id: "BIZ-03",
    name: "HER Project (with World Vision)",
    province: "Makira Province",
    startedDate: "Scoping (Nov 2026)",
    stageStep: 1,
    employees: 0,
    selfSustainingPct: 0,
    monthlyRevenueUsd: 0,
    pilotStage: "Possible Pilot · Partner Concept",
    leadTeam: "SR&C & World Vision",
    sourceCitation: "World Vision HER Project concept note, Nov 2026",
    summary:
      "Proposed World Vision partnership: local women produce reusable pads alongside girls' menstrual health education.",
    sourceEntryId: "FE-2026-042",
    photoUrl: "/images/real-small-business-classes.webp",
    photoAlt: "Solomon Islands women's small business class with notebooks, phones, and Janis Lindley"
  }
];

export const INITIAL_INQUIRIES: CrmInquiry[] = [
  {
    id: "INQ-104",
    inquiryType: "funder",
    name: "Orchard Charities Grant Desk",
    email: "grants@example-funder.org",
    organizationAndRole: "Partner Foundation Liaison (Sample Workflow)",
    countryOrState: "Utah, US",
    pillarsOfInterest: ["basic-human-needs", "education"],
    supportTypes: ["funding"],
    givingRange: "$25,000 - $100,000",
    message:
      "Reviewing 2026 Q4 WASH station completion (105 stations / 450+ served) and P-13 school-fee disbursements for 977 students ahead of 2027 budget.",
    newsletterOptIn: true,
    consentToContact: true,
    sourcePage: "/accountability",
    submittedAt: "2026-11-20",
    businessDaysOpen: 6,
    status: "New",
    owner: "Tanner Abbott",
    aiSuggestedType: "funder",
    aiSuggestedPillar: "Basic Human Needs",
    aiSuggestedOwner: "Tanner Abbott",
    aiConfidence: 0.95,
    aiSpamFlag: false,
    draftReply:
      "Thank you for supporting SRCA. Attached is our November 2026 field summary covering 105 WASH stations built (Source FE-2026-034) and 977 students kept in school (FE-2026-031).",
    notes: ["Demo SLA item: >5 business days open in CRM queue."]
  },
  {
    id: "INQ-105",
    inquiryType: "university",
    name: "BYU IS Capstone Team 1-08",
    email: "team108@byu.edu",
    organizationAndRole: "BYU Information Systems",
    countryOrState: "Utah, US",
    pillarsOfInterest: ["job-creation", "education"],
    supportTypes: ["student projects"],
    universityAndProgram: "Brigham Young University, Information Systems",
    message:
      "Submitted offline-first PWA, Admin portal, and Pematina Plaza Café pilot financial forecasting proposal under the Anyone, Anywhere challenge.",
    newsletterOptIn: true,
    consentToContact: true,
    sourcePage: "/university-board",
    submittedAt: "2026-11-30",
    businessDaysOpen: 1,
    status: "In conversation",
    owner: "Austin Pence",
    aiSuggestedType: "university",
    aiSuggestedPillar: "Job Creation",
    aiSuggestedOwner: "Austin Pence",
    aiConfidence: 0.96,
    aiSpamFlag: false,
    draftReply:
      "Thank you for submitting your pitch for the Anyone, Anywhere challenge! Our Honiara and Orchard Charities reviewers will evaluate low-bandwidth fit and sustainability.",
    notes: ["Submitted for Dec 4 INTEX & Orchard Charities judging."]
  }
];

export const UNIVERSITY_PROBLEMS: UniversityProblem[] = [
  {
    id: "UNI-01",
    title: "Offline Café & Shave Ice Forecast & Inventory Ledger",
    pillar: "job-creation",
    sponsorLead: "SR&C Women's Team (Honiara)",
    budgetLabel: "Set on review",
    summary:
      "Offline Android cash, rent-break-even, and stock tracker for the Honiara Café & Shave Ice pilot.",
    milestones: [
      "M1: Unit-economics & rent template",
      "M2: Offline 3G POS & expense ledger",
      "M3: Honiara 6-month pilot launch"
    ],
    status: "Open"
  },
  {
    id: "UNI-02",
    title: "Poultry, Pig & Market Garden Supply Planner",
    pillar: "job-creation",
    sponsorLead: "SR&C Agriculture Team",
    budgetLabel: "Set on review",
    summary:
      "Offline feed, hatch-cycle, and Honiara market planner for poultry, pig, and garden crews.",
    milestones: [
      "M1: Chick import & feed mapping",
      "M2: Offline batch & harvest calendar",
      "M3: Crew lead handoff"
    ],
    status: "Open"
  },
  {
    id: "UNI-03",
    title: "Low-Bandwidth WASH & Church P-13 Field Sync App",
    pillar: "basic-human-needs",
    sponsorLead: "SR&C Field Operations",
    budgetLabel: "Set on review",
    summary:
      "Offline Android capture for WASH builds, home repairs, widow food aid, and P-13 school receipts.",
    milestones: [
      "M1: Consent & P-13 checklist",
      "M2: Offline queue (<1 MB) verified",
      "M3: Admin conflict-resolver sign-off"
    ],
    status: "Open"
  }
];

export const INITIAL_CMS_PAGES: CmsPageItem[] = [
  {
    id: "CMS-HOME",
    slug: "/",
    title: "Public Home — Mission & Verified Results",
    headline: "Help Communities Rise Across the Islands",
    summary:
      "School fees, clean water, safe homes, and local jobs across the Solomon Islands.",
    status: "Published",
    version: 4,
    updatedBy: "Tanner Abbott",
    updatedAt: "2026-11-30 22:00",
    history: [
      {
        version: 4,
        updatedBy: "Tanner Abbott",
        updatedAt: "2026-11-30 22:00",
        headline: "Help Communities Rise Across the Islands"
      },
      {
        version: 3,
        updatedBy: "Austin Pence",
        updatedAt: "2026-11-24 09:30",
        headline: "Bridging the gap between need and opportunity with dignity, faith, and self-reliance."
      }
    ]
  },
  {
    id: "CMS-ACCOUNTABILITY",
    slug: "/accountability",
    title: "Accountability & Governance",
    headline: "Verified stewardship & public filings.",
    summary:
      "Public Orchard Charities IRS 990-PF filings (EIN 87-1167341) and SRCA field records.",
    status: "Published",
    version: 3,
    updatedBy: "Jarin Canar",
    updatedAt: "2026-11-30 22:00",
    history: [
      {
        version: 3,
        updatedBy: "Jarin Canar",
        updatedAt: "2026-11-30 22:00",
        headline: "Verified stewardship & public filings."
      }
    ]
  }
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "AUD-501",
    actor: "Tanner Abbott",
    role: "admin",
    action: "Synced November 2026 SR&C client brief metrics (977 students, 105 WASH, 110 staff, 65 widows/mothers)",
    entity: "field_entries",
    timestamp: "2026-11-30 22:15"
  },
  {
    id: "AUD-502",
    actor: "Austin Pence",
    role: "editor",
    action: "Imported Orchard Charities IRS 990-PF (EIN 87-1167341) FY2022-2024 figures from ProPublica API",
    entity: "accountability",
    timestamp: "2026-11-30 22:18"
  },
  {
    id: "AUD-503",
    actor: "Jarin Canar",
    role: "admin",
    action: "Withheld minor classroom photo from public assets per strict guardian consent policy",
    entity: "consent_records",
    timestamp: "2026-11-30 22:20"
  }
];

export function computePublicMetrics(entries: FieldEntry[]) {
  const approved = entries.filter((e) => e.reviewStatus === "approved");
  const peopleServed = approved.reduce((sum, e) => sum + e.peopleServed, 0);
  const computersPlaced = approved.reduce((sum, e) => sum + (e.computersPlaced ?? 0), 0);
  const waterSystemsBuilt = approved.reduce((sum, e) => sum + (e.waterSystemsBuilt ?? 0), 0);
  const businessJobs = SRCA_BUSINESSES.reduce((sum, b) => sum + b.employees, 0);
  const provincesReached = new Set(approved.map((e) => e.province)).size;

  const childrenInSchool = approved
    .filter((e) => e.pillar === "education")
    .reduce((sum, e) => sum + e.peopleServed, 0);
  const washStationsBuilt = waterSystemsBuilt;
  const washPeopleServed = approved
    .filter((e) => (e.waterSystemsBuilt ?? 0) > 0)
    .reduce((sum, e) => sum + e.peopleServed, 0);
  const widowsAndMothersFed = approved
    .filter((e) => e.pillar === "basic-human-needs" && !(e.waterSystemsBuilt ?? 0))
    .reduce((sum, e) => sum + e.peopleServed, 0);
  const localEmployees = Math.max(
    SRCA_PROGRAM_BASELINE.localEmployees,
    approved.reduce((sum, e) => sum + (e.employeesCount ?? 0), 0)
  );

  return {
    approvedCount: approved.length,
    peopleServed,
    computersPlaced,
    waterSystemsBuilt,
    businessJobs,
    childrenInSchool,
    washStationsBuilt,
    washPeopleServed,
    widowsAndMothersFed,
    localEmployees,
    totalStaffApprox: localEmployees,
    microloansIssuedMin: SRCA_PROGRAM_BASELINE.microloansIssuedMin,
    provincesReached,
    asOfDate: SRCA_PROGRAM_BASELINE.asOfLabel
  };
}
