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
  approvedAt?: string;
  approvedBy?: string;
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
  additionalContacts?: { name: string; role: string; email: string }[];
  repeatCount?: number;
}

export interface RubricScores {
  localFit: number;
  feasibility: number;
  impact: number;
  sustainability: number;
}

export interface UniversityProblem {
  id: string;
  title: string;
  pillar: PillarId;
  sponsorLead: string;
  budgetLabel: string;
  milestoneBudgetUsd: number;
  timelineWeeks: number;
  summary: string;
  milestones: string[];
  rubricWeights?: Record<string, number>;
  applicantsCount?: number;
  rubricScore?: number;
  status: "Open" | "Under Review" | "Funded" | "Completed";
}

export interface UniversityApplication {
  id: string;
  problemId: string;
  universityName: string;
  programName: string;
  teamName: string;
  teamSize: number;
  contactName: string;
  contactEmail: string;
  facultyAdvisor: string;
  semesterTerm: string;
  proposalSummary: string;
  proposalUrl: string;
  requestedBudgetUsd: number;
  rubricScores: RubricScores;
  totalScore: number;
  reviewerNotes: string;
  decisionStatus: "submitted" | "under_review" | "accepted" | "declined";
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface UniversityMilestone {
  id: string;
  applicationId: string;
  problemId: string;
  milestoneNo: number;
  title: string;
  fundingAmountUsd: number;
  progressReportText: string;
  reportUrl: string;
  reportedAt?: string;
  status: "pending" | "report_submitted" | "verified" | "funded";
  verifiedBy?: string;
  releasedAt?: string;
  createdAt: string;
}

export interface DonorUpdateDraft {
  id: string;
  periodLabel: string;
  title: string;
  draftMarkdown: string;
  sourceEntryIds: string[];
  modelUsed: string;
  status: "draft" | "approved";
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface CmsPageVersion {
  version: number;
  headline: string;
  summary: string;
  status: "Published" | "Draft";
  updatedBy: string;
  updatedAt: string;
}

export interface CmsPageItem {
  id: string;
  slug: string;
  title: string;
  publishedHeadline: string;
  publishedSummary: string;
  headline: string;
  summary: string;
  status: "Published" | "Draft";
  version: number;
  updatedBy: string;
  updatedAt: string;
  history: CmsPageVersion[];
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  role: StaffRole | "field" | "system";
  action: string;
  entity: string;
  entityId?: string;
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
    isMinor: true,
    guardianName: "Honiara P-13 School Principal & Parent Committee (Signed Release)",
    note: "977 students (Nursery–Form 7) supported through Church P-13 Subsidy Scholarships: fees, uniforms, books, and BYU Pathway mentoring.",
    recordedBy: "SR&C Honiara Team",
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott"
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
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott"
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
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott"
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
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott"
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
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott"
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
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott"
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
    photoLabel: "island-auki-malaita.webp",
    photoCompressedKb: 104,
    photoUrl: "/images/island-auki-malaita.webp",
    photoAlt: "Auki harbor and coastal community outreach shoreline in Malaita Province",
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
    entryId: "FE-2026-034",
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
    title: "Honiara Café Cash & Inventory Tracker",
    pillar: "job-creation",
    sponsorLead: "SR&C Women's Team (Honiara)",
    budgetLabel: "$3,500 milestone pool",
    milestoneBudgetUsd: 3500,
    timelineWeeks: 12,
    summary:
      "Offline phone app to track daily cash sales, rent costs, and supplies for the Honiara café pilot.",
    milestones: [
      "1. Cost and rent break-even sheet",
      "2. Offline daily sales and expense tracker",
      "3. Ready for Honiara pilot launch"
    ],
    applicantsCount: 1,
    status: "Open"
  },
  {
    id: "UNI-02",
    title: "Farm Feed & Harvest Planner",
    pillar: "job-creation",
    sponsorLead: "SR&C Agriculture Team",
    budgetLabel: "$3,000 milestone pool",
    milestoneBudgetUsd: 3000,
    timelineWeeks: 12,
    summary:
      "Offline schedule to track chick deliveries, feed stock, and harvest dates for local poultry, pig, and garden crews.",
    milestones: [
      "1. Feed and chick delivery tracker",
      "2. Offline batch and harvest calendar",
      "3. Field handoff with farm leads"
    ],
    applicantsCount: 0,
    status: "Open"
  },
  {
    id: "UNI-03",
    title: "Offline Field Sync App for Water & School Aid",
    pillar: "basic-human-needs",
    sponsorLead: "SR&C Field Operations",
    budgetLabel: "$4,000 milestone pool",
    milestoneBudgetUsd: 4000,
    timelineWeeks: 14,
    summary:
      "Android field app that works offline to log home water stations, repairs, food aid, and school receipts.",
    milestones: [
      "1. Consent checklist and visit form",
      "2. Reliable offline save and sync",
      "3. Final staff review and handoff"
    ],
    applicantsCount: 1,
    rubricScore: 94,
    status: "Funded"
  },
  {
    id: "UNI-04",
    title: "School Fees & Supplies Tracker",
    pillar: "education",
    sponsorLead: "SR&C Education Coordinators",
    budgetLabel: "$2,500 milestone pool",
    milestoneBudgetUsd: 2500,
    timelineWeeks: 10,
    summary:
      "Offline checklist for Honiara coordinators to track school fee vouchers, uniforms, and books for 977 students.",
    milestones: [
      "1. Fee voucher and supply checklist",
      "2. Offline sync with parent privacy safeguards",
      "3. Term trial and staff training"
    ],
    applicantsCount: 0,
    status: "Open"
  }
];

export const INITIAL_UNIVERSITY_APPLICATIONS: UniversityApplication[] = [
  {
    id: "APP-01",
    problemId: "UNI-03",
    universityName: "Brigham Young University",
    programName: "Information Systems Capstone (Section 1-08)",
    teamName: "Team 1-08 — Wantok Builders",
    teamSize: 3,
    contactName: "Tanner Abbott",
    contactEmail: "team108@byu.edu",
    facultyAdvisor: "Prof. Ryan Schuetzler",
    semesterTerm: "Fall 2026",
    proposalSummary:
      "Built the offline-first Field PWA (<300 KB), IndexedDB queue, WebP compression, guardian consent gating, and side-by-side Admin conflict resolver verified on AWS RDS.",
    proposalUrl: "https://github.com/Canar8ue/Intex-1-8",
    requestedBudgetUsd: 4000,
    rubricScores: { localFit: 29, feasibility: 24, impact: 23, sustainability: 18 },
    totalScore: 94,
    reviewerNotes: "Verified <1 MB slow-3G payload and Pijin localization in Honiara simulation.",
    decisionStatus: "accepted",
    reviewedBy: "Devin Lindley",
    reviewedAt: "2026-11-28",
    createdAt: "2026-11-25"
  },
  {
    id: "APP-02",
    problemId: "UNI-01",
    universityName: "University of the South Pacific",
    programName: "School of Business & Computing — Honiara Campus",
    teamName: "USP Pacific Enterprise Team",
    teamSize: 4,
    contactName: "Lina R.",
    contactEmail: "pacific.enterprise@usp.ac.fj",
    facultyAdvisor: "Dr. M. Tavo",
    semesterTerm: "Spring 2027",
    proposalSummary:
      "Designing an SBD-native daily till ledger and break-even tracker for Pematina Plaza Café & Shave Ice shifts with offline SMS backup.",
    proposalUrl: "",
    requestedBudgetUsd: 3500,
    rubricScores: { localFit: 0, feasibility: 0, impact: 0, sustainability: 0 },
    totalScore: 0,
    reviewerNotes: "",
    decisionStatus: "submitted",
    createdAt: "2026-12-01"
  }
];

export const INITIAL_UNIVERSITY_MILESTONES: UniversityMilestone[] = [
  {
    id: "MS-01",
    applicationId: "APP-01",
    problemId: "UNI-03",
    milestoneNo: 1,
    title: "1. Consent checklist and visit form",
    fundingAmountUsd: 1200,
    progressReportText:
      "Built parent consent checks for minors, consent withdrawal controls, and school visit fields.",
    reportUrl: "https://github.com/Canar8ue/Intex-1-8",
    reportedAt: "2026-11-29",
    status: "funded",
    verifiedBy: "Tanner Abbott",
    releasedAt: "2026-11-30",
    createdAt: "2026-11-28"
  },
  {
    id: "MS-02",
    applicationId: "APP-01",
    problemId: "UNI-03",
    milestoneNo: 2,
    title: "2. Reliable offline save and sync",
    fundingAmountUsd: 1400,
    progressReportText:
      "Verified 10 offline entries with compressed photos syncing cleanly to the database.",
    reportUrl: "https://solomonriseandcare.com/field",
    reportedAt: "2026-12-01",
    status: "report_submitted",
    createdAt: "2026-11-28"
  },
  {
    id: "MS-03",
    applicationId: "APP-01",
    problemId: "UNI-03",
    milestoneNo: 3,
    title: "3. Final staff review and handoff",
    fundingAmountUsd: 1400,
    progressReportText: "",
    reportUrl: "",
    status: "pending",
    createdAt: "2026-11-28"
  }
];

export const INITIAL_CMS_PAGES: CmsPageItem[] = [
  {
    id: "CMS-HOME",
    slug: "/",
    title: "Public Home — Mission & Verified Results",
    publishedHeadline: "Help Communities Rise Across the Islands",
    publishedSummary:
      "School fees, clean water, safe homes, and local jobs across the Solomon Islands.",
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
        headline: "Help Communities Rise Across the Islands",
        summary: "School fees, clean water, safe homes, and local jobs across the Solomon Islands.",
        status: "Published"
      },
      {
        version: 3,
        updatedBy: "Austin Pence",
        updatedAt: "2026-11-24 09:30",
        headline: "Bridging the gap between need and opportunity with dignity, faith, and self-reliance.",
        summary: "Education, clean water, and local jobs led by Solomon Islanders.",
        status: "Published"
      }
    ]
  },
  {
    id: "CMS-ACCOUNTABILITY",
    slug: "/accountability",
    title: "Accountability & Governance",
    publishedHeadline: "Verified stewardship & public filings.",
    publishedSummary:
      "Public Orchard Charities IRS 990-PF filings (EIN 87-1167341) and SRCA field records.",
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
        headline: "Verified stewardship & public filings.",
        summary: "Public Orchard Charities IRS 990-PF filings (EIN 87-1167341) and SRCA field records.",
        status: "Published"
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

function formatAsOfMonthYear(dates: string[]): string {
  const isoDates = dates
    .map((d) => String(d || "").trim())
    .filter((d) => /^\d{4}-\d{2}-\d{2}/.test(d))
    .sort();
  if (isoDates.length === 0) return SRCA_PROGRAM_BASELINE.asOfLabel;
  const latest = new Date(isoDates[isoDates.length - 1].slice(0, 10) + "T12:00:00Z");
  if (Number.isNaN(latest.getTime())) return SRCA_PROGRAM_BASELINE.asOfLabel;
  return latest.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function computePublicMetrics(entries: FieldEntry[]) {
  // Aggregate metrics reflect all admin-approved entries; consent withdrawal only hides media/names/stories.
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
    .filter((e) => (e.waterSystemsBuilt ?? 0) > 0 || e.templateType === "wash_build")
    .reduce((sum, e) => sum + e.peopleServed, 0);
  const widowsAndMothersFed = approved
    .filter(
      (e) =>
        e.pillar === "basic-human-needs" &&
        !(e.waterSystemsBuilt ?? 0) &&
        (/widow|food/i.test(e.projectOrBusiness) || /widow|food/i.test(e.note))
    )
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
    asOfDate: formatAsOfMonthYear(approved.map((e) => e.date))
  };
}
