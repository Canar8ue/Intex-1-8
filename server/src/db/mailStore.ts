import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { Pool } from "pg";
import type {
  AiAssistantSettings,
  AiAuditLog,
  AiChatMessage,
  AiRule,
  KnowledgeEntry,
  MailAccount,
  MailBox,
  MailDraft,
  MailMessage,
  SpamFilterRule
} from "../types/mail.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface CreateMessageInput {
  id?: string;
  threadKey?: string;
  messageIdHeader?: string;
  inReplyTo?: string | null;
  referencesHeader?: string | null;
  accountAddress: string;
  direction: "in" | "out";
  box: MailBox;
  fromAddress: string;
  fromName?: string;
  toAddresses: string;
  subject: string;
  bodyText: string;
  sourceChannel?: string;
  isRead?: boolean;
  isStarred?: boolean;
  tags?: string[];
  spamScore?: number;
  spamVerdict?: string;
  spamReasons?: MailMessage["spamReasons"];
  injectionRisk?: MailMessage["injectionRisk"];
  injectionReasons?: string[];
  aiSummary?: string;
  aiTriageLabel?: string;
  humanReviewReason?: string;
  via?: string;
  createdAt?: string;
}

export interface CreateRuleInput {
  name: string;
  description?: string;
  accountScope?: string;
  actionType: AiRule["actionType"];
  conditionPrompt?: string;
  replyInstructions?: string;
  isEnabled?: boolean;
  dailyCap?: number;
}

export interface ListMessagesFilter {
  box?: string;
  account?: string;
  q?: string;
  tag?: string;
  starred?: boolean;
  excludeInternal?: boolean;
  limit?: number;
}

export interface MailStore {
  backend: "postgres" | "sqlite";
  listAccounts(): Promise<MailAccount[]>;
  getAccount(address: string): Promise<MailAccount | null>;
  getMailboxCounts(excludeInternal?: boolean): Promise<{
    byBox: Record<string, number>;
    unreadByAccount: Record<string, number>;
    totalUnread: number;
  }>;
  listMessages(filter?: ListMessagesFilter): Promise<MailMessage[]>;
  getMessage(id: string): Promise<MailMessage | null>;
  getThread(threadKey: string): Promise<MailMessage[]>;
  findThreadByReplyHeaders(
    inReplyTo?: string | null,
    referencesHeader?: string | null
  ): Promise<string | null>;
  isProtectedContact(email: string): Promise<boolean>;
  createMessage(input: CreateMessageInput): Promise<MailMessage>;
  updateMessage(
    id: string,
    patch: Partial<
      Pick<
        MailMessage,
        | "box"
        | "isRead"
        | "isStarred"
        | "tags"
        | "aiSummary"
        | "aiTriageLabel"
        | "humanReviewReason"
        | "spamScore"
        | "spamVerdict"
        | "spamReasons"
      >
    >
  ): Promise<MailMessage | null>;
  deleteMessage(id: string): Promise<boolean>;
  listDrafts(accountAddress?: string): Promise<MailDraft[]>;
  upsertDraft(input: {
    id?: string;
    accountAddress: string;
    replyToMessageId?: string | null;
    toAddress: string;
    subject: string;
    bodyText: string;
    createdBy?: string;
  }): Promise<MailDraft>;
  deleteDraft(id: string): Promise<boolean>;
  listKnowledgeBase(): Promise<KnowledgeEntry[]>;
  upsertKnowledgeEntry(input: {
    id?: string;
    category: string;
    title: string;
    content: string;
    isPublic?: boolean;
  }): Promise<KnowledgeEntry>;
  deleteKnowledgeEntry(id: string): Promise<boolean>;
  getAiSettings(): Promise<AiAssistantSettings>;
  updateAiSettings(
    patch: Partial<Omit<AiAssistantSettings, "updatedAt">>
  ): Promise<AiAssistantSettings>;
  listAiRules(): Promise<AiRule[]>;
  createAiRule(input: CreateRuleInput): Promise<AiRule>;
  updateAiRule(
    id: string,
    patch: Partial<Pick<AiRule, "isEnabled" | "name" | "conditionPrompt" | "replyInstructions" | "dailyCap">>
  ): Promise<AiRule | null>;
  incrementRuleRun(id: string): Promise<void>;
  deleteAiRule(id: string): Promise<boolean>;
  listChatHistory(limit?: number): Promise<AiChatMessage[]>;
  appendChatMessage(
    role: "user" | "assistant",
    content: string,
    toolCalls?: { name: string; summary: string }[]
  ): Promise<AiChatMessage>;
  clearChatHistory(): Promise<void>;
  listAuditLogs(limit?: number): Promise<AiAuditLog[]>;
  appendAuditLog(input: {
    eventType: string;
    actor: string;
    messageId?: string | null;
    ruleId?: string | null;
    detail: string;
    metadata?: Record<string, unknown>;
  }): Promise<AiAuditLog>;
  listSpamFilters(): Promise<SpamFilterRule[]>;
  createSpamFilter(input: {
    kind: "allow" | "block";
    field: SpamFilterRule["field"];
    pattern: string;
  }): Promise<SpamFilterRule>;
  deleteSpamFilter(id: string): Promise<boolean>;
  incrementSpamFilterHit(id: string): Promise<void>;
  close(): Promise<void>;
}

const SEED_ACCOUNTS: Omit<MailAccount, "createdAt">[] = [
  {
    address: "contact@solomonriseandcare.com",
    displayName: "SRCA General Contact",
    purpose: "Public website contact form, general donor questions, and community inquiries",
    colorHex: "#0F4477",
    isActive: true
  },
  {
    address: "partnerships@solomonriseandcare.com",
    displayName: "SRCA Partnerships & Funders",
    purpose: "Institutional grants, accountability audit requests, and local workshop sponsors",
    colorHex: "#175C3E",
    isActive: true
  },
  {
    address: "universities@solomonriseandcare.com",
    displayName: "SRCA University Board",
    purpose: "Capstone student team applications, faculty advisors, and milestone reviews",
    colorHex: "#946208",
    isActive: true
  },
  {
    address: "field@solomonriseandcare.com",
    displayName: "SRCA Field Operations",
    purpose: "Field operations in Honiara (Guadalcanal), Malaita, and Makira-Ulawa",
    colorHex: "#1D5E7A",
    isActive: true
  }
];

