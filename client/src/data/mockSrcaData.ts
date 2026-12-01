export type PillarId = "education" | "basic-human-needs" | "job-creation";
export type StaffRole = "admin" | "editor" | "viewer";
export type ReviewStatus = "pending" | "approved" | "rejected";
export type InquiryStatus = "New" | "Contacted" | "In conversation" | "Partner/Donor" | "Closed";

export interface FieldEntry {
  id: string;
  projectOrBusiness: string;
  province: "Guadalcanal" | "Malaita" | "Western Province" | "Isabel";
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
    projectOrBusiness: "Honiara Digital Literacy Lab",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "education",
    entryType: "people served",
    date: "2026-11-12",
    gps: "-9.4456, 159.9729",
    peopleServed: 142,
    computersPlaced: 24,
    photoLabel: "honiara-lab-nov.webp",
    photoCompressedKb: 94,
    photoUrl: "/images/pillar-education.webp",
    photoAlt: "Instructor guiding Solomon Islands learners on laptops inside the Honiara timber learning center",
    consentPersonName: "Mary Talo",
    isMinor: false,
    note: "Completed cohort 3 practical spreadsheet and device maintenance training.",
    recordedBy: "S. Kere",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-034",
    projectOrBusiness: "Auki Solar & Device Repair",
    province: "Malaita",
    siteName: "Auki",
    pillar: "job-creation",
    entryType: "business metrics",
    date: "2026-11-16",
    gps: "-8.7676, 160.7034",
    peopleServed: 86,
    employeesCount: 19,
    hoursWorked: 640,
    monthlyRevenueUsd: 3120,
    photoLabel: "auki-workshop.webp",
    photoCompressedKb: 88,
    photoUrl: "/images/business-solar.webp",
    photoAlt: "Solomon Islander technician testing a solar charge controller and laptop battery in Auki",
    consentPersonName: "Peter Maesulia",
    isMinor: false,
    note: "Added two apprentice technicians and serviced 31 community solar kits.",
    recordedBy: "J. Ramo",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-037",
    projectOrBusiness: "Gizo Clean Water Catchments",
    province: "Western Province",
    siteName: "Gizo",
    pillar: "basic-human-needs",
    entryType: "people served",
    date: "2026-11-19",
    gps: "-8.1030, 156.8419",
    peopleServed: 215,
    waterSystemsBuilt: 4,
    photoLabel: "gizo-tank-install.webp",
    photoCompressedKb: 102,
    photoUrl: "/images/pillar-water.webp",
    photoAlt: "Clean rainwater catchment tank and community tap stand installed beside a school in Western Province",
    consentPersonName: "Grace Pitakaka",
    isMinor: true,
    guardianName: "Ruth Pitakaka (Mother)",
    note: "Installed two 10,000L rainwater tanks beside the primary school block.",
    recordedBy: "D. Lilo",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-039",
    projectOrBusiness: "Honiara Community Joinery",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "job-creation",
    entryType: "business metrics",
    date: "2026-11-21",
    gps: "-9.4381, 159.9554",
    peopleServed: 64,
    employeesCount: 28,
    hoursWorked: 980,
    monthlyRevenueUsd: 4850,
    photoLabel: "joinery-desks.webp",
    photoCompressedKb: 91,
    photoUrl: "/images/pillar-jobs.webp",
    photoAlt: "Two Solomon Islander carpenters assembling solid hardwood school desks in Honiara",
    consentPersonName: "Samuel Fugui",
    isMinor: false,
    note: "Delivered 45 hardwood school desks built by local apprentices.",
    recordedBy: "S. Kere",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-041",
    projectOrBusiness: "Buala Community Learning Center",
    province: "Isabel",
    siteName: "Buala",
    pillar: "education",
    entryType: "story",
    date: "2026-11-24",
    gps: "-8.1449, 159.5921",
    peopleServed: 78,
    computersPlaced: 14,
    waterSystemsBuilt: 2,
    photoLabel: "buala-evening-class.webp",
    photoCompressedKb: 86,
    photoUrl: "/images/story-buala-bookkeeping.webp",
    photoAlt: "Small-business bookkeeper in Isabel Province reviewing a ledger beside an open laptop",
    consentPersonName: "Lydia Vave",
    isMinor: false,
    note: "Local small-business bookkeepers now finish monthly ledgers on offline laptops.",
    recordedBy: "M. Sogavare",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-042",
    projectOrBusiness: "Gizo Coastal Ice & Cold Storage",
    province: "Western Province",
    siteName: "Gizo",
    pillar: "job-creation",
    entryType: "business metrics",
    date: "2026-11-24",
    gps: "-8.1082, 156.8461",
    peopleServed: 52,
    employeesCount: 22,
    hoursWorked: 790,
    monthlyRevenueUsd: 2680,
    photoLabel: "gizo-coldstorage.webp",
    photoCompressedKb: 92,
    photoUrl: "/images/business-coldstorage.webp",
    photoAlt: "Local fishers packing fresh catch with block ice outside the solar cold-storage shed in Gizo",
    consentPersonName: "Thomas Bule",
    isMinor: false,
    note: "Solar cold-storage uptime held at 98% across the past two weeks.",
    recordedBy: "D. Lilo",
    reviewStatus: "approved"
  },
  {
    id: "FE-2026-043",
    projectOrBusiness: "Auki Secondary Computer Annex",
    province: "Malaita",
    siteName: "Auki",
    pillar: "education",
    entryType: "people served",
    date: "2026-11-28",
    gps: "-8.7712, 160.7089",
    peopleServed: 48,
    computersPlaced: 12,
    photoLabel: "auki-annex-pending.webp",
    photoCompressedKb: 97,
    photoUrl: "/images/pillar-education.webp",
    photoAlt: "Students practicing on laptops at wooden desks in a Solomon Islands learning annex",
    consentPersonName: "Esther Kwaoga",
    isMinor: false,
    note: "Synced from Malaita after 36 hours offline. Ready for admin verification.",
    recordedBy: "J. Ramo",
    reviewStatus: "pending"
  }
];

