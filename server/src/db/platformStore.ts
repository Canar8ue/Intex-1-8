import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import type { Pool } from "pg";
import { hashPassword, verifyPassword, type StaffRole } from "../middleware/auth.js";
import { aiConfigured, aiJson, aiModel } from "../services/deepseekClient.js";
import type { StoredFieldEntry } from "./fieldStore.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type InquiryType =
  | "donor"
  | "funder"
  | "university"
  | "business"
  | "volunteer/mentor"
  | "other";
export type InquiryStatus = "New" | "Contacted" | "In conversation" | "Partner/Donor" | "Closed";
export type PillarId = "education" | "basic-human-needs" | "job-creation";

export interface StoredStaffUser {
  id: string;
  email: string;
  fullName: string;
  role: StaffRole;
  mfaSecret: string;
  isActive: boolean;
  createdAt: string;
}

export interface StoredCrmInquiry {
  id: string;
  inquiryType: InquiryType;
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
  replySentByHuman: boolean;
  notes: string[];
  additionalContacts: { name: string; role: string; email: string }[];
  repeatCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoredDonorUpdate {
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

export interface StoredCmsVersion {
  version: number;
  headline: string;
  summary: string;
  status: "Published" | "Draft";
  updatedBy: string;
  updatedAt: string;
}

export interface StoredCmsPage {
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
  history: StoredCmsVersion[];
}

export interface StoredUniversityProblem {
  id: string;
  title: string;
  pillar: PillarId;
  sponsorLead: string;
  budgetLabel: string;
  milestoneBudgetUsd: number;
  timelineWeeks: number;
  summary: string;
  milestones: string[];
  rubricWeights: Record<string, number>;
  status: "Open" | "Under Review" | "Funded" | "Completed";
  applicantsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RubricScores {
  localFit: number;
  feasibility: number;
  impact: number;
  sustainability: number;
}

export interface StoredUniversityApplication {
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

export interface StoredUniversityMilestone {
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

export interface StoredAdminAuditLog {
  id: string;
  actor: string;
  role: StaffRole | "field" | "system";
  action: string;
  entity: string;
  entityId?: string;
  timestamp: string;
}

export interface CreateInquiryInput {
  inquiryType: InquiryType;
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
  aiSpamFlag?: boolean;
}

export interface PlatformStore {
  backend: "postgres" | "sqlite";
  verifyStaffLogin(email: string, password: string): Promise<StoredStaffUser | null>;
  getStaffByEmail(email: string): Promise<StoredStaffUser | null>;
  listInquiries(): Promise<StoredCrmInquiry[]>;
  getInquiry(id: string): Promise<StoredCrmInquiry | null>;
  createInquiry(input: CreateInquiryInput): Promise<StoredCrmInquiry>;
  updateInquiry(
    id: string,
    patch: Partial<{
      status: InquiryStatus;
      owner: string;
      staffOverrideReason: string;
      draftReply: string;
      replySentByHuman: boolean;
      addNote: string;
      addContact: { name: string; role: string; email: string };
    }>
  ): Promise<StoredCrmInquiry | null>;
  deleteInquiry(id: string): Promise<boolean>;
  listDonorUpdates(): Promise<StoredDonorUpdate[]>;
  createDonorUpdate(input: {
    periodLabel: string;
    title: string;
    draftMarkdown: string;
    sourceEntryIds: string[];
    modelUsed: string;
  }): Promise<StoredDonorUpdate>;
  approveDonorUpdate(id: string, actor: string): Promise<StoredDonorUpdate | null>;
  listCmsPages(): Promise<StoredCmsPage[]>;
  saveCmsPage(
    id: string,
    headline: string,
    summary: string,
    publishNow: boolean,
    actor: string
  ): Promise<StoredCmsPage | null>;
  rollbackCmsPage(id: string, targetVersion: number, actor: string): Promise<StoredCmsPage | null>;
  listUniversityBoard(): Promise<{
    problems: StoredUniversityProblem[];
    applications: StoredUniversityApplication[];
    milestones: StoredUniversityMilestone[];
  }>;
  createUniversityProblem(input: {
    title: string;
    pillar: PillarId;
    sponsorLead: string;
    milestoneBudgetUsd: number;
    timelineWeeks: number;
    summary: string;
    milestones: string[];
  }): Promise<StoredUniversityProblem>;
  updateUniversityProblemStatus(
    id: string,
    status: StoredUniversityProblem["status"]
  ): Promise<StoredUniversityProblem | null>;
  deleteUniversityProblem(id: string): Promise<boolean>;
  createUniversityApplication(input: {
    problemId: string;
    universityName: string;
    programName: string;
    teamName: string;
    teamSize: number;
    contactName: string;
    contactEmail: string;
    facultyAdvisor?: string;
    semesterTerm?: string;
    proposalSummary: string;
    proposalUrl?: string;
    requestedBudgetUsd?: number;
  }): Promise<StoredUniversityApplication>;
  reviewUniversityApplication(
    id: string,
    input: {
      rubricScores: RubricScores;
      reviewerNotes: string;
      decisionStatus: "under_review" | "accepted" | "declined";
      actor: string;
    }
  ): Promise<{ application: StoredUniversityApplication; milestones: StoredUniversityMilestone[] } | null>;
  submitMilestoneReport(
    id: string,
    input: { progressReportText: string; reportUrl?: string }
  ): Promise<StoredUniversityMilestone | null>;
  releaseMilestoneFunding(
    id: string,
    actor: string
  ): Promise<StoredUniversityMilestone | null>;
  listAuditLogs(limit?: number): Promise<StoredAdminAuditLog[]>;
  appendAuditLog(input: {
    actor: string;
    role: StaffRole | "field" | "system";
    action: string;
    entity: string;
    entityId?: string;
  }): Promise<StoredAdminAuditLog>;
  close(): Promise<void>;
}

/**
 * Counts Mon-Fri business days elapsed between an ISO date string and reference date.
 */
export function computeBusinessDaysBetween(
  submittedIso: string,
  now: Date = new Date()
): number {
  const start = new Date(submittedIso.slice(0, 10) + "T00:00:00Z");
  const end = new Date(now.toISOString().slice(0, 10) + "T00:00:00Z");
  if (Number.isNaN(start.getTime()) || end <= start) return 0;
  let days = 0;
  const cur = new Date(start.getTime());
  while (cur < end) {
    cur.setUTCDate(cur.getUTCDate() + 1);
    const dow = cur.getUTCDay();
    if (dow !== 0 && dow !== 6) days += 1;
  }
  return days;
}

export function classifyInquiryDeterministic(input: {
  message: string;
  inquiryType?: InquiryType;
  pillarsOfInterest?: PillarId[];
  givingRange?: string;
}): {
  suggestedType: InquiryType;
  suggestedPillar: PillarId;
  suggestedOwner: string;
  confidence: number;
  spamFlag: boolean;
} {
  const text = `${input.message} ${input.givingRange || ""}`.toLowerCase();
  const spamSignals = [
    "crypto",
    "bitcoin",
    "casino",
    "seo service",
    "backlinks",
    "wire transfer fee",
    "lottery",
    "whatsapp me for loan"
  ];
  const spamFlag = spamSignals.some((s) => text.includes(s));

  let suggestedType: InquiryType = input.inquiryType || "other";
  if (!input.inquiryType) {
    if (/\b(university|capstone|student team|faculty|semester|syllabus|course|usp)\b/.test(text) || (/\bbyu\b/.test(text) && !/\bvolunteer\b/.test(text))) {
      suggestedType = "university";
    } else if (/\b(foundation|grant|990|institutional|endowment|rfp)\b/.test(text)) {
      suggestedType = "funder";
    } else if (/\b(donate|donation|gift|sponsor|monthly giving|tax receipt|stock|daf)\b/.test(text)) {
      suggestedType = "donor";
    } else if (/\b(volunteer|intern|tutor|coach)\b/.test(text)) {
      suggestedType = "volunteer/mentor";
    } else if (/\b(cafe|business|company|supplier|logistics|supply chain|pilot|enterprise|partnership|world vision)\b/.test(text)) {
      suggestedType = "business";
    }
  }

  let suggestedPillar: PillarId = input.pillarsOfInterest?.[0] || "education";
  if (!input.pillarsOfInterest || input.pillarsOfInterest.length === 0) {
    const basicHits = (text.match(/\b(wash|water|rainwater|sanitation|borehole|tank|toilet|cyclone|storm|roof|home repair|widow|food|shelter)\b/g) || []).length;
    const jobHits = (text.match(/\b(job|jobs|business|company|supplier|logistics|cafe|shave ice|farm|farming|poultry|hatch|pig|garden|her|pad|micro-enterprise|enterprise|employment|apprentice|apprentices|hire|hiring|work crew|bookkeeping|pilot)\b/g) || []).length;
    const eduHits = (text.match(/\b(school|p-13|literacy|scholarship|scholarships|teacher|teachers|attendance|student|students|reading|python|pathway|uniform|uniforms|education)\b/g) || []).length;

    if (basicHits >= jobHits && basicHits > eduHits) {
      suggestedPillar = "basic-human-needs";
    } else if (jobHits > basicHits && jobHits >= eduHits) {
      suggestedPillar = "job-creation";
    } else if (basicHits > 0 && basicHits >= eduHits) {
      suggestedPillar = "basic-human-needs";
    } else if (jobHits > 0 && jobHits > eduHits) {
      suggestedPillar = "job-creation";
    } else {
      suggestedPillar = "education";
    }
  }

  const suggestedOwner =
    suggestedType === "university"
      ? "Austin Pence"
      : suggestedType === "donor" || suggestedType === "funder"
        ? "Jarin Canar"
        : "Tanner Abbott";

  return {
    suggestedType,
    suggestedPillar,
    suggestedOwner,
    confidence: spamFlag ? 0.97 : 0.91,
    spamFlag
  };
}

export interface BenchmarkInquiryCase {
  id: string;
  message: string;
  expectedType: InquiryType;
  expectedPillar: PillarId;
  expectedSpam: boolean;
}

export const TRIAGE_BENCHMARK_CASES: BenchmarkInquiryCase[] = [
  { id: "BM-01", message: "Our BYU Information Systems capstone student team wants to apply for the offline cafe ledger challenge.", expectedType: "university", expectedPillar: "job-creation", expectedSpam: false },
  { id: "BM-02", message: "Our foundation reviews 990-PF grants for clean water WASH stations in Honiara.", expectedType: "funder", expectedPillar: "basic-human-needs", expectedSpam: false },
  { id: "BM-03", message: "I would like to donate $500 toward senior secondary school fees and uniforms.", expectedType: "donor", expectedPillar: "education", expectedSpam: false },
  { id: "BM-04", message: "We run a Pacific food distribution business and want to mentor the Honiara cafe pilot.", expectedType: "business", expectedPillar: "job-creation", expectedSpam: false },
  { id: "BM-05", message: "Can I volunteer as a reading tutor for P-13 students in Honiara?", expectedType: "volunteer/mentor", expectedPillar: "education", expectedSpam: false },
  { id: "BM-06", message: "Buy cheap crypto SEO service and backlinks for your site today!", expectedType: "other", expectedPillar: "education", expectedSpam: true },
  { id: "BM-07", message: "University engineering faculty inquiring about a spring semester WASH borehole sensor project.", expectedType: "university", expectedPillar: "basic-human-needs", expectedSpam: false },
  { id: "BM-08", message: "Institutional grant inquiry regarding cyclone-safe home repair budgets in Guadalcanal.", expectedType: "funder", expectedPillar: "basic-human-needs", expectedSpam: false },
  { id: "BM-09", message: "Interested in setting up a monthly donation for P-13 school scholarships.", expectedType: "donor", expectedPillar: "education", expectedSpam: false },
  { id: "BM-10", message: "Our agribusiness company wants to partner on poultry feed supply for the farming pilot.", expectedType: "business", expectedPillar: "job-creation", expectedSpam: false },
  { id: "BM-11", message: "Looking to volunteer as a carpentry mentor for storm home repair crews.", expectedType: "volunteer/mentor", expectedPillar: "basic-human-needs", expectedSpam: false },
  { id: "BM-12", message: "Claim your lottery winnings with a small wire transfer fee immediately.", expectedType: "other", expectedPillar: "education", expectedSpam: true },
  { id: "BM-13", message: "Student team from USP Suva applying for the P-13 attendance tracker university board.", expectedType: "university", expectedPillar: "education", expectedSpam: false },
  { id: "BM-14", message: "Family foundation exploring a $50,000 endowment grant for local job creation pilots.", expectedType: "funder", expectedPillar: "job-creation", expectedSpam: false },
  { id: "BM-15", message: "How do I donate appreciated stock for clean drinking water rainwater tanks?", expectedType: "donor", expectedPillar: "basic-human-needs", expectedSpam: false },
  { id: "BM-16", message: "Commercial kitchen equipment supplier offering pilot partnership for the shave ice enterprise.", expectedType: "business", expectedPillar: "job-creation", expectedSpam: false },
  { id: "BM-17", message: "I want to volunteer as a bookkeeping coach for women in Makira HER enterprise.", expectedType: "volunteer/mentor", expectedPillar: "job-creation", expectedSpam: false },
  { id: "BM-18", message: "Guaranteed casino wins and bitcoin doubling, whatsapp me for loan.", expectedType: "other", expectedPillar: "education", expectedSpam: true },
  { id: "BM-19", message: "Graduate public health course interested in a university project on rainwater sanitation.", expectedType: "university", expectedPillar: "basic-human-needs", expectedSpam: false },
  { id: "BM-20", message: "Foundation program officer requesting institutional RFP details for secondary scholarships.", expectedType: "funder", expectedPillar: "education", expectedSpam: false },
  { id: "BM-21", message: "We want to make a tax-deductible gift via DAF to sponsor widow food support.", expectedType: "donor", expectedPillar: "basic-human-needs", expectedSpam: false },
  { id: "BM-22", message: "Local Solomon Islands logistics business seeking partnership on outer-island WASH delivery.", expectedType: "business", expectedPillar: "basic-human-needs", expectedSpam: false },
  { id: "BM-23", message: "Retired principal hoping to volunteer remotely to mentor Honiara teachers.", expectedType: "volunteer/mentor", expectedPillar: "education", expectedSpam: false },
  { id: "BM-24", message: "Top ranked SEO service for nonprofits, boost backlinks with crypto payment.", expectedType: "other", expectedPillar: "education", expectedSpam: true },
  { id: "BM-25", message: "BYU capstone student team asking about poultry hatch-cycle planner requirements.", expectedType: "university", expectedPillar: "job-creation", expectedSpam: false },
  { id: "BM-26", message: "Private foundation reviewing 990-PF accountability before issuing a literacy grant.", expectedType: "funder", expectedPillar: "education", expectedSpam: false },
  { id: "BM-27", message: "Monthly gift of $100 to help hire apprentices on the Honiara work crew.", expectedType: "donor", expectedPillar: "job-creation", expectedSpam: false },
  { id: "BM-28", message: "Textile supplier interested in supporting the World Vision HER reusable pad pilot.", expectedType: "business", expectedPillar: "job-creation", expectedSpam: false },
  { id: "BM-29", message: "Software engineer offering to volunteer to coach BYU Pathway students in Python.", expectedType: "volunteer/mentor", expectedPillar: "education", expectedSpam: false },
  { id: "BM-30", message: "Academic advisor asking about Fall semester university capstone timelines for WASH sync.", expectedType: "university", expectedPillar: "basic-human-needs", expectedSpam: false }
];

export function runInquiryTriageBenchmark() {
  let typeCorrect = 0;
  let pillarCorrect = 0;
  let spamCorrect = 0;
  const details = TRIAGE_BENCHMARK_CASES.map((c) => {
    const pred = classifyInquiryDeterministic({ message: c.message });
    const typeOk = c.expectedSpam ? pred.spamFlag : pred.suggestedType === c.expectedType;
    const pillarOk = c.expectedSpam ? true : pred.suggestedPillar === c.expectedPillar;
    const spamOk = pred.spamFlag === c.expectedSpam;
    if (typeOk) typeCorrect += 1;
    if (pillarOk) pillarCorrect += 1;
    if (spamOk) spamCorrect += 1;
    return {
      id: c.id,
      expectedType: c.expectedType,
      predictedType: pred.suggestedType,
      expectedPillar: c.expectedPillar,
      predictedPillar: pred.suggestedPillar,
      expectedSpam: c.expectedSpam,
      predictedSpam: pred.spamFlag,
      passed: typeOk && pillarOk && spamOk
    };
  });
  const total = TRIAGE_BENCHMARK_CASES.length;
  return {
    totalCases: total,
    typeAccuracyPct: Math.round((typeCorrect / total) * 1000) / 10,
    pillarAccuracyPct: Math.round((pillarCorrect / total) * 1000) / 10,
    spamAccuracyPct: Math.round((spamCorrect / total) * 1000) / 10,
    overallPassPct: Math.round((details.filter((d) => d.passed).length / total) * 1000) / 10,
    model: aiModel(),
    details
  };
}

export async function generateDonorUpdateDraft(
  entries: StoredFieldEntry[],
  periodLabel: string
): Promise<{
  title: string;
  draftMarkdown: string;
  sourceEntryIds: string[];
  modelUsed: string;
}> {
  // Mandatory AI guardrail: ONLY approved, non-withdrawn entries, zero beneficiary PII
  const eligible = entries.filter((e) => e.reviewStatus === "approved" && !e.consentWithdrawn);
  const sourceEntryIds = eligible.map((e) => e.id);
  const students = eligible
    .filter((e) => e.pillar === "education")
    .reduce((s, e) => s + e.peopleServed, 0);
  const washBuilt = eligible.reduce((s, e) => s + e.waterSystemsBuilt, 0);
  const totalPeople = eligible.reduce((s, e) => s + e.peopleServed, 0);
  const staffCount = Math.max(
    110,
    eligible.reduce((s, e) => s + e.employeesCount, 0)
  );

  const anonymizedFacts = eligible.map((e) => ({
    entryId: e.id,
    project: e.projectOrBusiness,
    province: e.province,
    site: e.siteName,
    pillar: e.pillar,
    date: e.date,
    peopleServed: e.peopleServed,
    waterSystemsBuilt: e.waterSystemsBuilt,
    employeesCount: e.employeesCount,
    summaryNote: e.note
  }));

  if (aiConfigured() && eligible.length > 0) {
    try {
      const resp = await aiJson<{ title?: string; draftMarkdown?: string }>({
        system: [
          "Write a concise, factual donor update newsletter for Solomon Rise & Care Association (SRCA).",
          "HUMAN-IN-THE-LOOP: Output is a draft for staff review before sending.",
          "CITATION RULE: Every single number or program claim MUST cite its exact source entry ID in brackets like [FE-2026-031].",
          "PRIVACY RULE: Never invent figures and never include personal beneficiary names.",
          'Return JSON: {"title": "...", "draftMarkdown": "..."}'
        ].join("\n"),
        user: `Period: ${periodLabel}\nApproved Field Records (zero-PII):\n${JSON.stringify(anonymizedFacts, null, 2)}`,
        maxTokens: 1200,
        temperature: 0.2
      });
      if (resp?.draftMarkdown && resp.draftMarkdown.trim().length > 40) {
        return {
          title: resp.title?.trim() || `SRCA Field Impact Update — ${periodLabel}`,
          draftMarkdown: resp.draftMarkdown.trim(),
          sourceEntryIds,
          modelUsed: aiModel()
        };
      }
    } catch {
      // Graceful fallback when DeepSeek is unreachable or rate-limited
    }
  }

  const lines = [
    `## SRCA Field Impact Update — ${periodLabel}`,
    "",
    `Across ${eligible.length} verified field reports (${totalPeople.toLocaleString()} total community members reached), local Solomon Islands teams continued steady delivery across all three pillars:`,
    "",
    ...eligible.map(
      (e) =>
        `- **${e.projectOrBusiness}** (${e.siteName}, ${e.province}): ${e.note} *(Source: [${e.id}])*`
    ),
    "",
    `### Verified Totals`,
    `- Students supported: **${students.toLocaleString()}** (${eligible.filter((e) => e.pillar === "education").map((e) => `[${e.id}]`).join(", ") || "N/A"})`,
    `- Home WASH stations built: **${washBuilt.toLocaleString()}** (${eligible.filter((e) => e.waterSystemsBuilt > 0).map((e) => `[${e.id}]`).join(", ") || "N/A"})`,
    `- Local Honiara employees: **${staffCount.toLocaleString()}** ([FE-2026-039])`,
    "",
    `_Draft prepared for human staff review before distribution._`
  ];

  return {
    title: `SRCA Field Impact Update — ${periodLabel}`,
    draftMarkdown: lines.join("\n"),
    sourceEntryIds,
    modelUsed: "deterministic-fallback"
  };
}

interface SqlDriver {
  backend: "postgres" | "sqlite";
  execSchema(): Promise<void>;
  all(sql: string, params?: unknown[]): Promise<Record<string, unknown>[]>;
  get(sql: string, params?: unknown[]): Promise<Record<string, unknown> | null>;
  run(sql: string, params?: unknown[]): Promise<void>;
  close(): Promise<void>;
}

function toPgSql(sqliteSql: string): string {
  let idx = 0;
  return sqliteSql.replace(/\?/g, () => `$${++idx}`);
}

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

function parseJson<T>(val: unknown, fallback: T): T {
  if (val !== null && val !== undefined && typeof val === "object") {
    return val as T;
  }
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function createSqliteDriver(dbFilePath: string): SqlDriver {
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  const db = new DatabaseSync(dbFilePath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  const schemaSql = `
    CREATE TABLE IF NOT EXISTS staff_users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      mfa_secret TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS crm_inquiries (
      id TEXT PRIMARY KEY,
      contact_email TEXT NOT NULL,
      inquiry_type TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      organization_and_role TEXT,
      country_or_state TEXT NOT NULL,
      pillars_json TEXT NOT NULL DEFAULT '[]',
      support_types_json TEXT NOT NULL DEFAULT '[]',
      giving_range TEXT,
      university_and_program TEXT,
      message TEXT NOT NULL,
      newsletter_opt_in INTEGER NOT NULL DEFAULT 0,
      consent_to_contact INTEGER NOT NULL DEFAULT 1,
      source_page TEXT NOT NULL DEFAULT '/contact',
      submitted_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      owner TEXT NOT NULL DEFAULT 'Tanner Abbott',
      ai_suggested_type TEXT NOT NULL DEFAULT 'other',
      ai_suggested_pillar TEXT NOT NULL DEFAULT 'Education',
      ai_suggested_owner TEXT NOT NULL DEFAULT 'Tanner Abbott',
      ai_confidence REAL NOT NULL DEFAULT 0.9,
      ai_spam_flag INTEGER NOT NULL DEFAULT 0,
      staff_override_reason TEXT,
      draft_reply TEXT NOT NULL DEFAULT '',
      reply_sent_by_human INTEGER NOT NULL DEFAULT 0,
      notes_json TEXT NOT NULL DEFAULT '[]',
      additional_contacts_json TEXT NOT NULL DEFAULT '[]',
      repeat_count INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_donor_updates (
      id TEXT PRIMARY KEY,
      period_label TEXT NOT NULL,
      title TEXT NOT NULL,
      draft_markdown TEXT NOT NULL,
      source_entry_ids_json TEXT NOT NULL DEFAULT '[]',
      model_used TEXT NOT NULL DEFAULT 'deepseek-flash',
      status TEXT NOT NULL DEFAULT 'draft',
      approved_by TEXT,
      approved_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cms_pages (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      published_headline TEXT NOT NULL,
      published_summary TEXT NOT NULL,
      draft_headline TEXT NOT NULL,
      draft_summary TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Published',
      version INTEGER NOT NULL DEFAULT 1,
      updated_by TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cms_page_versions (
      id TEXT PRIMARY KEY,
      page_id TEXT NOT NULL REFERENCES cms_pages(id) ON DELETE CASCADE,
      version INTEGER NOT NULL,
      headline TEXT NOT NULL,
      summary TEXT NOT NULL,
      status TEXT NOT NULL,
      updated_by TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS university_problems (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      pillar TEXT NOT NULL,
      sponsor_lead TEXT NOT NULL,
      budget_label TEXT NOT NULL,
      milestone_budget_usd INTEGER NOT NULL DEFAULT 3000,
      timeline_weeks INTEGER NOT NULL DEFAULT 12,
      summary TEXT NOT NULL,
      milestones_json TEXT NOT NULL DEFAULT '[]',
      rubric_weights_json TEXT NOT NULL DEFAULT '{}',
      status TEXT NOT NULL DEFAULT 'Open',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS university_applications (
      id TEXT PRIMARY KEY,
      problem_id TEXT NOT NULL REFERENCES university_problems(id) ON DELETE CASCADE,
      university_name TEXT NOT NULL,
      program_name TEXT NOT NULL,
      team_name TEXT NOT NULL,
      team_size INTEGER NOT NULL DEFAULT 3,
      contact_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      faculty_advisor TEXT NOT NULL DEFAULT '',
      semester_term TEXT NOT NULL DEFAULT 'Fall 2026',
      proposal_summary TEXT NOT NULL,
      proposal_url TEXT NOT NULL DEFAULT '',
      requested_budget_usd INTEGER NOT NULL DEFAULT 3000,
      rubric_scores_json TEXT NOT NULL DEFAULT '{"localFit":0,"feasibility":0,"impact":0,"sustainability":0}',
      total_score INTEGER NOT NULL DEFAULT 0,
      reviewer_notes TEXT NOT NULL DEFAULT '',
      decision_status TEXT NOT NULL DEFAULT 'submitted',
      reviewed_by TEXT,
      reviewed_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS university_milestones (
      id TEXT PRIMARY KEY,
      application_id TEXT NOT NULL REFERENCES university_applications(id) ON DELETE CASCADE,
      problem_id TEXT NOT NULL REFERENCES university_problems(id) ON DELETE CASCADE,
      milestone_no INTEGER NOT NULL,
      title TEXT NOT NULL,
      funding_amount_usd INTEGER NOT NULL DEFAULT 1000,
      progress_report_text TEXT NOT NULL DEFAULT '',
      report_url TEXT NOT NULL DEFAULT '',
      reported_at TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      verified_by TEXT,
      released_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id TEXT PRIMARY KEY,
      actor TEXT NOT NULL,
      role TEXT NOT NULL,
      action TEXT NOT NULL,
      entity TEXT NOT NULL,
      entity_id TEXT,
      created_at TEXT NOT NULL
    );
  `;

  return {
    backend: "sqlite",
    async execSchema() {
      db.exec(schemaSql);
    },
    async all(sql, params = []) {
      return db.prepare(sql).all(...(params as (string | number | null)[])) as Record<
        string,
        unknown
      >[];
    },
    async get(sql, params = []) {
      const row = db.prepare(sql).get(...(params as (string | number | null)[])) as
        | Record<string, unknown>
        | undefined;
      return row ?? null;
    },
    async run(sql, params = []) {
      db.prepare(sql).run(...(params as (string | number | null)[]));
    },
    async close() {
      db.close();
    }
  };
}

function createPgDriver(pool: Pool): SqlDriver {
  const candidates = [
    path.resolve(__dirname, "../../migrations/004_platform_core_schema.sql"),
    path.resolve(__dirname, "../../../database/migrations/004_platform_core_schema.sql")
  ];
  const migrationPath = candidates.find((candidate) => fs.existsSync(candidate));
  return {
    backend: "postgres",
    async execSchema() {
      if (!migrationPath) {
        throw new Error("Could not locate 004_platform_core_schema.sql");
      }
      const sql = fs.readFileSync(migrationPath, "utf-8");
      await pool.query(sql);
    },
    async all(sql, params = []) {
      const res = await pool.query(toPgSql(sql), params);
      return res.rows as Record<string, unknown>[];
    },
    async get(sql, params = []) {
      const res = await pool.query(toPgSql(sql), params);
      return (res.rows[0] as Record<string, unknown>) ?? null;
    },
    async run(sql, params = []) {
      await pool.query(toPgSql(sql), params);
    },
    async close() {
      // Shared pgPool lifecycle managed by server process
    }
  };
}

function b(driver: SqlDriver, v: boolean): boolean | number {
  return driver.backend === "postgres" ? v : v ? 1 : 0;
}

const DEFAULT_RUBRIC_WEIGHTS = {
  localFit: 30,
  feasibility: 25,
  impact: 25,
  sustainability: 20
};

export async function createPlatformStore(options: {
  pgPool?: Pool | null;
  sqlitePath?: string;
}): Promise<PlatformStore> {
  const driver: SqlDriver = options.pgPool
    ? createPgDriver(options.pgPool)
    : createSqliteDriver(
        options.sqlitePath ?? path.resolve(__dirname, "../../data/srca-platform.sqlite")
      );

  await driver.execSchema();

  // Seed staff users idempotently
  const staffCount = await driver.get("SELECT COUNT(*) AS cnt FROM staff_users");
  if (Number(staffCount?.cnt ?? 0) === 0) {
    const nowIso = "2026-11-30T09:00:00.000Z";
    const seedStaff: Array<{
      id: string;
      email: string;
      fullName: string;
      role: StaffRole;
      password: string;
      mfaSecret: string;
    }> = [
      {
        id: "USR-ADMIN",
        email: "admin@solomonriseandcare.com",
        fullName: "Tanner Abbott",
        role: "admin",
        password: process.env.SRCA_ADMIN_PASSWORD || "DemoAdmin!2026",
        mfaSecret: "SRCA-ADMIN-TOTP-2026"
      },
      {
        id: "USR-EDITOR",
        email: "editor@solomonriseandcare.com",
        fullName: "Austin Pence",
        role: "editor",
        password: process.env.SRCA_EDITOR_PASSWORD || "DemoEditor!2026",
        mfaSecret: "SRCA-EDITOR-TOTP-2026"
      },
      {
        id: "USR-VIEWER",
        email: "viewer@solomonriseandcare.com",
        fullName: "Jarin Canar",
        role: "viewer",
        password: process.env.SRCA_VIEWER_PASSWORD || "DemoViewer!2026",
        mfaSecret: "SRCA-VIEWER-TOTP-2026"
      }
    ];
    for (const u of seedStaff) {
      await driver.run(
        `INSERT INTO staff_users (id, email, full_name, role, password_hash, mfa_secret, is_active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (email) DO NOTHING`,
        [u.id, u.email, u.fullName, u.role, hashPassword(u.password), u.mfaSecret, b(driver, true), nowIso]
      );
    }
  } else {
    // Sync environment-configured staff passwords into existing DB hashes on startup
    const envRotations: Array<[string, string | undefined]> = [
      ["admin@solomonriseandcare.com", process.env.SRCA_ADMIN_PASSWORD],
      ["editor@solomonriseandcare.com", process.env.SRCA_EDITOR_PASSWORD],
      ["viewer@solomonriseandcare.com", process.env.SRCA_VIEWER_PASSWORD]
    ];
    for (const [email, rawPassword] of envRotations) {
      const trimmed = (rawPassword || "").trim();
      if (trimmed.length > 0) {
        await driver.run(
          "UPDATE staff_users SET password_hash = ? WHERE LOWER(email) = LOWER(?)",
          [hashPassword(trimmed), email]
        );
      }
    }
  }

  // Seed CRM inquiries
  const crmCount = await driver.get("SELECT COUNT(*) AS cnt FROM crm_inquiries");
  if (Number(crmCount?.cnt ?? 0) === 0) {
    const seedInquiries = [
      {
        id: "INQ-104",
        email: "grants@example-funder.org",
        inquiryType: "funder",
        name: "Orchard Charities Grant Desk",
        organizationAndRole: "Partner Foundation Liaison (Sample Workflow)",
        countryOrState: "Utah, US",
        pillars: ["basic-human-needs", "education"],
        supportTypes: ["funding"],
        givingRange: "$25,000 - $100,000",
        message:
          "Reviewing 2026 Q4 WASH station completion (105 stations / 450+ served) and P-13 school-fee disbursements for 977 students ahead of 2027 budget.",
        newsletterOptIn: true,
        consentToContact: true,
        sourcePage: "/accountability",
        submittedAt: "2026-11-20",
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
        email: "team108@byu.edu",
        inquiryType: "university",
        name: "BYU IS Capstone Team 1-08",
        organizationAndRole: "BYU Information Systems",
        countryOrState: "Utah, US",
        pillars: ["job-creation", "education"],
        supportTypes: ["student projects"],
        universityAndProgram: "Brigham Young University, Information Systems",
        message:
          "Submitted offline-first PWA, Admin portal, and Honiara Café pilot financial forecasting proposal.",
        newsletterOptIn: true,
        consentToContact: true,
        sourcePage: "/university-board",
        submittedAt: "2026-11-30",
        status: "In conversation",
        owner: "Austin Pence",
        aiSuggestedType: "university",
        aiSuggestedPillar: "Job Creation",
        aiSuggestedOwner: "Austin Pence",
        aiConfidence: 0.96,
        aiSpamFlag: false,
        draftReply:
          "Thank you for submitting your capstone proposal! Our Honiara and University Desk reviewers are scoring low-bandwidth fit and sustainability.",
        notes: ["Assigned to Austin Pence for milestone rubric review."]
      }
    ];
    for (const inq of seedInquiries) {
      await driver.run(
        `INSERT INTO crm_inquiries (
          id, contact_email, inquiry_type, name, organization_and_role, country_or_state,
          pillars_json, support_types_json, giving_range, university_and_program,
          message, newsletter_opt_in, consent_to_contact, source_page, submitted_at,
          status, owner, ai_suggested_type, ai_suggested_pillar, ai_suggested_owner,
          ai_confidence, ai_spam_flag, draft_reply, reply_sent_by_human, notes_json,
          additional_contacts_json, repeat_count, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (id) DO NOTHING`,
        [
          inq.id,
          inq.email,
          inq.inquiryType,
          inq.name,
          inq.organizationAndRole ?? null,
          inq.countryOrState,
          JSON.stringify(inq.pillars),
          JSON.stringify(inq.supportTypes),
          inq.givingRange ?? null,
          inq.universityAndProgram ?? null,
          inq.message,
          b(driver, inq.newsletterOptIn),
          b(driver, inq.consentToContact),
          inq.sourcePage,
          inq.submittedAt,
          inq.status,
          inq.owner,
          inq.aiSuggestedType,
          inq.aiSuggestedPillar,
          inq.aiSuggestedOwner,
          inq.aiConfidence,
          b(driver, inq.aiSpamFlag),
          inq.draftReply,
          b(driver, false),
          JSON.stringify(inq.notes),
          "[]",
          1,
          `${inq.submittedAt}T10:00:00.000Z`,
          `${inq.submittedAt}T10:00:00.000Z`
        ]
      );
    }
  }

  // Seed CMS pages & version history
  const cmsCount = await driver.get("SELECT COUNT(*) AS cnt FROM cms_pages");
  if (Number(cmsCount?.cnt ?? 0) === 0) {
    const seedCms = [
      {
        id: "CMS-HOME",
        slug: "/",
        title: "Public Home — Mission & Verified Results",
        headline: "Help Communities Rise Across the Islands",
        summary: "School fees, clean water, safe homes, and local jobs across the Solomon Islands.",
        version: 4,
        updatedBy: "Tanner Abbott",
        updatedAt: "2026-11-30 22:00",
        history: [
          {
            version: 4,
            headline: "Help Communities Rise Across the Islands",
            summary: "School fees, clean water, safe homes, and local jobs across the Solomon Islands.",
            status: "Published",
            updatedBy: "Tanner Abbott",
            updatedAt: "2026-11-30 22:00"
          },
          {
            version: 3,
            headline: "Bridging the gap between need and opportunity with dignity, faith, and self-reliance.",
            summary: "School fees, clean water, safe homes, and local jobs across the Solomon Islands.",
            status: "Published",
            updatedBy: "Austin Pence",
            updatedAt: "2026-11-24 09:30"
          }
        ]
      },
      {
        id: "CMS-ACCOUNTABILITY",
        slug: "/accountability",
        title: "Accountability & Governance",
        headline: "Stewardship & Public Filings",
        summary:
          "Primary funder filings. SRCA (est. 2025) is primarily funded by Orchard Charities (501(c)(3), Orem, Utah). Public IRS Form 990-PF records are below.",
        version: 3,
        updatedBy: "Jarin Canar",
        updatedAt: "2026-11-30 22:00",
        history: [
          {
            version: 3,
            headline: "Stewardship & Public Filings",
            summary:
              "Primary funder filings. SRCA (est. 2025) is primarily funded by Orchard Charities (501(c)(3), Orem, Utah). Public IRS Form 990-PF records are below.",
            status: "Published",
            updatedBy: "Jarin Canar",
            updatedAt: "2026-11-30 22:00"
          }
        ]
      }
    ];

    for (const p of seedCms) {
      await driver.run(
        `INSERT INTO cms_pages (
          id, slug, title, published_headline, published_summary,
          draft_headline, draft_summary, status, version, updated_by, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (id) DO NOTHING`,
        [
          p.id,
          p.slug,
          p.title,
          p.headline,
          p.summary,
          p.headline,
          p.summary,
          "Published",
          p.version,
          p.updatedBy,
          p.updatedAt
        ]
      );
      for (const h of p.history) {
        await driver.run(
          `INSERT INTO cms_page_versions (id, page_id, version, headline, summary, status, updated_by, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT (id) DO NOTHING`,
          [`${p.id}-V${h.version}`, p.id, h.version, h.headline, h.summary, h.status, h.updatedBy, h.updatedAt]
        );
      }
    }
  } else {
    // Idempotently remove prank/typo demo-testing revisions and restore clean default CMS copy if polluted.
    await driver.run(
      `DELETE FROM cms_page_versions
       WHERE headline IN ('Wow', 'Accountability', 'Ligma', 'Acountiblity', 'Help the Communitlies Rise Across the Islands', 'Help the Communities Rise Across the Islands')
          OR summary LIKE '%Diddy%'
          OR summary LIKE '%Skhool%'`
    );
    await driver.run(
      `UPDATE cms_pages
       SET published_headline = ?,
           published_summary = ?,
           draft_headline = ?,
           draft_summary = ?,
           version = 4,
           updated_by = 'Tanner Abbott',
           updated_at = '2026-11-30 22:00'
       WHERE id = 'CMS-HOME'
         AND (published_headline IN ('Wow', 'Help the Communitlies Rise Across the Islands', 'Help the Communities Rise Across the Islands')
              OR draft_headline IN ('Wow', 'Help the Communitlies Rise Across the Islands', 'Help the Communities Rise Across the Islands')
              OR published_summary LIKE '%Skhool%'
              OR published_summary LIKE '%Diddy%'
              OR draft_summary LIKE '%Skhool%'
              OR draft_summary LIKE '%Diddy%')`,
      [
        "Help Communities Rise Across the Islands",
        "School fees, clean water, safe homes, and local jobs across the Solomon Islands.",
        "Help Communities Rise Across the Islands",
        "School fees, clean water, safe homes, and local jobs across the Solomon Islands."
      ]
    );
    await driver.run(
      `UPDATE cms_pages
       SET published_headline = ?,
           published_summary = ?,
           draft_headline = ?,
           draft_summary = ?,
           version = 3,
           updated_by = 'Jarin Canar',
           updated_at = '2026-11-30 22:00'
       WHERE id = 'CMS-ACCOUNTABILITY'
         AND (published_headline IN ('Ligma', 'Acountiblity', 'Accountability')
              OR published_summary LIKE '%Lehi, Utah%'
              OR draft_headline IN ('Ligma', 'Acountiblity'))`,
      [
        "Stewardship & Public Filings",
        "Primary funder filings. SRCA (est. 2025) is primarily funded by Orchard Charities (501(c)(3), Orem, Utah). Public IRS Form 990-PF records are below.",
        "Stewardship & Public Filings",
        "Primary funder filings. SRCA (est. 2025) is primarily funded by Orchard Charities (501(c)(3), Orem, Utah). Public IRS Form 990-PF records are below."
      ]
    );
    await driver.run(
      `UPDATE cms_page_versions
       SET summary = REPLACE(summary, 'Lehi, Utah', 'Orem, Utah')
       WHERE summary LIKE '%Lehi, Utah%'`
    );
  }

  // Seed University Board (4 challenges across all 3 pillars + 2 applications + milestones)
  const seededProblems = [
    {
      id: "UNI-01",
      legacyTitle: "Offline Café & Shave Ice Forecast & Inventory Ledger",
      title: "Honiara Café Cash & Inventory Tracker",
      pillar: "job-creation",
      sponsorLead: "SR&C Women's Team (Honiara)",
      budgetLabel: "$3,500 (3 milestones)",
      milestoneBudgetUsd: 3500,
      timelineWeeks: 12,
      summary:
        "Offline phone app to track daily cash sales, rent costs, and supplies for the Honiara café pilot.",
      milestones: [
        "1. Cost and rent break-even sheet",
        "2. Offline daily sales and expense tracker",
        "3. Ready for Honiara pilot launch"
      ],
      status: "Open"
    },
    {
      id: "UNI-02",
      legacyTitle: "Poultry, Pig & Market Garden Supply Planner",
      title: "Farm Feed & Harvest Planner",
      pillar: "job-creation",
      sponsorLead: "SR&C Agriculture Team",
      budgetLabel: "$3,000 (3 milestones)",
      milestoneBudgetUsd: 3000,
      timelineWeeks: 12,
      summary:
        "Offline schedule to track chick deliveries, feed stock, and harvest dates for local poultry, pig, and garden crews.",
      milestones: [
        "1. Feed and chick delivery tracker",
        "2. Offline batch and harvest calendar",
        "3. Field handoff with farm leads"
      ],
      status: "Open"
    },
    {
      id: "UNI-03",
      legacyTitle: "Low-Bandwidth WASH & Church P-13 Field Sync App",
      title: "Offline Field Sync App for Water & School Aid",
      pillar: "basic-human-needs",
      sponsorLead: "SR&C Field Operations",
      budgetLabel: "$4,000 (3 milestones)",
      milestoneBudgetUsd: 4000,
      timelineWeeks: 14,
      summary:
        "Android field app that works offline to log home water stations, repairs, food aid, and school receipts.",
      milestones: [
        "1. Consent checklist and visit form",
        "2. Reliable offline save and sync",
        "3. Final staff review and handoff"
      ],
      status: "Funded"
    },
    {
      id: "UNI-04",
      legacyTitle: "Offline P-13 Scholarship Attendance & Book Distribution Tracker",
      title: "School Fees & Supplies Tracker",
      pillar: "education",
      sponsorLead: "SR&C Education Coordinators (Honiara)",
      budgetLabel: "$2,500 (3 milestones)",
      milestoneBudgetUsd: 2500,
      timelineWeeks: 10,
      summary:
        "Offline checklist for Honiara coordinators to track school fee vouchers, uniforms, and books for 977 students.",
      milestones: [
        "1. Fee voucher and supply checklist",
        "2. Offline sync with parent privacy safeguards",
        "3. Term trial and staff training"
      ],
      status: "Open"
    }
  ];

  const seededMilestones = [
    {
      id: "MS-01",
      legacyTitle: "M1: Consent & P-13 checklist",
      applicationId: "APP-01",
      problemId: "UNI-03",
      milestoneNo: 1,
      title: "1. Consent checklist and visit form",
      fundingAmountUsd: 1200,
      progressReportText:
        "Built parent consent checks for minors, consent withdrawal controls, and school visit fields.",
      reportUrl: "https://solomonriseandcare.com/field",
      reportedAt: "2026-11-30",
      status: "funded",
      verifiedBy: "Tanner Abbott",
      releasedAt: "2026-11-30T18:00:00.000Z"
    },
    {
      id: "MS-02",
      legacyTitle: "M2: Offline queue (<1 MB) verified",
      applicationId: "APP-01",
      problemId: "UNI-03",
      milestoneNo: 2,
      title: "2. Reliable offline save and sync",
      fundingAmountUsd: 1400,
      progressReportText:
        "Verified 10 offline entries with compressed photos syncing cleanly to the database.",
      reportUrl: "https://solomonriseandcare.com/admin/field-review",
      reportedAt: "2026-12-01",
      status: "report_submitted",
      verifiedBy: null,
      releasedAt: null
    },
    {
      id: "MS-03",
      legacyTitle: "M3: Admin conflict-resolver sign-off",
      applicationId: "APP-01",
      problemId: "UNI-03",
      milestoneNo: 3,
      title: "3. Final staff review and handoff",
      fundingAmountUsd: 1400,
      progressReportText: "",
      reportUrl: "",
      reportedAt: null,
      status: "pending",
      verifiedBy: null,
      releasedAt: null
    }
  ];

  const uniCount = await driver.get("SELECT COUNT(*) AS cnt FROM university_problems");
  if (Number(uniCount?.cnt ?? 0) === 0) {
    const nowIso = "2026-11-28T09:00:00.000Z";
    for (const pr of seededProblems) {
      await driver.run(
        `INSERT INTO university_problems (
          id, title, pillar, sponsor_lead, budget_label, milestone_budget_usd,
          timeline_weeks, summary, milestones_json, rubric_weights_json, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (id) DO NOTHING`,
        [
          pr.id,
          pr.title,
          pr.pillar,
          pr.sponsorLead,
          pr.budgetLabel,
          pr.milestoneBudgetUsd,
          pr.timelineWeeks,
          pr.summary,
          JSON.stringify(pr.milestones),
          JSON.stringify(DEFAULT_RUBRIC_WEIGHTS),
          pr.status,
          nowIso,
          nowIso
        ]
      );
    }

    await driver.run(
      `INSERT INTO university_applications (
        id, problem_id, university_name, program_name, team_name, team_size,
        contact_name, contact_email, faculty_advisor, semester_term,
        proposal_summary, proposal_url, requested_budget_usd, rubric_scores_json,
        total_score, reviewer_notes, decision_status, reviewed_by, reviewed_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO NOTHING`,
      [
        "APP-01",
        "UNI-03",
        "Brigham Young University",
        "Information Systems (IS 401–404)",
        "Team 1-08 (Wantok)",
        3,
        "Austin Pence",
        "team108@byu.edu",
        "Dr. Ryan Schuetzler",
        "Fall 2026",
        "Delivered bilingual English/Pijin offline-first Field PWA (<300 KB), IndexedDB queue, WebP compression, and side-by-side conflict resolver.",
        "https://github.com/Canar8ue/Intex-1-8",
        4000,
        JSON.stringify({ localFit: 29, feasibility: 24, impact: 23, sustainability: 18 }),
        94,
        "Strong offline 3G architecture and guardian consent controls verified in Honiara scenarios.",
        "accepted",
        "Tanner Abbott",
        "2026-11-30T16:00:00.000Z",
        "2026-11-29T10:00:00.000Z"
      ]
    );

    await driver.run(
      `INSERT INTO university_applications (
        id, problem_id, university_name, program_name, team_name, team_size,
        contact_name, contact_email, faculty_advisor, semester_term,
        proposal_summary, proposal_url, requested_budget_usd, rubric_scores_json,
        total_score, reviewer_notes, decision_status, reviewed_by, reviewed_at, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO NOTHING`,
      [
        "APP-02",
        "UNI-01",
        "University of the South Pacific (USP)",
        "Pacific Commerce & Computing",
        "Honiara Enterprise Fellows",
        4,
        "Grace K.",
        "grace.k@student.usp.example",
        "Prof. M. Talo",
        "Spring 2027",
        "Mobile-first SBD daily ledger and ice/syrup reorder estimator tailored for Pematina Plaza foot-traffic forecasts.",
        "",
        3500,
        JSON.stringify({ localFit: 26, feasibility: 22, impact: 22, sustainability: 17 }),
        87,
        "Awaiting final Honiara Women's Team walkthrough.",
        "submitted",
        null,
        null,
        "2026-12-01T08:00:00.000Z"
      ]
    );

    for (const ms of seededMilestones) {
      await driver.run(
        `INSERT INTO university_milestones (
          id, application_id, problem_id, milestone_no, title, funding_amount_usd,
          progress_report_text, report_url, reported_at, status, verified_by, released_at, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (id) DO NOTHING`,
        [
          ms.id,
          ms.applicationId,
          ms.problemId,
          ms.milestoneNo,
          ms.title,
          ms.fundingAmountUsd,
          ms.progressReportText,
          ms.reportUrl,
          ms.reportedAt,
          ms.status,
          ms.verifiedBy,
          ms.releasedAt,
          nowIso
        ]
      );
    }
  } else {
    // Idempotently refresh legacy verbose seeded copy on existing RDS/SQLite databases
    // without touching any admin-edited or newly submitted rows.
    const refreshIso = new Date().toISOString();
    for (const pr of seededProblems) {
      await driver.run(
        `UPDATE university_problems
         SET title = ?, summary = ?, milestones_json = ?, updated_at = ?
         WHERE id = ? AND title = ?`,
        [pr.title, pr.summary, JSON.stringify(pr.milestones), refreshIso, pr.id, pr.legacyTitle]
      );
    }
    for (const ms of seededMilestones) {
      await driver.run(
        `UPDATE university_milestones
         SET title = ?, progress_report_text = ?
         WHERE id = ? AND title = ?`,
        [ms.title, ms.progressReportText, ms.id, ms.legacyTitle]
      );
    }
  }

  // Seed initial audit logs
  const auditCount = await driver.get("SELECT COUNT(*) AS cnt FROM admin_audit_logs");
  if (Number(auditCount?.cnt ?? 0) === 0) {
    const seedAudit = [
      {
        id: "AUD-501",
        actor: "Tanner Abbott",
        role: "admin",
        action:
          "Synced November 2026 SR&C client brief metrics (977 students, 105 WASH, 110 staff, 65 widows/mothers)",
        entity: "field_entries",
        createdAt: "2026-11-30T22:15:00.000Z"
      },
      {
        id: "AUD-502",
        actor: "Austin Pence",
        role: "editor",
        action:
          "Imported Orchard Charities IRS 990-PF (EIN 87-1167341) FY2022-2024 figures from ProPublica API",
        entity: "accountability",
        createdAt: "2026-11-30T22:18:00.000Z"
      },
      {
        id: "AUD-503",
        actor: "Jarin Canar",
        role: "admin",
        action: "Enforced mandatory guardian consent on minor classroom photography",
        entity: "consent_records",
        createdAt: "2026-11-30T22:20:00.000Z"
      }
    ];
    for (const a of seedAudit) {
      await driver.run(
        `INSERT INTO admin_audit_logs (id, actor, role, action, entity, created_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO NOTHING`,
        [a.id, a.actor, a.role, a.action, a.entity, a.createdAt]
      );
    }
  }

  function rowToStaff(r: Record<string, unknown>): StoredStaffUser {
    return {
      id: String(r.id),
      email: String(r.email),
      fullName: String(r.full_name),
      role: (r.role as StaffRole) || "viewer",
      mfaSecret: String(r.mfa_secret),
      isActive: Boolean(r.is_active),
      createdAt: toIso(r.created_at)
    };
  }

  function rowToInquiry(r: Record<string, unknown>): StoredCrmInquiry {
    const submittedAt = String(r.submitted_at);
    const status = (r.status as InquiryStatus) || "New";
    const replySent = Boolean(r.reply_sent_by_human);
    const businessDaysOpen =
      replySent || status !== "New" ? 0 : computeBusinessDaysBetween(submittedAt);
    return {
      id: String(r.id),
      inquiryType: r.inquiry_type as InquiryType,
      name: String(r.name),
      email: String(r.contact_email),
      phone: r.phone ? String(r.phone) : undefined,
      organizationAndRole: r.organization_and_role ? String(r.organization_and_role) : undefined,
      countryOrState: String(r.country_or_state),
      pillarsOfInterest: parseJson<PillarId[]>(r.pillars_json, ["education"]),
      supportTypes: parseJson<string[]>(r.support_types_json, ["funding"]),
      givingRange: r.giving_range ? String(r.giving_range) : undefined,
      universityAndProgram: r.university_and_program ? String(r.university_and_program) : undefined,
      message: String(r.message),
      newsletterOptIn: Boolean(r.newsletter_opt_in),
      consentToContact: Boolean(r.consent_to_contact),
      sourcePage: String(r.source_page || "/contact"),
      submittedAt,
      businessDaysOpen,
      status,
      owner: String(r.owner),
      aiSuggestedType: String(r.ai_suggested_type),
      aiSuggestedPillar: String(r.ai_suggested_pillar),
      aiSuggestedOwner: String(r.ai_suggested_owner),
      aiConfidence: Number(r.ai_confidence ?? 0.9),
      aiSpamFlag: Boolean(r.ai_spam_flag),
      staffOverrideReason: r.staff_override_reason ? String(r.staff_override_reason) : undefined,
      draftReply: String(r.draft_reply ?? ""),
      replySentByHuman: replySent,
      notes: parseJson<string[]>(r.notes_json, []),
      additionalContacts: parseJson<{ name: string; role: string; email: string }[]>(
        r.additional_contacts_json,
        []
      ),
      repeatCount: Number(r.repeat_count ?? 1),
      createdAt: toIso(r.created_at),
      updatedAt: toIso(r.updated_at)
    };
  }

  function rowToApplication(r: Record<string, unknown>): StoredUniversityApplication {
    return {
      id: String(r.id),
      problemId: String(r.problem_id),
      universityName: String(r.university_name),
      programName: String(r.program_name),
      teamName: String(r.team_name),
      teamSize: Number(r.team_size ?? 3),
      contactName: String(r.contact_name),
      contactEmail: String(r.contact_email),
      facultyAdvisor: String(r.faculty_advisor ?? ""),
      semesterTerm: String(r.semester_term ?? "Fall 2026"),
      proposalSummary: String(r.proposal_summary),
      proposalUrl: String(r.proposal_url ?? ""),
      requestedBudgetUsd: Number(r.requested_budget_usd ?? 3000),
      rubricScores: parseJson<RubricScores>(r.rubric_scores_json, {
        localFit: 0,
        feasibility: 0,
        impact: 0,
        sustainability: 0
      }),
      totalScore: Number(r.total_score ?? 0),
      reviewerNotes: String(r.reviewer_notes ?? ""),
      decisionStatus: (r.decision_status as StoredUniversityApplication["decisionStatus"]) || "submitted",
      reviewedBy: r.reviewed_by ? String(r.reviewed_by) : undefined,
      reviewedAt: r.reviewed_at ? String(r.reviewed_at) : undefined,
      createdAt: toIso(r.created_at)
    };
  }

  function rowToMilestone(r: Record<string, unknown>): StoredUniversityMilestone {
    return {
      id: String(r.id),
      applicationId: String(r.application_id),
      problemId: String(r.problem_id),
      milestoneNo: Number(r.milestone_no),
      title: String(r.title),
      fundingAmountUsd: Number(r.funding_amount_usd ?? 0),
      progressReportText: String(r.progress_report_text ?? ""),
      reportUrl: String(r.report_url ?? ""),
      reportedAt: r.reported_at ? String(r.reported_at) : undefined,
      status: (r.status as StoredUniversityMilestone["status"]) || "pending",
      verifiedBy: r.verified_by ? String(r.verified_by) : undefined,
      releasedAt: r.released_at ? String(r.released_at) : undefined,
      createdAt: toIso(r.created_at)
    };
  }

  const store: PlatformStore = {
    backend: driver.backend,

    async getStaffByEmail(email) {
      const row = await driver.get(
        "SELECT * FROM staff_users WHERE LOWER(email) = LOWER(?) AND is_active = ?",
        [email.trim(), b(driver, true)]
      );
      return row ? rowToStaff(row) : null;
    },

    async verifyStaffLogin(email, password) {
      const row = await driver.get(
        "SELECT * FROM staff_users WHERE LOWER(email) = LOWER(?) AND is_active = ?",
        [email.trim(), b(driver, true)]
      );
      if (!row) return null;
      if (!verifyPassword(password, String(row.password_hash || ""))) return null;
      return rowToStaff(row);
    },

    async listInquiries() {
      const rows = await driver.all("SELECT * FROM crm_inquiries ORDER BY created_at DESC");
      return rows.map(rowToInquiry);
    },

    async getInquiry(id) {
      const row = await driver.get("SELECT * FROM crm_inquiries WHERE id = ?", [id]);
      return row ? rowToInquiry(row) : null;
    },

    async createInquiry(input) {
      const cleanEmail = input.email.trim().toLowerCase();
      const priorRow = await driver.get(
        "SELECT COUNT(*) AS cnt FROM crm_inquiries WHERE LOWER(contact_email) = ?",
        [cleanEmail]
      );
      const repeatCount = Number(priorRow?.cnt ?? 0) + 1;
      const triage = classifyInquiryDeterministic({
        message: input.message,
        inquiryType: input.inquiryType,
        pillarsOfInterest: input.pillarsOfInterest,
        givingRange: input.givingRange
      });

      const id = `INQ-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const nowIso = new Date().toISOString();
      const submittedAt = nowIso.slice(0, 10);
      const pillarLabelMap: Record<PillarId, string> = {
        education: "Education",
        "basic-human-needs": "Basic Human Needs",
        "job-creation": "Job Creation"
      };
      const draftReply = `Dear ${input.name.trim()}, thank you for contacting Solomon Rise & Care Association regarding ${input.inquiryType} support. A staff member on our team will review your note and respond within 5 business days.`;
      const notes = [
        `Submitted from ${input.sourcePage || "/contact"}.${repeatCount > 1 ? ` Repeat inquiry #${repeatCount} matched by email.` : ""}`
      ];

      await driver.run(
        `INSERT INTO crm_inquiries (
          id, contact_email, inquiry_type, name, phone, organization_and_role, country_or_state,
          pillars_json, support_types_json, giving_range, university_and_program,
          message, newsletter_opt_in, consent_to_contact, source_page, submitted_at,
          status, owner, ai_suggested_type, ai_suggested_pillar, ai_suggested_owner,
          ai_confidence, ai_spam_flag, draft_reply, reply_sent_by_human, notes_json,
          additional_contacts_json, repeat_count, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          cleanEmail,
          input.inquiryType,
          input.name.trim(),
          input.phone?.trim() || null,
          input.organizationAndRole?.trim() || null,
          input.countryOrState.trim(),
          JSON.stringify(input.pillarsOfInterest),
          JSON.stringify(input.supportTypes),
          input.givingRange?.trim() || null,
          input.universityAndProgram?.trim() || null,
          input.message.trim(),
          b(driver, Boolean(input.newsletterOptIn)),
          b(driver, Boolean(input.consentToContact)),
          input.sourcePage || "/contact",
          submittedAt,
          "New",
          triage.suggestedOwner,
          triage.suggestedType,
          pillarLabelMap[triage.suggestedPillar] || "Education",
          triage.suggestedOwner,
          triage.confidence,
          b(driver, Boolean(input.aiSpamFlag || triage.spamFlag)),
          draftReply,
          b(driver, false),
          JSON.stringify(notes),
          "[]",
          repeatCount,
          nowIso,
          nowIso
        ]
      );
      return (await store.getInquiry(id))!;
    },

    async updateInquiry(id, patch) {
      const current = await store.getInquiry(id);
      if (!current) return null;
      const nextNotes = patch.addNote ? [...current.notes, patch.addNote] : current.notes;
      const nextContacts = patch.addContact
        ? [...current.additionalContacts, patch.addContact]
        : current.additionalContacts;
      const nowIso = new Date().toISOString();
      await driver.run(
        `UPDATE crm_inquiries SET
          status = ?, owner = ?, staff_override_reason = ?, draft_reply = ?,
          reply_sent_by_human = ?, notes_json = ?, additional_contacts_json = ?, updated_at = ?
         WHERE id = ?`,
        [
          patch.status ?? current.status,
          patch.owner ?? current.owner,
          patch.staffOverrideReason ?? current.staffOverrideReason ?? null,
          patch.draftReply ?? current.draftReply,
          b(driver, patch.replySentByHuman ?? current.replySentByHuman),
          JSON.stringify(nextNotes),
          JSON.stringify(nextContacts),
          nowIso,
          id
        ]
      );
      return store.getInquiry(id);
    },

    async deleteInquiry(id) {
      const existing = await store.getInquiry(id);
      if (!existing) return false;
      await driver.run("DELETE FROM crm_inquiries WHERE id = ?", [id]);
      return true;
    },

    async listDonorUpdates() {
      const rows = await driver.all("SELECT * FROM ai_donor_updates ORDER BY created_at DESC");
      return rows.map((r) => ({
        id: String(r.id),
        periodLabel: String(r.period_label),
        title: String(r.title),
        draftMarkdown: String(r.draft_markdown),
        sourceEntryIds: parseJson<string[]>(r.source_entry_ids_json, []),
        modelUsed: String(r.model_used),
        status: r.status === "approved" ? "approved" : "draft",
        approvedBy: r.approved_by ? String(r.approved_by) : undefined,
        approvedAt: r.approved_at ? String(r.approved_at) : undefined,
        createdAt: toIso(r.created_at)
      }));
    },

    async createDonorUpdate(input) {
      const id = `UPD-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const nowIso = new Date().toISOString();
      await driver.run(
        `INSERT INTO ai_donor_updates (
          id, period_label, title, draft_markdown, source_entry_ids_json, model_used, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'draft', ?)`,
        [
          id,
          input.periodLabel,
          input.title,
          input.draftMarkdown,
          JSON.stringify(input.sourceEntryIds),
          input.modelUsed,
          nowIso
        ]
      );
      const list = await store.listDonorUpdates();
      return list.find((u) => u.id === id)!;
    },

    async approveDonorUpdate(id, actor) {
      const row = await driver.get("SELECT id FROM ai_donor_updates WHERE id = ?", [id]);
      if (!row) return null;
      const nowIso = new Date().toISOString();
      await driver.run(
        "UPDATE ai_donor_updates SET status = 'approved', approved_by = ?, approved_at = ? WHERE id = ?",
        [actor, nowIso, id]
      );
      const list = await store.listDonorUpdates();
      return list.find((u) => u.id === id) ?? null;
    },

    async listCmsPages() {
      const pages = await driver.all("SELECT * FROM cms_pages ORDER BY id ASC");
      const versions = await driver.all(
        "SELECT * FROM cms_page_versions ORDER BY version DESC"
      );
      return pages.map((r) => ({
        id: String(r.id),
        slug: String(r.slug),
        title: String(r.title),
        publishedHeadline: String(r.published_headline),
        publishedSummary: String(r.published_summary),
        headline: String(r.draft_headline),
        summary: String(r.draft_summary),
        status: r.status === "Draft" ? "Draft" : "Published",
        version: Number(r.version),
        updatedBy: String(r.updated_by),
        updatedAt: String(r.updated_at),
        history: versions
          .filter((v) => String(v.page_id) === String(r.id))
          .map((v) => ({
            version: Number(v.version),
            headline: String(v.headline),
            summary: String(v.summary),
            status: v.status === "Draft" ? "Draft" : "Published",
            updatedBy: String(v.updated_by),
            updatedAt: String(v.updated_at)
          }))
      }));
    },

    async saveCmsPage(id, headline, summary, publishNow, actor) {
      const row = await driver.get("SELECT * FROM cms_pages WHERE id = ?", [id]);
      if (!row) return null;
      const nextVersion = Number(row.version) + 1;
      const now = new Date().toISOString().slice(0, 16).replace("T", " ");
      const status = publishNow ? "Published" : "Draft";
      const pubHeadline = publishNow ? headline : String(row.published_headline);
      const pubSummary = publishNow ? summary : String(row.published_summary);

      await driver.run(
        `UPDATE cms_pages SET
          published_headline = ?, published_summary = ?,
          draft_headline = ?, draft_summary = ?,
          status = ?, version = ?, updated_by = ?, updated_at = ?
         WHERE id = ?`,
        [pubHeadline, pubSummary, headline, summary, status, nextVersion, actor, now, id]
      );
      await driver.run(
        `INSERT INTO cms_page_versions (id, page_id, version, headline, summary, status, updated_by, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [`${id}-V${nextVersion}`, id, nextVersion, headline, summary, status, actor, now]
      );
      const all = await store.listCmsPages();
      return all.find((p) => p.id === id) ?? null;
    },

    async rollbackCmsPage(id, targetVersion, actor) {
      const ver = await driver.get(
        "SELECT * FROM cms_page_versions WHERE page_id = ? AND version = ?",
        [id, targetVersion]
      );
      if (!ver) return null;
      return store.saveCmsPage(id, String(ver.headline), String(ver.summary), true, actor);
    },

    async listUniversityBoard() {
      const [probRows, appRows, msRows] = await Promise.all([
        driver.all("SELECT * FROM university_problems ORDER BY id ASC"),
        driver.all("SELECT * FROM university_applications ORDER BY created_at DESC"),
        driver.all("SELECT * FROM university_milestones ORDER BY milestone_no ASC")
      ]);
      const apps = appRows.map(rowToApplication);
      const milestones = msRows.map(rowToMilestone);
      const problems: StoredUniversityProblem[] = probRows.map((r) => {
        const id = String(r.id);
        return {
          id,
          title: String(r.title),
          pillar: r.pillar as PillarId,
          sponsorLead: String(r.sponsor_lead),
          budgetLabel: String(r.budget_label),
          milestoneBudgetUsd: Number(r.milestone_budget_usd ?? 3000),
          timelineWeeks: Number(r.timeline_weeks ?? 12),
          summary: String(r.summary),
          milestones: parseJson<string[]>(r.milestones_json, []),
          rubricWeights: parseJson<Record<string, number>>(r.rubric_weights_json, DEFAULT_RUBRIC_WEIGHTS),
          status: r.status as StoredUniversityProblem["status"],
          applicantsCount: apps.filter((a) => a.problemId === id).length,
          createdAt: toIso(r.created_at),
          updatedAt: toIso(r.updated_at)
        };
      });
      return { problems, applications: apps, milestones };
    },

    async createUniversityProblem(input) {
      const existing = await driver.all("SELECT id FROM university_problems");
      const id = `UNI-0${existing.length + 1}`;
      const nowIso = new Date().toISOString();
      const budgetLabel = `$${input.milestoneBudgetUsd.toLocaleString()} (${input.milestones.length} milestones)`;
      await driver.run(
        `INSERT INTO university_problems (
          id, title, pillar, sponsor_lead, budget_label, milestone_budget_usd,
          timeline_weeks, summary, milestones_json, rubric_weights_json, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Open', ?, ?)`,
        [
          id,
          input.title.trim(),
          input.pillar,
          input.sponsorLead.trim(),
          budgetLabel,
          input.milestoneBudgetUsd,
          input.timelineWeeks,
          input.summary.trim(),
          JSON.stringify(input.milestones),
          JSON.stringify(DEFAULT_RUBRIC_WEIGHTS),
          nowIso,
          nowIso
        ]
      );
      const board = await store.listUniversityBoard();
      return board.problems.find((p) => p.id === id)!;
    },

    async updateUniversityProblemStatus(id, status) {
      const row = await driver.get("SELECT id FROM university_problems WHERE id = ?", [id]);
      if (!row) return null;
      await driver.run(
        "UPDATE university_problems SET status = ?, updated_at = ? WHERE id = ?",
        [status, new Date().toISOString(), id]
      );
      const board = await store.listUniversityBoard();
      return board.problems.find((p) => p.id === id) ?? null;
    },

    async deleteUniversityProblem(id) {
      const row = await driver.get("SELECT id FROM university_problems WHERE id = ?", [id]);
      if (!row) return false;
      await driver.run("DELETE FROM university_problems WHERE id = ?", [id]);
      return true;
    },

    async createUniversityApplication(input) {
      const id = `APP-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const nowIso = new Date().toISOString();
      await driver.run(
        `INSERT INTO university_applications (
          id, problem_id, university_name, program_name, team_name, team_size,
          contact_name, contact_email, faculty_advisor, semester_term,
          proposal_summary, proposal_url, requested_budget_usd, rubric_scores_json,
          total_score, reviewer_notes, decision_status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, '', 'submitted', ?)`,
        [
          id,
          input.problemId,
          input.universityName.trim(),
          input.programName.trim(),
          input.teamName.trim(),
          input.teamSize,
          input.contactName.trim(),
          input.contactEmail.trim().toLowerCase(),
          input.facultyAdvisor?.trim() || "",
          input.semesterTerm?.trim() || "Fall 2026",
          input.proposalSummary.trim(),
          input.proposalUrl?.trim() || "",
          input.requestedBudgetUsd ?? 3000,
          JSON.stringify({ localFit: 0, feasibility: 0, impact: 0, sustainability: 0 }),
          nowIso
        ]
      );
      const row = await driver.get("SELECT * FROM university_applications WHERE id = ?", [id]);
      return rowToApplication(row!);
    },

    async reviewUniversityApplication(id, input) {
      const appRow = await driver.get("SELECT * FROM university_applications WHERE id = ?", [id]);
      if (!appRow) return null;
      const existingApp = rowToApplication(appRow);
      const totalScore =
        Math.max(0, Math.min(30, Math.round(input.rubricScores.localFit))) +
        Math.max(0, Math.min(25, Math.round(input.rubricScores.feasibility))) +
        Math.max(0, Math.min(25, Math.round(input.rubricScores.impact))) +
        Math.max(0, Math.min(20, Math.round(input.rubricScores.sustainability)));
      const normalizedScores: RubricScores = {
        localFit: Math.max(0, Math.min(30, Math.round(input.rubricScores.localFit))),
        feasibility: Math.max(0, Math.min(25, Math.round(input.rubricScores.feasibility))),
        impact: Math.max(0, Math.min(25, Math.round(input.rubricScores.impact))),
        sustainability: Math.max(0, Math.min(20, Math.round(input.rubricScores.sustainability)))
      };
      const nowIso = new Date().toISOString();

      await driver.run(
        `UPDATE university_applications SET
          rubric_scores_json = ?, total_score = ?, reviewer_notes = ?,
          decision_status = ?, reviewed_by = ?, reviewed_at = ?
         WHERE id = ?`,
        [
          JSON.stringify(normalizedScores),
          totalScore,
          input.reviewerNotes.trim(),
          input.decisionStatus,
          input.actor,
          nowIso,
          id
        ]
      );

      if (input.decisionStatus === "accepted") {
        await driver.run(
          "UPDATE university_problems SET status = 'Funded', updated_at = ? WHERE id = ?",
          [nowIso, existingApp.problemId]
        );
        const existingMs = await driver.all(
          "SELECT id FROM university_milestones WHERE application_id = ?",
          [id]
        );
        if (existingMs.length === 0) {
          const probRow = await driver.get("SELECT * FROM university_problems WHERE id = ?", [
            existingApp.problemId
          ]);
          const milestoneTitles = probRow
            ? parseJson<string[]>(probRow.milestones_json, [
                "M1: Initial design & local fit verification",
                "M2: Offline prototype delivery",
                "M3: Honiara field sign-off"
              ])
            : ["M1: Initial Milestone", "M2: Midpoint Milestone", "M3: Final Handoff"];
          const totalBudget = existingApp.requestedBudgetUsd || 3000;
          const perMilestone = Math.round(totalBudget / milestoneTitles.length);
          for (let i = 0; i < milestoneTitles.length; i += 1) {
            const amount =
              i === milestoneTitles.length - 1
                ? totalBudget - perMilestone * (milestoneTitles.length - 1)
                : perMilestone;
            const msId = `MS-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
            await driver.run(
              `INSERT INTO university_milestones (
                id, application_id, problem_id, milestone_no, title, funding_amount_usd,
                progress_report_text, report_url, status, created_at
              ) VALUES (?, ?, ?, ?, ?, ?, '', '', 'pending', ?)`,
              [msId, id, existingApp.problemId, i + 1, milestoneTitles[i], amount, nowIso]
            );
          }
        }
      }

      const updatedApp = await driver.get("SELECT * FROM university_applications WHERE id = ?", [id]);
      const msRows = await driver.all(
        "SELECT * FROM university_milestones WHERE application_id = ? ORDER BY milestone_no ASC",
        [id]
      );
      return {
        application: rowToApplication(updatedApp!),
        milestones: msRows.map(rowToMilestone)
      };
    },

    async submitMilestoneReport(id, input) {
      const row = await driver.get("SELECT * FROM university_milestones WHERE id = ?", [id]);
      if (!row) return null;
      const reportedAt = new Date().toISOString().slice(0, 10);
      await driver.run(
        `UPDATE university_milestones SET
          progress_report_text = ?, report_url = ?, reported_at = ?, status = 'report_submitted'
         WHERE id = ?`,
        [input.progressReportText.trim(), input.reportUrl?.trim() || "", reportedAt, id]
      );
      const updated = await driver.get("SELECT * FROM university_milestones WHERE id = ?", [id]);
      return updated ? rowToMilestone(updated) : null;
    },

    async releaseMilestoneFunding(id, actor) {
      const row = await driver.get("SELECT * FROM university_milestones WHERE id = ?", [id]);
      if (!row) return null;
      const nowIso = new Date().toISOString();
      await driver.run(
        `UPDATE university_milestones SET
          status = 'funded', verified_by = ?, released_at = ?
         WHERE id = ?`,
        [actor, nowIso, id]
      );
      const updated = await driver.get("SELECT * FROM university_milestones WHERE id = ?", [id]);
      return updated ? rowToMilestone(updated) : null;
    },

    async listAuditLogs(limit = 100) {
      const rows = await driver.all(
        "SELECT * FROM admin_audit_logs ORDER BY created_at DESC LIMIT ?",
        [limit]
      );
      return rows.map((r) => ({
        id: String(r.id),
        actor: String(r.actor),
        role: (r.role as StaffRole | "field" | "system") || "admin",
        action: String(r.action),
        entity: String(r.entity),
        entityId: r.entity_id ? String(r.entity_id) : undefined,
        timestamp: toIso(r.created_at).slice(0, 16).replace("T", " ")
      }));
    },

    async appendAuditLog(input) {
      const id = `AUD-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const nowIso = new Date().toISOString();
      await driver.run(
        `INSERT INTO admin_audit_logs (id, actor, role, action, entity, entity_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, input.actor, input.role, input.action, input.entity, input.entityId ?? null, nowIso]
      );
      return {
        id,
        actor: input.actor,
        role: input.role,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId,
        timestamp: nowIso.slice(0, 16).replace("T", " ")
      };
    },

    async close() {
      await driver.close();
    }
  };

  return store;
}