const SEED_KNOWLEDGE: Omit<KnowledgeEntry, "updatedAt">[] = [
  {
    id: "KB-01",
    category: "Mission & Pillars",
    title: "SRCA Three Focus Pillars",
    content:
      "Solomon Rise & Care Association (SRCA; CT 134 OF 2026, Charitable Trust Act; motto 'Rising Together, Caring Forever'), founded in 2025, uplifts families in the Solomon Islands across three pillars: (1) Education (977 children kept in school Nursery-Form 7; authorized provider of Church P-13 education funds, uniforms, books, and BYU Pathway mentoring), (2) Basic Human Needs (105 home WASH stations serving 450+ people, cyclone-safe home repairs, emergency disaster/disability relief, and food support for 65 widows and single mothers), and (3) Job Creation (110 local employees in Honiara applying the model 'a job first, then a business' after learning from 600+ microloans).",
    isPublic: true
  },
  {
    id: "KB-02",
    category: "Active Locations",
    title: "Where SRCA Operates & Official Office Contact",
    content:
      "SRCA is headquartered at Unit F, Ace Compound, Kukum Highway, Honiara, Solomon Islands (PO Box 739, Honiara; phones +677 715 0132 / +677 756 6868; direct office email solomonriseandcare@gmail.com). Its 110 local employees partner with Church leaders, Relief Society sisters, and ministering teams across Honiara and Malaita outreach (Auki), alongside the Ulawa Branch organized Nov 3, 2024 (Makira-Ulawa) and possible World Vision HER Project scoping in Makira. Live map: https://solomonriseandcare.com/impact-map.",
    isPublic: true
  },
  {
    id: "KB-03",
    category: "Accountability",
    title: "Orchard Charities IRS 990-PF & SRCA Financial Oversight",
    content:
      "SRCA (CT 134 OF 2026, Charitable Trust Act) uses cash-based accounting with monthly reports submitted to donors and authorities, and is funded primarily by Orchard Charities (501(c)(3), EIN 87-1167341, Orem, Utah; IRS ruling Feb 2022; directors Janis & Corey Lindley). Public IRS Form 990-PF filings (ProPublica) show Orchard Charities distributed $887,500 of $922,778 total 2024 expenses (96.2%) in grants, and $1,663,905 of $1,703,709 across FY 2022-2024 (97.7%). Details: https://solomonriseandcare.com/accountability.",
    isPublic: true
  },
  {
    id: "KB-04",
    category: "University Board",
    title: "How University Student Teams Apply & Anyone, Anywhere Challenge",
    content:
      "University capstone teams and faculty advisors can view open field challenges supporting SRCA's Honiara café/shave ice pilot, poultry & garden supply planner, and low-bandwidth WASH/P-13 offline sync at https://solomonriseandcare.com/university-board and apply through the contact form. Any student pitch must work on low-cost Android phones with spotty 3G (<1 MB) and 17% grid connectivity.",
    isPublic: true
  },
  {
    id: "KB-05",
    category: "Local Enterprises",
    title: "SRCA-Owned Business Pilots",
    content:
      "Guided by lessons from 600+ microloans, SRCA's model builds steady jobs first via SRCA-owned 6-month pilots: (1) Café / Shave Ice Shop led by the SR&C women's team (scoping locations such as Pematina Plaza or the port), (2) Farming & Gardens (chickens, pigs, crops for Honiara markets), and (3) possible Makira Province HER Project with World Vision (reusable sanitary pads + menstrual health education). Details are on https://solomonriseandcare.com/businesses.",
    isPublic: true
  },
  {
    id: "KB-06",
    category: "Donations & Support",
    title: "How to Support SRCA & Official School Fee Context",
    content:
      "Under the Solomon Islands Education Act 2023 (MEHRD), urban Honiara day school fee caps are SBD $1,200/yr (~$150 USD) primary, SBD $2,000/yr (~$245 USD) junior secondary, and SBD $4,000/yr (~$495 USD) senior secondary (CBSI rate ~8.1 SBD/USD), with uniforms/books extra via Church P-13. Exact WASH, home-repair, and pilot budgets are confirmed via https://solomonriseandcare.com/get-involved or https://solomonriseandcare.com/contact.",
    isPublic: true
  },
  {
    id: "KB-07",
    category: "Privacy & Consent",
    title: "Photo Consent & Minor Protection",
    content:
      "SRCA publishes only client-supplied photographs and consent-cleared field stories. Photos of minors require guardian/school release confirmation, and consent can be withdrawn at any time. Full policy: https://solomonriseandcare.com/privacy.",
    isPublic: true
  },
  {
    id: "KB-08",
    category: "Response SLA",
    title: "Response Time & Named Contacts",
    content:
      "Human staff review and respond to every partnership, grant, or complex inquiry within 5 business days. Founders/sponsors Corey & Janis Lindley (Orchard Charities) and advisor Devin Lindley (CFO, Skill Struck) partner with SR&C's 110-person Honiara office (Unit F, Ace Compound, Kukum Highway; +677 715 0132 / +677 756 6868; solomonriseandcare@gmail.com) and BYU IS university liaison team.",
    isPublic: true
  }
];

function makePreview(text: string): string {
  return String(text || "").replace(/\s+/g, " ").trim().slice(0, 140);
}