export const INITIAL_CONFLICTS: OfflineConflict[] = [
  {
    id: "CNF-01",
    entryId: "FE-2026-044",
    projectOrBusiness: "Honiara Community Joinery",
    fieldLabel: "November Crew & Output Update",
    versionA: {
      editor: "S. Kere",
      device: "Tecno Spark Go (Android)",
      capturedAt: "2026-11-27 14:15 SBT",
      peopleServed: 18,
      employeesCount: 28,
      note: "Counted morning workshop crew; 30 school benches finished."
    },
    versionB: {
      editor: "T. Wale",
      device: "Samsung A05 (Android)",
      capturedAt: "2026-11-27 17:40 SBT",
      peopleServed: 24,
      employeesCount: 30,
      note: "Added afternoon shift + two new carpentry trainees; 36 benches finished."
    }
  }
];

export const SRCA_BUSINESSES: SrcaBusiness[] = [
  {
    id: "BIZ-01",
    name: "Honiara Community Joinery",
    province: "Guadalcanal",
    startedDate: "March 2025",
    employees: 28,
    selfSustainingPct: 74,
    monthlyRevenueUsd: 4850,
    summary: "Trains local carpenters to build school desks, clinic shelving, and housing framing.",
    sourceEntryId: "FE-2026-039",
    photoUrl: "/images/pillar-jobs.webp",
    photoAlt: "Carpenters sanding and assembling hardwood school desks at Honiara Community Joinery"
  },
  {
    id: "BIZ-02",
    name: "Auki Solar & Device Repair",
    province: "Malaita",
    startedDate: "July 2025",
    employees: 19,
    selfSustainingPct: 62,
    monthlyRevenueUsd: 3120,
    summary: "Maintains off-grid solar kits, community batteries, and ruggedized learning laptops.",
    sourceEntryId: "FE-2026-034",
    photoUrl: "/images/business-solar.webp",
    photoAlt: "Technician testing solar charge equipment and batteries in Auki"
  },
  {
    id: "BIZ-03",
    name: "Gizo Coastal Ice & Cold Storage",
    province: "Western Province",
    startedDate: "January 2026",
    employees: 22,
    selfSustainingPct: 48,
    monthlyRevenueUsd: 2680,
    summary: "Reduces post-harvest spoilage for small-scale fishers through solar block ice.",
    sourceEntryId: "FE-2026-042",
    photoUrl: "/images/business-coldstorage.webp",
    photoAlt: "Fishers loading insulated coolers with block ice outside the Gizo solar cold-storage facility"
  }
];

