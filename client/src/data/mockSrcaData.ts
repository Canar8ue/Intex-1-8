import { SRCA_PROGRAM_BASELINE } from "./solomonStatsData";

export type PillarId = "education" | "basic-human-needs" | "job-creation";
export type StaffRole = "admin" | "editor" | "viewer";
export type ReviewStatus = "pending" | "approved" | "rejected";
export type InquiryStatus = "New" | "Contacted" | "In conversation" | "Partner/Donor" | "Closed";

export interface FieldEntry {
  id: string;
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
  photoLabel?: string;
  photoCompressedKb?: number;
  photoUrl?: string;
  photoAlt?: string;
  consentPersonName?: string;
  isMinor?: boolean;
  guardianName?: string;
  consentWithdrawn?: boolean;
  note: string;
  recordedBy: string;
  reviewStatus: ReviewStatus;
  offlineRevision?: number;
}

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
  milestoneBudgetUsd: number;
  timelineWeeks: number;
  summary: string;
  milestones: string[];
  applicantsCount: number;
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
    date: "2026-11-12",
    gps: "-9.4456, 159.9729",
    peopleServed: 977,
    photoLabel: "srca-education-p13.webp",
    photoCompressedKb: 70,
    photoUrl: "/images/pillar-education.webp",
    photoAlt: "Community learning center classroom supporting Solomon Islands students",
    consentPersonName: "SR&C Education Program (Nov 2026)",
    isMinor: false,
    note: "977 children and youth kept in school across Nursery through Form 7 (K-12 equivalent). SR&C is an authorized provider of Church P-13 education funds, covering fees, uniforms, books, supplies, and BYU Pathway mentoring.",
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
    date: "2026-11-16",
    gps: "-9.4412, 159.9618",
    peopleServed: 450,
    waterSystemsBuilt: 105,
    photoLabel: "real-wash-station.webp",
    photoCompressedKb: 41,
    photoUrl: "/images/real-wash-station.webp",
    photoAlt: "SR&C local construction crew building a timber home and blue rainwater tank WASH station",
    consentPersonName: "SR&C WASH Construction Crew",
    isMinor: false,
    note: "105 WASH stations built at members' homes — each including a water tank, toilet, shower, and sink — serving 450+ people with safe water and sanitation.",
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
    date: "2026-11-19",
    gps: "-9.4390, 159.9585",
    peopleServed: 65,
    photoLabel: "real-construction-crew.webp",
    photoCompressedKb: 72,
    photoUrl: "/images/real-construction-crew.webp",
    photoAlt: "SR&C local building crew laying concrete block foundations for cyclone-resilient home repairs",
    consentPersonName: "SR&C Home Repair & Relief Crew",
    isMinor: false,
    note: "65 widows and single mothers receiving regular food support alongside cyclone-reinforced home repairs built directly by local SR&C crews.",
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
    date: "2026-11-21",
    gps: "-9.4381, 159.9554",
    peopleServed: 110,
    employeesCount: 110,
    photoLabel: "real-honiara-team.webp",
    photoCompressedKb: 70,
    photoUrl: "/images/real-honiara-team.webp",
    photoAlt: "Solomon Rise & Care Association local team and leadership in the Honiara office",
    consentPersonName: "SR&C Honiara Local Team",
    isMinor: false,
    note: "110 local employees based in Honiara, including local priesthood leaders. After 600+ microloans showed borrowers needed formal workplace experience first, SR&C adopted a new model: a job first, then a business.",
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
    date: "2026-11-24",
    gps: "-9.4310, 159.9502",
    peopleServed: 14,
    photoLabel: "real-womens-cafe-team.webp",
    photoCompressedKb: 59,
    photoUrl: "/images/real-womens-cafe-team.webp",
    photoAlt: "SR&C women's enterprise team reviewing site quotes and plans for the Honiara café and shave ice pilot",
    consentPersonName: "SR&C Women's Enterprise Team",
    isMinor: false,
    note: "Led by the SR&C women's team. Evaluating 6-month pilot locations outside Honiara hotels such as Pematina Plaza or the port, with rent quotes and financial forecasts in progress.",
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
    date: "2026-11-24",
    gps: "-10.4544, 161.9205",
    peopleServed: 40,
    photoLabel: "makira-her-scoping.webp",
    photoCompressedKb: 47,
    photoUrl: "/images/story-buala-bookkeeping.webp",
    photoAlt: "Community enterprise coordinator reviewing training plans and household inventory records",
    consentPersonName: "SR&C & World Vision Scoping",
    isMinor: false,
    note: "Possible pilot with World Vision in Makira Province: local women manufacture and sell reusable sanitary pads alongside menstrual health education for schoolgirls.",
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
    photoCompressedKb: 41,
    photoUrl: "/images/real-wash-station.webp",
    photoAlt: "Rainwater tank and timber framing at a community WASH installation site",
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
    employees: 12,
    selfSustainingPct: 35,
    monthlyRevenueUsd: 0,
    pilotStage: "Location & Forecast in Progress",
    leadTeam: "SR&C Women's Team",
    sourceCitation: "SR&C program data; SI trip report, Nov 2026",
    summary:
      "Led by the SR&C women's team. Looking for a location outside the hotels, such as Pematina Plaza or the port, with rent quotes and a financial forecast in progress.",
    sourceEntryId: "FE-2026-041",
    photoUrl: "/images/real-womens-cafe-team.webp",
    photoAlt: "SR&C women's team discussing the Honiara café and shave ice pilot"
  },
  {
    id: "BIZ-02",
    name: "Guadalcanal Farming & Gardens",
    province: "Guadalcanal",
    startedDate: "Nov 2026 (6-Month Pilot)",
    employees: 18,
    selfSustainingPct: 25,
    monthlyRevenueUsd: 0,
    pilotStage: "6-Month Pilot Launch",
    leadTeam: "SR&C Agriculture Team",
    sourceCitation: "SR&C program data; SI trip report, Nov 2026",
    summary:
      "Raising chickens, pigs, and crops to sell in local markets. Poultry demand is high: one supplier currently imports all the day-old chicks.",
    sourceEntryId: "FE-2026-039",
    photoUrl: "/images/real-construction-crew.webp",
    photoAlt: "Local SR&C work crew building community infrastructure in Honiara"
  },
  {
    id: "BIZ-03",
    name: "HER Project (with World Vision)",
    province: "Makira Province",
    startedDate: "Scoping (Nov 2026)",
    employees: 0,
    selfSustainingPct: 10,
    monthlyRevenueUsd: 0,
    pilotStage: "Possible Pilot · Partner Concept",
    leadTeam: "SR&C & World Vision",
    sourceCitation: "World Vision HER Project concept note, Nov 2026",
    summary:
      "Proposed partnership with World Vision: local women make and sell reusable sanitary pads, paired with menstrual health education for girls in Makira Province.",
    sourceEntryId: "FE-2026-042",
    photoUrl: "/images/story-buala-bookkeeping.webp",
    photoAlt: "Women's enterprise planning and record-keeping session in the Solomon Islands"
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
    milestoneBudgetUsd: 1800,
    timelineWeeks: 12,
    summary:
      "Support Pilot 1 (Café / Shave Ice outside Honiara hotels like Pematina Plaza or the port) with a low-cost Android daily cash, rent-break-even, and stock tracker that works offline.",
    milestones: [
      "M1: Rent quote & unit-economics template with women's team",
      "M2: Offline single-file POS & expense ledger tested on slow 3G",
      "M3: 6-month pilot rollout in Honiara"
    ],
    applicantsCount: 4,
    rubricScore: 92,
    status: "Open"
  },
  {
    id: "UNI-02",
    title: "Poultry, Pig & Market Garden Supply Planner",
    pillar: "job-creation",
    sponsorLead: "SR&C Agriculture Team",
    milestoneBudgetUsd: 2200,
    timelineWeeks: 14,
    summary:
      "Because one supplier imports all day-old chicks into Honiara, track feed schedules, hatch cycles, and local market demand offline for Pilot 2 farming & garden crews.",
    milestones: [
      "M1: Feed & chick import bottleneck mapping",
      "M2: Offline batch & harvest calendar for Honiara market sales",
      "M3: Pilot handoff to local crew leads"
    ],
    applicantsCount: 3,
    rubricScore: 89,
    status: "Under Review"
  },
  {
    id: "UNI-03",
    title: "Low-Bandwidth WASH & Church P-13 Field Sync App",
    pillar: "basic-human-needs",
    sponsorLead: "SR&C Field Operations",
    milestoneBudgetUsd: 1500,
    timelineWeeks: 10,
    summary:
      "Enable Relief Society sisters, Church leaders, and SR&C building crews to record home WASH builds, cyclone repairs, widow food support, and student fee receipts offline.",
    milestones: [
      "M1: Consent & P-13 verification checklist review",
      "M2: Offline Android queue under 1 MB verified in airplane mode",
      "M3: Admin conflict resolver acceptance sign-off"
    ],
    applicantsCount: 5,
    rubricScore: 94,
    status: "Funded"
  }
];

export const INITIAL_CMS_PAGES: CmsPageItem[] = [
  {
    id: "CMS-HOME",
    slug: "/",
    title: "Public Home — Mission & Verified Results",
    headline: "Help Communities Rise Across the Islands",
    summary:
      "Uplifting families in the Solomon Islands with school fees, clean water, cyclone-safe homes, and steady local jobs.",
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
      "IRS Form 990-PF records for Orchard Charities (EIN 87-1167341) alongside SRCA field program accountability.",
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

  const latestDate =
    approved
      .map((e) => e.date)
      .sort()
      .at(-1) ?? "2026-11-24";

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
    asOfDate: latestDate
  };
}