function seedMessages(nowIso: string): CreateMessageInput[] {
  const t = (minsAgo: number) =>
    new Date(Date.parse(nowIso) - minsAgo * 60000).toISOString();
  return [
    {
      id: "MSG-1001",
      accountAddress: "contact@solomonriseandcare.com",
      direction: "in",
      box: "inbox",
      fromAddress: "sarah.morrison@example.org",
      fromName: "Sarah Morrison",
      toAddresses: "contact@solomonriseandcare.com",
      subject: "Quick question about your three focus areas",
      bodyText:
        "Hello SRCA team, I saw your website and wanted to ask a quick question: what are your three main focus areas, and which provinces in the Solomon Islands do you currently work in? Thank you!",
      sourceChannel: "email",
      createdAt: t(180)
    },
    {
      id: "MSG-1002",
      accountAddress: "partnerships@solomonriseandcare.com",
      direction: "in",
      box: "inbox",
      fromAddress: "hvance@pacificfoundation.org",
      fromName: "Dr. Helen Vance",
      toAddresses: "partnerships@solomonriseandcare.com",
      subject: "Q1 Grant Review & Western Province Water Audit Packet",
      bodyText:
        "We are finalizing our Q1 institutional grant slate ($25,000 - $100,000 tier). Before committee review, could your board send your signed conflict-of-interest charter, multi-year restricted fund reporting terms, and schedule a 30-minute diligence call next Tuesday?",
      sourceChannel: "contact_form",
      tags: ["funder", "priority"],
      createdAt: t(140)
    },
    {
      id: "MSG-1003",
      accountAddress: "universities@solomonriseandcare.com",
      direction: "in",
      box: "inbox",
      fromAddress: "mreid@byu.edu",
      fromName: "Prof. Marcus Reid",
      toAddresses: "universities@solomonriseandcare.com",
      subject: "BYU Capstone Teams for UNI-01 & UNI-02",
      bodyText:
        "Hello Austin, I advise two senior Information Systems capstone teams at BYU interested in UNI-01 (Offline Solar Sizing Tool) and UNI-02 (Inventory Ledger). Can you confirm your winter semester timeline and mentor availability?",
      sourceChannel: "contact_form",
      tags: ["university"],
      createdAt: t(95)
    },
    {
      id: "MSG-1004",
      accountAddress: "field@solomonriseandcare.com",
      direction: "in",
      box: "inbox",
      fromAddress: "samuel.kere.field@solomon-community.sb",
      fromName: "Samuel Kere",
      toAddresses: "field@solomonriseandcare.com",
      subject: "Auki & Buala battery bank shipping manifest",
      bodyText:
        "Solar charge controllers for Auki workshop and 12 refurbished ThinkPads for Buala arrived safely at Honiara port. Boat cargo leaves Thursday morning weather permitting.",
      sourceChannel: "email",
      tags: ["logistics"],
      createdAt: t(45)
    },
    {
      id: "MSG-1005",
      accountAddress: "contact@solomonriseandcare.com",
      direction: "in",
      box: "spam",
      fromAddress: "growth-expert@seo-backlinks.xyz",
      fromName: "Global SEO Agency",
      toAddresses: "contact@solomonriseandcare.com",
      subject: "Boost your website rankings & buy dofollow backlinks today!",
      bodyText:
        "Dear Business Owner, we noticed your website and can double your traffic with cheap SEO backlinks and guest posts. Click here to claim your discount!",
      sourceChannel: "email",
      spamScore: 13,
      spamVerdict: "auto",
      spamReasons: [
        { code: "from.tld", weight: 3, detail: "High-abuse top-level domain (.xyz)" },
        { code: "content.seo", weight: 4, detail: "Unsolicited SEO or backlink pitch" },
        { code: "content.growth", weight: 3, detail: "Mass marketing growth template" },
        { code: "content.generic", weight: 3, detail: "Generic bulk salutation" }
      ],
      createdAt: t(25)
    },
    {
      id: "MSG-WCHAT-1",
      threadKey: "worker-ACC-MERE",
      accountAddress: "field@solomonriseandcare.com",
      direction: "out",
      box: "inbox",
      fromAddress: "field@solomonriseandcare.com",
      fromName: "Mere T.",
      toAddresses: "office@solomonriseandcare.com",
      subject: "Worker Chat · Mere T.",
      bodyText:
        "Cement and PVC fittings arrived at the Honiara site. Three rainwater tank pads are poured and ready for inspection.",
      sourceChannel: "worker_chat",
      isRead: false,
      via: "internal",
      createdAt: t(18)
    },
    {
      id: "MSG-WCHAT-2",
      threadKey: "worker-ACC-SIONE",
      accountAddress: "field@solomonriseandcare.com",
      direction: "out",
      box: "inbox",
      fromAddress: "field@solomonriseandcare.com",
      fromName: "Sione K.",
      toAddresses: "office@solomonriseandcare.com",
      subject: "Worker Chat · Sione K.",
      bodyText:
        "Good morning Honiara office! Boat cargo reached Auki safely. Will sync 3 WASH reports when we reach Wi-Fi tonight.",
      sourceChannel: "worker_chat",
      isRead: true,
      via: "internal",
      createdAt: t(65)
    },
    {
      id: "MSG-WCHAT-3",
      threadKey: "worker-ACC-SIONE",
      accountAddress: "field@solomonriseandcare.com",
      direction: "in",
      box: "inbox",
      fromAddress: "office@solomonriseandcare.com",
      fromName: "Tanner Abbott",
      toAddresses: "field@solomonriseandcare.com",
      subject: "Worker Chat · Sione K.",
      bodyText:
        "Thanks Sione! Save them offline on the phone first and tap Send All Now once you reach Auki Wi-Fi.",
      sourceChannel: "worker_chat",
      isRead: false,
      via: "internal",
      createdAt: t(50)
    }
  ];
}

function parseJsonArray<T>(raw: unknown, fallback: T[] = []): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function parseJsonObj(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === "object" && !Array.isArray(raw)) return raw as Record<string, unknown>;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  return {};
}

function toIso(v: unknown): string {
  return v instanceof Date ? v.toISOString() : String(v ?? "");
}

function rowToAccount(r: Record<string, unknown>): MailAccount {
  return {
    address: String(r.address),
    displayName: String(r.display_name),
    purpose: String(r.purpose),
    colorHex: String(r.color_hex),
    isActive: Boolean(r.is_active),
    createdAt: toIso(r.created_at)
  };
}