export const INITIAL_INQUIRIES: CrmInquiry[] = [
  {
    id: "INQ-104",
    inquiryType: "funder",
    name: "Dr. Helen Vance",
    email: "hvance@pacificfoundation.org",
    phone: "+1 415 555 0194",
    organizationAndRole: "Pacific Resilience Foundation, Program Officer",
    countryOrState: "California, US",
    pillarsOfInterest: ["basic-human-needs", "education"],
    supportTypes: ["funding", "expertise"],
    givingRange: "$25,000 - $100,000",
    message: "We would like to review your latest governance policy and Western Province clean water outcomes before our Q1 grant cycle.",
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
    aiConfidence: 0.94,
    aiSpamFlag: false,
    draftReply: "Dear Dr. Vance, thank you for reaching out to Solomon Rise & Care Association. Attached are our 2025-2026 governance summary and Western Province clean water field report (Source FE-2026-037). Would Thursday at 10:00 AM PT work for a brief call?",
    notes: ["Flagged >5 business days unanswered. Priority institutional grant review."]
  },
  {
    id: "INQ-105",
    inquiryType: "university",
    name: "Prof. Marcus Reid",
    email: "mreid@byu.edu",
    organizationAndRole: "BYU Marriott School, Capstone Advisor",
    countryOrState: "Utah, US",
    pillarsOfInterest: ["education", "job-creation"],
    supportTypes: ["student projects", "mentoring"],
    universityAndProgram: "Brigham Young University, Information Systems",
    message: "Interested in matching two senior student teams to the Offline Solar Power Sizing Tool and Island Inventory Ledger problems.",
    newsletterOptIn: true,
    consentToContact: true,
    sourcePage: "/university-board",
    submittedAt: "2026-11-26",
    businessDaysOpen: 2,
    status: "In conversation",
    owner: "Austin Pence",
    aiSuggestedType: "university",
    aiSuggestedPillar: "Education",
    aiSuggestedOwner: "Austin Pence",
    aiConfidence: 0.96,
    aiSpamFlag: false,
    draftReply: "Hello Prof. Reid, we would welcome BYU capstone teams on both listed problems. Let us review Milestone 1 acceptance criteria together next week.",
    notes: ["Milestone scope call tentatively set for Dec 8."]
  },
  {
    id: "INQ-106",
    inquiryType: "donor",
    name: "Claire & David Sato",
    email: "csato@example.com",
    countryOrState: "Washington, US",
    pillarsOfInterest: ["education"],
    supportTypes: ["funding", "in-kind"],
    givingRange: "$5,000 - $25,000",
    message: "Our family business is retiring 18 refurbished ThinkPads and wants to sponsor shipping and teacher training in Malaita.",
    newsletterOptIn: true,
    consentToContact: true,
    sourcePage: "/get-involved",
    submittedAt: "2026-11-27",
    businessDaysOpen: 1,
    status: "Contacted",
    owner: "Jarin Canar",
    aiSuggestedType: "donor",
    aiSuggestedPillar: "Education",
    aiSuggestedOwner: "Jarin Canar",
    aiConfidence: 0.91,
    aiSpamFlag: false,
    draftReply: "Dear Claire and David, thank you for offering refurbished laptops for Malaita. Our Auki repair team can inspect battery health before classroom deployment.",
    notes: ["Sent customs specification checklist."]
  },
  {
    id: "INQ-107",
    inquiryType: "business",
    name: "Kieren Patel",
    email: "kpatel@oceaniabuild.com.au",
    organizationAndRole: "Oceania Build Supply, Procurement Director",
    countryOrState: "Australia",
    pillarsOfInterest: ["job-creation"],
    supportTypes: ["funding", "in-kind"],
    message: "Interested in sourcing school furniture from Honiara Community Joinery for regional clinic builds.",
    newsletterOptIn: false,
    consentToContact: true,
    sourcePage: "/businesses",
    submittedAt: "2026-11-28",
    businessDaysOpen: 1,
    status: "New",
    owner: "Tanner Abbott",
    aiSuggestedType: "business",
    aiSuggestedPillar: "Job Creation",
    aiSuggestedOwner: "Tanner Abbott",
    aiConfidence: 0.89,
    aiSpamFlag: false,
    draftReply: "Hello Kieren, thank you for your interest in Honiara Community Joinery. Our 28-person workshop can share unit capacity and timber lead times.",
    notes: []
  }
];