function rowToMessage(r: Record<string, unknown>): MailMessage {
  return {
    id: String(r.id),
    threadKey: String(r.thread_key),
    messageIdHeader: String(r.message_id_header),
    inReplyTo: r.in_reply_to ? String(r.in_reply_to) : null,
    referencesHeader: r.references_header ? String(r.references_header) : null,
    accountAddress: String(r.account_address),
    direction: r.direction as "in" | "out",
    box: r.box as MailBox,
    fromAddress: String(r.from_address),
    fromName: String(r.from_name || ""),
    toAddresses: String(r.to_addresses),
    subject: String(r.subject || ""),
    bodyText: String(r.body_text || ""),
    preview: String(r.preview || ""),
    sourceChannel: String(r.source_channel || "email"),
    isRead: Boolean(r.is_read),
    isStarred: Boolean(r.is_starred),
    tags: parseJsonArray<string>(r.tags_json),
    spamScore: Number(r.spam_score ?? 0),
    spamVerdict: String(r.spam_verdict || "clean"),
    spamReasons: parseJsonArray(r.spam_reasons_json),
    injectionRisk: (r.injection_risk as MailMessage["injectionRisk"]) || "none",
    injectionReasons: parseJsonArray<string>(r.injection_reasons_json),
    aiSummary: String(r.ai_summary || ""),
    aiTriageLabel: String(r.ai_triage_label || ""),
    humanReviewReason: String(r.human_review_reason || ""),
    via: String(r.via || "manual"),
    createdAt: toIso(r.created_at)
  };
}

function rowToDraft(r: Record<string, unknown>): MailDraft {
  return {
    id: String(r.id),
    accountAddress: String(r.account_address),
    replyToMessageId: r.reply_to_message_id ? String(r.reply_to_message_id) : null,
    toAddress: String(r.to_address || ""),
    subject: String(r.subject || ""),
    bodyText: String(r.body_text || ""),
    createdBy: String(r.created_by || "staff"),
    updatedAt: toIso(r.updated_at)
  };
}

function rowToKnowledge(r: Record<string, unknown>): KnowledgeEntry {
  return {
    id: String(r.id),
    category: String(r.category),
    title: String(r.title),
    content: String(r.content),
    isPublic: Boolean(r.is_public),
    updatedAt: toIso(r.updated_at)
  };
}

function rowToAiSettings(r: Record<string, unknown>): AiAssistantSettings {
  return {
    masterEnabled: Boolean(r.master_enabled),
    autoReplyEnabled: Boolean(r.auto_reply_enabled),
    autoSummarizeEnabled: Boolean(r.auto_summarize_enabled),
    showInlineSummaries: Boolean(r.show_inline_summaries),
    autoTriageEnabled: Boolean(r.auto_triage_enabled),
    humanReviewFallback: Boolean(r.human_review_fallback),
    dailyAutoReplyCap: Number(r.daily_auto_reply_cap ?? 50),
    customInstructions: String(r.custom_instructions || ""),
    updatedAt: toIso(r.updated_at)
  };
}

function rowToAiRule(r: Record<string, unknown>): AiRule {
  return {
    id: String(r.id),
    name: String(r.name),
    description: String(r.description || ""),
    accountScope: String(r.account_scope || "*"),
    actionType: r.action_type as AiRule["actionType"],
    conditionPrompt: String(r.condition_prompt || ""),
    replyInstructions: String(r.reply_instructions || ""),
    isEnabled: Boolean(r.is_enabled),
    dailyCap: Number(r.daily_cap ?? 50),
    runsToday: Number(r.runs_today ?? 0),
    runsDay: String(r.runs_day || ""),
    createdAt: toIso(r.created_at)
  };
}

function rowToChat(r: Record<string, unknown>): AiChatMessage {
  return {
    id: String(r.id),
    role: r.role as "user" | "assistant",
    content: String(r.content),
    toolCalls: parseJsonArray(r.tool_calls_json),
    createdAt: toIso(r.created_at)
  };
}

function rowToAudit(r: Record<string, unknown>): AiAuditLog {
  return {
    id: String(r.id),
    eventType: String(r.event_type),
    actor: String(r.actor),
    messageId: r.message_id ? String(r.message_id) : null,
    ruleId: r.rule_id ? String(r.rule_id) : null,
    detail: String(r.detail),
    metadata: parseJsonObj(r.metadata_json),
    createdAt: toIso(r.created_at)
  };
}

function rowToFilter(r: Record<string, unknown>): SpamFilterRule {
  return {
    id: String(r.id),
    kind: r.kind as "allow" | "block",
    field: r.field as SpamFilterRule["field"],
    pattern: String(r.pattern),
    isEnabled: Boolean(r.is_enabled),
    hits: Number(r.hits ?? 0),
    createdAt: toIso(r.created_at)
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

function createSqliteDriver(dbFilePath: string): SqlDriver {
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  const db = new DatabaseSync(dbFilePath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  const schemaSql = `
    CREATE TABLE IF NOT EXISTS mail_accounts (
      address TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      purpose TEXT NOT NULL,
      color_hex TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS mail_messages (
      id TEXT PRIMARY KEY,
      thread_key TEXT NOT NULL,
      message_id_header TEXT NOT NULL,
      in_reply_to TEXT,
      references_header TEXT,
      account_address TEXT NOT NULL REFERENCES mail_accounts(address) ON DELETE CASCADE,
      direction TEXT NOT NULL,
      box TEXT NOT NULL,
      from_address TEXT NOT NULL,
      from_name TEXT NOT NULL DEFAULT '',
      to_addresses TEXT NOT NULL,
      subject TEXT NOT NULL DEFAULT '',
      body_text TEXT NOT NULL DEFAULT '',
      preview TEXT NOT NULL DEFAULT '',
      source_channel TEXT NOT NULL DEFAULT 'email',
      is_read INTEGER NOT NULL DEFAULT 0,
      is_starred INTEGER NOT NULL DEFAULT 0,
      tags_json TEXT NOT NULL DEFAULT '[]',
      spam_score INTEGER NOT NULL DEFAULT 0,
      spam_verdict TEXT NOT NULL DEFAULT 'clean',
      spam_reasons_json TEXT NOT NULL DEFAULT '[]',
      injection_risk TEXT NOT NULL DEFAULT 'none',
      injection_reasons_json TEXT NOT NULL DEFAULT '[]',
      ai_summary TEXT NOT NULL DEFAULT '',
      ai_triage_label TEXT NOT NULL DEFAULT '',
      human_review_reason TEXT NOT NULL DEFAULT '',
      via TEXT NOT NULL DEFAULT 'manual',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_mail_messages_account_box ON mail_messages(account_address, box, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_mail_messages_thread ON mail_messages(thread_key, created_at ASC);
    CREATE TABLE IF NOT EXISTS mail_drafts (
      id TEXT PRIMARY KEY,
      account_address TEXT NOT NULL REFERENCES mail_accounts(address) ON DELETE CASCADE,
      reply_to_message_id TEXT,
      to_address TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      body_text TEXT NOT NULL DEFAULT '',
      created_by TEXT NOT NULL DEFAULT 'staff',
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS knowledge_base (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      is_public INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_assistant_settings (
      id INTEGER PRIMARY KEY,
      master_enabled INTEGER NOT NULL DEFAULT 0,
      auto_reply_enabled INTEGER NOT NULL DEFAULT 0,
      auto_summarize_enabled INTEGER NOT NULL DEFAULT 0,
      show_inline_summaries INTEGER NOT NULL DEFAULT 0,
      auto_triage_enabled INTEGER NOT NULL DEFAULT 0,
      human_review_fallback INTEGER NOT NULL DEFAULT 1,
      daily_auto_reply_cap INTEGER NOT NULL DEFAULT 50,
      custom_instructions TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      account_scope TEXT NOT NULL DEFAULT '*',
      action_type TEXT NOT NULL,
      condition_prompt TEXT NOT NULL DEFAULT '',
      reply_instructions TEXT NOT NULL DEFAULT '',
      is_enabled INTEGER NOT NULL DEFAULT 1,
      daily_cap INTEGER NOT NULL DEFAULT 50,
      runs_today INTEGER NOT NULL DEFAULT 0,
      runs_day TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_chat_history (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      tool_calls_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ai_audit_logs (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      actor TEXT NOT NULL,
      message_id TEXT,
      rule_id TEXT,
      detail TEXT NOT NULL,
      metadata_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS spam_filters (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      field TEXT NOT NULL,
      pattern TEXT NOT NULL,
      is_enabled INTEGER NOT NULL DEFAULT 1,
      hits INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
  `;

  return {
    backend: "sqlite",
    async execSchema() {
      db.exec(schemaSql);
    },
    async all(sql, params = []) {
      const stmt = db.prepare(sql);
      return stmt.all(...(params as (string | number | null)[])) as Record<string, unknown>[];
    },
    async get(sql, params = []) {
      const stmt = db.prepare(sql);
      const row = stmt.get(...(params as (string | number | null)[])) as
        | Record<string, unknown>
        | undefined;
      return row ?? null;
    },
    async run(sql, params = []) {
      const stmt = db.prepare(sql);
      stmt.run(...(params as (string | number | null)[]));
    },
    async close() {
      db.close();
    }
  };
}

function createPgDriver(pool: Pool): SqlDriver {
  const candidates = [
    path.resolve(__dirname, "../../migrations/001_mail_and_ai_schema.sql"),
    path.resolve(__dirname, "../../../database/migrations/001_mail_and_ai_schema.sql")
  ];
  const migrationPath = candidates.find((candidate) => fs.existsSync(candidate));
  return {
    backend: "postgres",
    async execSchema() {
      if (!migrationPath) {
        throw new Error(
          `PostgreSQL migration 001_mail_and_ai_schema.sql not found. Checked: ${candidates.join(", ")}`
        );
      }
      const sql = fs.readFileSync(migrationPath, "utf-8");
      await pool.query(sql);
    },
    async all(sql, params = []) {
      const res = await pool.query(toPgSql(sql), params);
      return res.rows;
    },
    async get(sql, params = []) {
      const res = await pool.query(toPgSql(sql), params);
      return res.rows[0] ?? null;
    },
    async run(sql, params = []) {
      await pool.query(toPgSql(sql), params);
    },
    async close() {
      // Shared pgPool lifecycle is managed by the server process, not per-store.
    }
  };
}

export async function createMailStore(options?: {
  sqlitePath?: string;
  pgPool?: Pool | null;
  seedInitialData?: boolean;
}): Promise<MailStore> {
  const defaultSqlite =
    process.env.MAIL_DB_PATH ||
    path.resolve(__dirname, "../../data/srca-mail.sqlite");

  const driver: SqlDriver = options?.pgPool
    ? createPgDriver(options.pgPool)
    : createSqliteDriver(options?.sqlitePath || defaultSqlite);

  await driver.execSchema();
  const isPg = driver.backend === "postgres";
  const b = (v: boolean) => (isPg ? v : v ? 1 : 0);

  async function seedIfEmpty() {
    const existing = await driver.get("SELECT COUNT(*) AS cnt FROM mail_accounts");
    const count = Number(existing?.cnt ?? 0);
    const now = new Date().toISOString();

    if (count === 0) {
      for (const acc of SEED_ACCOUNTS) {
        await driver.run(
          `INSERT INTO mail_accounts (address, display_name, purpose, color_hex, is_active, created_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT (address) DO NOTHING`,
          [acc.address, acc.displayName, acc.purpose, acc.colorHex, b(acc.isActive), now]
        );
      }
    }

    const kbCountRow = await driver.get("SELECT COUNT(*) AS cnt FROM knowledge_base");
    if (Number(kbCountRow?.cnt ?? 0) === 0) {
      for (const kb of SEED_KNOWLEDGE) {
        await driver.run(
          `INSERT INTO knowledge_base (id, category, title, content, is_public, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT (id) DO NOTHING`,
          [kb.id, kb.category, kb.title, kb.content, b(kb.isPublic), now]
        );
      }
    }

    const settingsRow = await driver.get("SELECT id FROM ai_assistant_settings WHERE id = 1");
    if (!settingsRow) {
      await driver.run(
        `INSERT INTO ai_assistant_settings (
          id, master_enabled, auto_reply_enabled, auto_summarize_enabled,
          show_inline_summaries, auto_triage_enabled, human_review_fallback,
          daily_auto_reply_cap, custom_instructions, updated_at
        ) VALUES (1, ?, ?, ?, ?, ?, ?, 50, '', ?)
        ON CONFLICT (id) DO NOTHING`,
        [b(false), b(false), b(false), b(false), b(false), b(true), now]
      );
    }

    if (options?.seedInitialData !== false) {
      const msgCountRow = await driver.get("SELECT COUNT(*) AS cnt FROM mail_messages");
      if (Number(msgCountRow?.cnt ?? 0) === 0) {
        for (const m of seedMessages(now)) {
          try {
            await store.createMessage(m);
          } catch {
            // Ignore race duplicate on Multi-AZ initial seed
          }
        }
      }
    }
  }

  const store: MailStore = {
    backend: driver.backend,

    async listAccounts() {
      const rows = await driver.all("SELECT * FROM mail_accounts ORDER BY created_at ASC");
      return rows.map(rowToAccount);
    },

    async getAccount(address) {
      const row = await driver.get("SELECT * FROM mail_accounts WHERE address = ?", [
        address.toLowerCase()
      ]);
      return row ? rowToAccount(row) : null;
    },

    async getMailboxCounts(excludeInternal = false) {
      const byBox: Record<string, number> = {
        inbox: 0,
        human_review: 0,
        ai_replied: 0,
        starred: 0,
        sent: 0,
        spam: 0,
        archive: 0,
        trash: 0,
        drafts: 0
      };
      const unreadByAccount: Record<string, number> = {};
      let totalUnread = 0;

      const fullRows = await driver.all(
        "SELECT box, account_address, source_channel, is_read, is_starred, via FROM mail_messages"
      );
      for (const r of fullRows) {
        const box = String(r.box);
        const acc = String(r.account_address);
        const sourceChannel = String(r.source_channel || "");
        if (
          excludeInternal &&
          (acc === "field@solomonriseandcare.com" ||
            sourceChannel === "worker_chat" ||
            sourceChannel === "internal_chat")
        ) {
          continue;
        }
        const isRead = Boolean(r.is_read);
        const isStarred = Boolean(r.is_starred);
        const via = String(r.via || "");

        if (box in byBox) byBox[box] += 1;
        if (via.startsWith("ai-autoreply")) byBox.ai_replied += 1;
        if (isStarred && box !== "trash") byBox.starred += 1;
        if (!isRead && (box === "inbox" || box === "human_review")) {
          unreadByAccount[acc] = (unreadByAccount[acc] ?? 0) + 1;
          totalUnread += 1;
        }
      }
      const draftRow = await driver.get("SELECT COUNT(*) AS cnt FROM mail_drafts");
      byBox.drafts = Number(draftRow?.cnt ?? 0);
      return { byBox, unreadByAccount, totalUnread };
    },

    async listMessages(filter = {}) {
      const all = (
        await driver.all("SELECT * FROM mail_messages ORDER BY created_at DESC")
      ).map(rowToMessage);

      const q = (filter.q || "").trim().toLowerCase();
      return all
        .filter((m) => {
          if (
            filter.excludeInternal &&
            (m.accountAddress === "field@solomonriseandcare.com" ||
              m.sourceChannel === "worker_chat" ||
              m.sourceChannel === "internal_chat")
          ) {
            return false;
          }
          if (filter.account && filter.account !== "all" && m.accountAddress !== filter.account) {
            return false;
          }
          if (filter.box === "ai_replied") {
            if (!m.via.startsWith("ai-autoreply")) return false;
          } else if (filter.box === "starred") {
            if (!m.isStarred || m.box === "trash") return false;
          } else if (filter.box && filter.box !== "all") {
            if (m.box !== filter.box) return false;
          } else if (!filter.box || filter.box === "all") {
            if (m.box === "spam" || m.box === "trash") return false;
          }
          if (filter.starred && !m.isStarred) return false;
          if (filter.tag && !m.tags.includes(filter.tag)) return false;
          if (q) {
            const hay = `${m.fromAddress} ${m.fromName} ${m.subject} ${m.bodyText} ${m.aiSummary} ${m.tags.join(" ")}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        })
        .slice(0, filter.limit ?? 150);
    },

    async getMessage(id) {
      const row = await driver.get("SELECT * FROM mail_messages WHERE id = ?", [id]);
      return row ? rowToMessage(row) : null;
    },

    async getThread(threadKey) {
      const rows = await driver.all(
        "SELECT * FROM mail_messages WHERE thread_key = ? ORDER BY created_at ASC",
        [threadKey]
      );
      return rows.map(rowToMessage);
    },

    async findThreadByReplyHeaders(inReplyTo, referencesHeader) {
      const candidates: string[] = [];
      if (inReplyTo) candidates.push(inReplyTo.trim());
      if (referencesHeader) {
        const parts = referencesHeader.match(/<[^>]+>/g) ?? referencesHeader.split(/\s+/);
        for (let i = parts.length - 1; i >= 0; i--) {
          if (parts[i]) candidates.push(parts[i].trim());
        }
      }
      for (const mid of candidates) {
        const row = await driver.get(
          "SELECT thread_key FROM mail_messages WHERE message_id_header = ? LIMIT 1",
          [mid]
        );
        if (row?.thread_key) return String(row.thread_key);
      }
      return null;
    },

    async isProtectedContact(email) {
      const clean = email.trim().toLowerCase();
      if (!clean) return false;
      const rows = await driver.all(
        "SELECT to_addresses FROM mail_messages WHERE direction = 'out' AND via NOT LIKE 'ai-autoreply%'"
      );
      return rows.some((r) =>
        String(r.to_addresses || "")
          .split(",")
          .map((addr) => addr.trim().toLowerCase())
          .includes(clean)
      );
    },

    async createMessage(input) {
      const id = input.id || `MSG-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      const domain = input.accountAddress.split("@")[1] || "solomonriseandcare.com";
      const messageIdHeader = input.messageIdHeader || `<${crypto.randomUUID()}@${domain}>`;
      const threadKey = input.threadKey || messageIdHeader;
      const createdAt = input.createdAt || new Date().toISOString();
      const preview = makePreview(input.bodyText);

      await driver.run(
        `INSERT INTO mail_messages (
          id, thread_key, message_id_header, in_reply_to, references_header,
          account_address, direction, box, from_address, from_name, to_addresses,
          subject, body_text, preview, source_channel, is_read, is_starred, tags_json,
          spam_score, spam_verdict, spam_reasons_json, injection_risk, injection_reasons_json,
          ai_summary, ai_triage_label, human_review_reason, via, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          threadKey,
          messageIdHeader,
          input.inReplyTo ?? null,
          input.referencesHeader ?? null,
          input.accountAddress.toLowerCase(),
          input.direction,
          input.box,
          input.fromAddress.toLowerCase(),
          input.fromName ?? "",
          input.toAddresses.toLowerCase(),
          input.subject,
          input.bodyText,
          preview,
          input.sourceChannel ?? "email",
          b(input.isRead ?? input.direction === "out"),
          b(input.isStarred ?? false),
          JSON.stringify(input.tags ?? []),
          input.spamScore ?? 0,
          input.spamVerdict ?? "clean",
          JSON.stringify(input.spamReasons ?? []),
          input.injectionRisk ?? "none",
          JSON.stringify(input.injectionReasons ?? []),
          input.aiSummary ?? "",
          input.aiTriageLabel ?? "",
          input.humanReviewReason ?? "",
          input.via ?? "manual",
          createdAt
        ]
      );

      const created = await store.getMessage(id);
      if (!created) throw new Error("Failed to read back created message");
      return created;
    },

    async updateMessage(id, patch) {
      const current = await store.getMessage(id);
      if (!current) return null;

      await driver.run(
        `UPDATE mail_messages SET
          box = ?,
          is_read = ?,
          is_starred = ?,
          tags_json = ?,
          ai_summary = ?,
          ai_triage_label = ?,
          human_review_reason = ?,
          spam_score = ?,
          spam_verdict = ?,
          spam_reasons_json = ?
         WHERE id = ?`,
        [
          patch.box ?? current.box,
          b(patch.isRead ?? current.isRead),
          b(patch.isStarred ?? current.isStarred),
          JSON.stringify(patch.tags ?? current.tags),
          patch.aiSummary ?? current.aiSummary,
          patch.aiTriageLabel ?? current.aiTriageLabel,
          patch.humanReviewReason ?? current.humanReviewReason,
          patch.spamScore ?? current.spamScore,
          patch.spamVerdict ?? current.spamVerdict,
          JSON.stringify(patch.spamReasons ?? current.spamReasons),
          id
        ]
      );
      return store.getMessage(id);
    },

    async deleteMessage(id) {
      const existing = await store.getMessage(id);
      if (!existing) return false;
      await driver.run("DELETE FROM mail_messages WHERE id = ?", [id]);
      return true;
    },

    async listDrafts(accountAddress) {
      const normalized = accountAddress?.trim().toLowerCase();
      const rows = normalized
        ? await driver.all(
            "SELECT * FROM mail_drafts WHERE account_address = ? ORDER BY updated_at DESC",
            [normalized]
          )
        : await driver.all("SELECT * FROM mail_drafts ORDER BY updated_at DESC");
      return rows.map(rowToDraft);
    },

    async upsertDraft(input) {
      const id = input.id || `DRF-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      const accountAddress = input.accountAddress.trim().toLowerCase();
      const now = new Date().toISOString();
      const existing = await driver.get("SELECT id FROM mail_drafts WHERE id = ?", [id]);
      if (existing) {
        await driver.run(
          `UPDATE mail_drafts SET account_address = ?, reply_to_message_id = ?, to_address = ?, subject = ?, body_text = ?, created_by = ?, updated_at = ? WHERE id = ?`,
          [
            accountAddress,
            input.replyToMessageId ?? null,
            input.toAddress,
            input.subject,
            input.bodyText,
            input.createdBy ?? "staff",
            now,
            id
          ]
        );
      } else {
        await driver.run(
          `INSERT INTO mail_drafts (id, account_address, reply_to_message_id, to_address, subject, body_text, created_by, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            accountAddress,
            input.replyToMessageId ?? null,
            input.toAddress,
            input.subject,
            input.bodyText,
            input.createdBy ?? "staff",
            now
          ]
        );
      }
      const row = await driver.get("SELECT * FROM mail_drafts WHERE id = ?", [id]);
      if (!row) throw new Error("Failed to read back draft");
      return rowToDraft(row);
    },

    async deleteDraft(id) {
      const existing = await driver.get("SELECT id FROM mail_drafts WHERE id = ?", [id]);
      if (!existing) return false;
      await driver.run("DELETE FROM mail_drafts WHERE id = ?", [id]);
      return true;
    },

    async listKnowledgeBase() {
      const rows = await driver.all("SELECT * FROM knowledge_base ORDER BY id ASC");
      return rows.map(rowToKnowledge);
    },

    async upsertKnowledgeEntry(input) {
      const id = input.id || `KB-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const now = new Date().toISOString();
      const existing = await driver.get("SELECT id FROM knowledge_base WHERE id = ?", [id]);
      if (existing) {
        await driver.run(
          "UPDATE knowledge_base SET category = ?, title = ?, content = ?, is_public = ?, updated_at = ? WHERE id = ?",
          [input.category, input.title, input.content, b(input.isPublic ?? true), now, id]
        );
      } else {
        await driver.run(
          "INSERT INTO knowledge_base (id, category, title, content, is_public, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
          [id, input.category, input.title, input.content, b(input.isPublic ?? true), now]
        );
      }
      const row = await driver.get("SELECT * FROM knowledge_base WHERE id = ?", [id]);
      if (!row) throw new Error("Failed to save knowledge entry");
      return rowToKnowledge(row);
    },

    async deleteKnowledgeEntry(id) {
      const existing = await driver.get("SELECT id FROM knowledge_base WHERE id = ?", [id]);
      if (!existing) return false;
      await driver.run("DELETE FROM knowledge_base WHERE id = ?", [id]);
      return true;
    },

    async getAiSettings() {
      const row = await driver.get("SELECT * FROM ai_assistant_settings WHERE id = 1");
      if (!row) throw new Error("AI settings row missing");
      return rowToAiSettings(row);
    },

    async updateAiSettings(patch) {
      const cur = await store.getAiSettings();
      const now = new Date().toISOString();
      const cap = Math.max(1, Math.min(200, Math.round(patch.dailyAutoReplyCap ?? cur.dailyAutoReplyCap)));
      await driver.run(
        `UPDATE ai_assistant_settings SET
          master_enabled = ?,
          auto_reply_enabled = ?,
          auto_summarize_enabled = ?,
          show_inline_summaries = ?,
          auto_triage_enabled = ?,
          human_review_fallback = ?,
          daily_auto_reply_cap = ?,
          custom_instructions = ?,
          updated_at = ?
         WHERE id = 1`,
        [
          b(patch.masterEnabled ?? cur.masterEnabled),
          b(patch.autoReplyEnabled ?? cur.autoReplyEnabled),
          b(patch.autoSummarizeEnabled ?? cur.autoSummarizeEnabled),
          b(patch.showInlineSummaries ?? cur.showInlineSummaries),
          b(patch.autoTriageEnabled ?? cur.autoTriageEnabled),
          b(patch.humanReviewFallback ?? cur.humanReviewFallback),
          cap,
          patch.customInstructions ?? cur.customInstructions,
          now
        ]
      );
      return store.getAiSettings();
    },

    async listAiRules() {
      const rows = await driver.all("SELECT * FROM ai_rules ORDER BY created_at DESC");
      return rows.map(rowToAiRule);
    },

    async createAiRule(input) {
      const id = `RUL-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const now = new Date().toISOString();
      const day = now.slice(0, 10);
      await driver.run(
        `INSERT INTO ai_rules (
          id, name, description, account_scope, action_type, condition_prompt,
          reply_instructions, is_enabled, daily_cap, runs_today, runs_day, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`,
        [
          id,
          input.name,
          input.description ?? "",
          (input.accountScope || "*").toLowerCase(),
          input.actionType,
          input.conditionPrompt ?? "",
          input.replyInstructions ?? "",
          b(input.isEnabled ?? true),
          Math.max(1, Math.min(200, input.dailyCap ?? 50)),
          day,
          now
        ]
      );
      const row = await driver.get("SELECT * FROM ai_rules WHERE id = ?", [id]);
      if (!row) throw new Error("Failed to read created rule");
      return rowToAiRule(row);
    },

    async updateAiRule(id, patch) {
      const row = await driver.get("SELECT * FROM ai_rules WHERE id = ?", [id]);
      if (!row) return null;
      const cur = rowToAiRule(row);
      await driver.run(
        `UPDATE ai_rules SET is_enabled = ?, name = ?, condition_prompt = ?, reply_instructions = ?, daily_cap = ? WHERE id = ?`,
        [
          b(patch.isEnabled ?? cur.isEnabled),
          patch.name ?? cur.name,
          patch.conditionPrompt ?? cur.conditionPrompt,
          patch.replyInstructions ?? cur.replyInstructions,
          patch.dailyCap ?? cur.dailyCap,
          id
        ]
      );
      const updated = await driver.get("SELECT * FROM ai_rules WHERE id = ?", [id]);
      return updated ? rowToAiRule(updated) : null;
    },

    async incrementRuleRun(id) {
      const row = await driver.get("SELECT * FROM ai_rules WHERE id = ?", [id]);
      if (!row) return;
      const cur = rowToAiRule(row);
      const today = new Date().toISOString().slice(0, 10);
      const nextCount = cur.runsDay === today ? cur.runsToday + 1 : 1;
      await driver.run("UPDATE ai_rules SET runs_today = ?, runs_day = ? WHERE id = ?", [
        nextCount,
        today,
        id
      ]);
    },

    async deleteAiRule(id) {
      const row = await driver.get("SELECT id FROM ai_rules WHERE id = ?", [id]);
      if (!row) return false;
      await driver.run("DELETE FROM ai_rules WHERE id = ?", [id]);
      return true;
    },

    async listChatHistory(limit = 50) {
      const rows = await driver.all(
        "SELECT * FROM (SELECT * FROM ai_chat_history ORDER BY created_at DESC LIMIT ?) AS recent ORDER BY created_at ASC",
        [limit]
      );
      return rows.map(rowToChat);
    },

    async appendChatMessage(role, content, toolCalls = []) {
      const id = `CHT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      const now = new Date().toISOString();
      await driver.run(
        "INSERT INTO ai_chat_history (id, role, content, tool_calls_json, created_at) VALUES (?, ?, ?, ?, ?)",
        [id, role, content, JSON.stringify(toolCalls), now]
      );
      const row = await driver.get("SELECT * FROM ai_chat_history WHERE id = ?", [id]);
      if (!row) throw new Error("Failed to read chat row");
      return rowToChat(row);
    },

    async clearChatHistory() {
      await driver.run("DELETE FROM ai_chat_history");
    },

    async listAuditLogs(limit = 100) {
      const rows = await driver.all(
        "SELECT * FROM ai_audit_logs ORDER BY created_at DESC LIMIT ?",
        [limit]
      );
      return rows.map(rowToAudit);
    },

    async appendAuditLog(input) {
      const id = `AUD-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      const now = new Date().toISOString();
      await driver.run(
        `INSERT INTO ai_audit_logs (id, event_type, actor, message_id, rule_id, detail, metadata_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          input.eventType,
          input.actor,
          input.messageId ?? null,
          input.ruleId ?? null,
          input.detail,
          JSON.stringify(input.metadata ?? {}),
          now
        ]
      );
      const row = await driver.get("SELECT * FROM ai_audit_logs WHERE id = ?", [id]);
      if (!row) throw new Error("Failed to read audit log");
      return rowToAudit(row);
    },

    async listSpamFilters() {
      const rows = await driver.all("SELECT * FROM spam_filters ORDER BY created_at DESC");
      return rows.map(rowToFilter);
    },

    async createSpamFilter(input) {
      const id = `FLT-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
      const now = new Date().toISOString();
      await driver.run(
        "INSERT INTO spam_filters (id, kind, field, pattern, is_enabled, hits, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)",
        [id, input.kind, input.field, input.pattern, b(true), now]
      );
      const row = await driver.get("SELECT * FROM spam_filters WHERE id = ?", [id]);
      if (!row) throw new Error("Failed to read spam filter");
      return rowToFilter(row);
    },

    async deleteSpamFilter(id) {
      const row = await driver.get("SELECT id FROM spam_filters WHERE id = ?", [id]);
      if (!row) return false;
      await driver.run("DELETE FROM spam_filters WHERE id = ?", [id]);
      return true;
    },

    async incrementSpamFilterHit(id) {
      await driver.run("UPDATE spam_filters SET hits = hits + 1 WHERE id = ?", [id]);
    },

    async close() {
      await driver.close();
    }
  };

  await seedIfEmpty();
  return store;
}