export const UNIVERSITY_PROBLEMS: UniversityProblem[] = [
  {
    id: "UNI-01",
    title: "Offline Solar Power Sizing Tool for Rural Learning Labs",
    pillar: "education",
    sponsorLead: "J. Ramo (Auki Lead)",
    milestoneBudgetUsd: 1800,
    timelineWeeks: 12,
    summary: "Help field technicians size battery banks and panels offline based on laptop count and local cloud cover.",
    milestones: [
      "M1: Field requirements validation with Malaita staff",
      "M2: Offline single-file calculator tested on budget Android",
      "M3: Handoff documentation & staff training guide"
    ],
    applicantsCount: 4,
    rubricScore: 91,
    status: "Under Review"
  },
  {
    id: "UNI-02",
    title: "Low-Bandwidth Inventory Ledger for Island Businesses",
    pillar: "job-creation",
    sponsorLead: "S. Kere (Honiara Lead)",
    milestoneBudgetUsd: 2400,
    timelineWeeks: 14,
    summary: "Track raw materials, apprentice hours, and local sales across joinery and cold-storage workshops without constant internet.",
    milestones: [
      "M1: Workflow shadowing & schema design",
      "M2: Offline receipt + conflict-safe sync module",
      "M3: Pilot deployment in Honiara & Gizo"
    ],
    applicantsCount: 3,
    rubricScore: 87,
    status: "Open"
  },
  {
    id: "UNI-03",
    title: "Visual Rainwater Tank Maintenance Checklist",
    pillar: "basic-human-needs",
    sponsorLead: "D. Lilo (Western Lead)",
    milestoneBudgetUsd: 1200,
    timelineWeeks: 10,
    summary: "Printable and mobile-friendly pictorial filter maintenance guide in English and Solomon Islands Pijin.",
    milestones: [
      "M1: Community literacy & Pijin phrasing review",
      "M2: Printable 1-color PDF + lightweight mobile page",
      "M3: Gizo school pilot sign-off"
    ],
    applicantsCount: 2,
    rubricScore: 94,
    status: "Funded"
  }
];

export const INITIAL_CMS_PAGES: CmsPageItem[] = [
  {
    id: "CMS-HOME",
    slug: "/",
    title: "Public Home — Mission & Verified Results",
    headline: "Education, clean water, and local jobs across the Solomon Islands.",
    summary: "Founded in 2025 with 115 local staff, we equip communities with computers, clean water, and steady work.",
    status: "Published",
    version: 3,
    updatedBy: "Tanner Abbott",
    updatedAt: "2026-11-24 09:30",
    history: [
      { version: 3, updatedBy: "Tanner Abbott", updatedAt: "2026-11-24 09:30", headline: "Education, clean water, and local jobs across the Solomon Islands." },
      { version: 2, updatedBy: "Austin Pence", updatedAt: "2026-11-20 15:10", headline: "Practical skills and community enterprises across four provinces." }
    ]
  },
  {
    id: "CMS-ACCOUNTABILITY",
    slug: "/accountability",
    title: "Accountability & Governance",
    headline: "Clear financial stewardship and verifiable field records.",
    summary: "Annual reports, board governance charters, and direct program vs. administrative allocation.",
    status: "Published",
    version: 2,
    updatedBy: "Jarin Canar",
    updatedAt: "2026-11-22 14:05",
    history: [
      { version: 2, updatedBy: "Jarin Canar", updatedAt: "2026-11-22 14:05", headline: "Clear financial stewardship and verifiable field records." }
    ]
  }
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "AUD-501",
    actor: "Tanner Abbott",
    role: "admin",
    action: "Approved field entry FE-2026-041 (Buala Community Learning Center)",
    entity: "field_entries",
    timestamp: "2026-11-24 16:12"
  },
  {
    id: "AUD-502",
    actor: "Austin Pence",
    role: "editor",
    action: "Published CMS version 3 for Home page",
    entity: "cms_pages",
    timestamp: "2026-11-24 09:30"
  },
  {
    id: "AUD-503",
    actor: "Jarin Canar",
    role: "admin",
    action: "Verified guardian consent record for FE-2026-037 (Gizo)",
    entity: "consent_records",
    timestamp: "2026-11-20 11:45"
  }
];

export function computePublicMetrics(entries: FieldEntry[]) {
  const approved = entries.filter((e) => e.reviewStatus === "approved");
  const peopleServed = approved.reduce((sum, e) => sum + e.peopleServed, 0);
  const computersPlaced = approved.reduce((sum, e) => sum + (e.computersPlaced ?? 0), 0);
  const waterSystemsBuilt = approved.reduce((sum, e) => sum + (e.waterSystemsBuilt ?? 0), 0);
  const businessJobs = SRCA_BUSINESSES.reduce((sum, b) => sum + b.employees, 0);
  const provincesReached = new Set(approved.map((e) => e.province)).size;
  const latestDate = approved
    .map((e) => e.date)
    .sort()
    .at(-1) ?? "2026-11-24";

  return {
    approvedCount: approved.length,
    peopleServed,
    computersPlaced,
    waterSystemsBuilt,
    businessJobs,
    totalStaffApprox: 115,
    provincesReached,
    asOfDate: latestDate
  };
}
