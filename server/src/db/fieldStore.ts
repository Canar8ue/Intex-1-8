import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import type { Pool } from "pg";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type PillarId = "education" | "basic-human-needs" | "job-creation";
export type FieldEntryType = "visit" | "people served" | "business metrics" | "story";
export type FieldTemplateType =
  | "wash_build"
  | "home_repair"
  | "p13_education"
  | "business_log"
  | "general";
export type FieldProvince = "Guadalcanal" | "Malaita" | "Western Province" | "Isabel" | "Makira";
export type ReviewStatus = "pending" | "approved" | "rejected";

export interface StoredFieldEntry {
  id: string;
  clientUuid: string;
  templateType: FieldTemplateType;
  projectOrBusiness: string;
  province: FieldProvince;
  siteName: string;
  pillar: PillarId;
  entryType: FieldEntryType;
  date: string;
  gps: string;
  peopleServed: number;
  waterSystemsBuilt: number;
  employeesCount: number;
  hoursWorked: number;
  monthlyRevenueSbd: number;
  monthlyRevenueUsd: number;
  templateData: Record<string, unknown>;
  photoLabel?: string;
  photoCompressedKb?: number;
  photoUrl?: string;
  photoAlt?: string;
  beforePhotoUrl?: string;
  photoPendingWifi: boolean;
  consentPersonName?: string;
  isMinor: boolean;
  guardianName?: string;
  consentWithdrawn: boolean;
  note: string;
  recordedBy: string;
  reviewStatus: ReviewStatus;
  reviewNote?: string;
  approvedAt?: string;
  approvedBy?: string;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface ConflictVersionSnapshot {
  editor: string;
  device: string;
  capturedAt: string;
  peopleServed: number;
  employeesCount: number;
  waterSystemsBuilt?: number;
  hoursWorked?: number;
  monthlyRevenueSbd?: number;
  monthlyRevenueUsd?: number;
  note: string;
}

export interface StoredFieldConflict {
  id: string;
  entryId: string;
  projectOrBusiness: string;
  fieldLabel: string;
  versionA: ConflictVersionSnapshot;
  versionB: ConflictVersionSnapshot;
  resolvedChoice?: "A" | "B";
  resolvedBy?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface SyncFieldEntryInput {
  clientUuid: string;
  templateType?: FieldTemplateType;
  projectOrBusiness: string;
  province: FieldProvince;
  siteName: string;
  pillar: PillarId;
  entryType: FieldEntryType;
  date: string;
  gps?: string;
  peopleServed?: number;
  waterSystemsBuilt?: number;
  employeesCount?: number;
  hoursWorked?: number;
  monthlyRevenueSbd?: number;
  monthlyRevenueUsd?: number;
  templateData?: Record<string, unknown>;
  photoLabel?: string;
  photoCompressedKb?: number;
  photoDataUrl?: string;
  photoAlt?: string;
  beforePhotoDataUrl?: string;
  photoPendingWifi?: boolean;
  consentPersonName?: string;
  isMinor?: boolean;
  guardianName?: string;
  note?: string;
  recordedBy: string;
  deviceLabel?: string;
  targetEntryId?: string;
  baseRevision?: number;
  forceConflictDemo?: boolean;
}

export interface SyncEntryResult {
  entry: StoredFieldEntry;
  deduplicated: boolean;
  conflict: StoredFieldConflict | null;
}

export interface StoredMediaAsset {
  id: string;
  entryId: string;
  slot: "primary" | "before";
  mimeType: string;
  buffer: Buffer;
  consentWithdrawn: boolean;
}

export interface StoredFieldAccount {
  id: string;
  displayName: string;
  role: "field" | "coordinator";
  defaultIsland: string;
  defaultProvince: FieldProvince;
  avatarColor: string;
  createdAt: string;
}

export interface CreateFieldAccountInput {
  displayName: string;
  pin: string;
  defaultIsland: string;
  defaultProvince: FieldProvince;
}

export interface FieldStore {
  backend: "postgres" | "sqlite";
  listEntries(): Promise<StoredFieldEntry[]>;
  listConflicts(): Promise<StoredFieldConflict[]>;
  listAccounts(): Promise<StoredFieldAccount[]>;
  verifyAccountLogin(accountId: string, pin: string): Promise<StoredFieldAccount | null>;
  createAccount(input: CreateFieldAccountInput): Promise<StoredFieldAccount>;
  syncEntry(input: SyncFieldEntryInput): Promise<SyncEntryResult>;
  attachMedia(
    entryId: string,
    slot: "primary" | "before",
    dataUrl: string,
    label?: string
  ): Promise<StoredFieldEntry | null>;
  getMedia(mediaId: string): Promise<StoredMediaAsset | null>;
  reviewEntry(
    id: string,
    status: "approved" | "rejected" | "pending",
    actor: string,
    reviewNote?: string
  ): Promise<StoredFieldEntry | null>;
  deleteEntry(id: string): Promise<boolean>;
  deleteAccount(id: string): Promise<boolean>;
  setConsentWithdrawn(
    id: string,
    withdrawn: boolean,
    actor: string
  ): Promise<StoredFieldEntry | null>;
  resolveConflict(
    conflictId: string,
    choice: "A" | "B",
    actor: string
  ): Promise<StoredFieldConflict | null>;
  close(): Promise<void>;
}

const MAX_IMAGE_BYTES = 220 * 1024;

interface ParsedImage {
  mimeType: string;
  base64: string;
  sizeBytes: number;
}

function parseImageDataUrl(raw: string): ParsedImage {
  const match = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(raw.trim());
  if (!match) {
    throw new FieldValidationError("Photo payload must be a base64 WebP, JPEG, or PNG data URL.");
  }
  const mimeType = match[1];
  const base64 = match[2];
  const buf = Buffer.from(base64, "base64");
  if (buf.byteLength === 0 || buf.byteLength > MAX_IMAGE_BYTES) {
    throw new FieldValidationError(
      `Compressed photo exceeds 220 KB limit (${Math.ceil(buf.byteLength / 1024)} KB).`
    );
  }
  return { mimeType, base64, sizeBytes: buf.byteLength };
}

export class FieldValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FieldValidationError";
  }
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

function parseJsonObj(val: unknown): Record<string, unknown> {
  if (val && typeof val === "object" && !Array.isArray(val)) return val as Record<string, unknown>;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return {};
    }
  }
  return {};
}

function rowToFieldEntry(r: Record<string, unknown>): StoredFieldEntry {
  return {
    id: String(r.id),
    clientUuid: String(r.client_uuid ?? r.id),
    templateType: (r.template_type as FieldTemplateType) || "general",
    projectOrBusiness: String(r.project_or_business),
    province: r.province as FieldProvince,
    siteName: String(r.site_name),
    pillar: r.pillar as PillarId,
    entryType: r.entry_type as FieldEntryType,
    date: String(r.entry_date),
    gps: String(r.gps || "-9.4456, 159.9729"),
    peopleServed: Number(r.people_served ?? 0),
    waterSystemsBuilt: Number(r.water_systems_built ?? 0),
    employeesCount: Number(r.employees_count ?? 0),
    hoursWorked: Number(r.hours_worked ?? 0),
    monthlyRevenueSbd: Number(r.monthly_revenue_sbd ?? 0),
    monthlyRevenueUsd: Number(r.monthly_revenue_usd ?? 0),
    templateData: parseJsonObj(r.template_data_json),
    photoLabel: r.photo_label ? String(r.photo_label) : undefined,
    photoCompressedKb: r.photo_compressed_kb != null ? Number(r.photo_compressed_kb) : undefined,
    photoUrl: r.photo_url ? String(r.photo_url) : undefined,
    photoAlt: r.photo_alt ? String(r.photo_alt) : undefined,
    beforePhotoUrl: r.before_photo_url ? String(r.before_photo_url) : undefined,
    photoPendingWifi: Boolean(r.photo_pending_wifi),
    consentPersonName: r.consent_person_name ? String(r.consent_person_name) : undefined,
    isMinor: Boolean(r.is_minor),
    guardianName: r.guardian_name ? String(r.guardian_name) : undefined,
    consentWithdrawn: Boolean(r.consent_withdrawn),
    note: String(r.note ?? ""),
    recordedBy: String(r.recorded_by),
    reviewStatus: (r.review_status as ReviewStatus) || "pending",
    reviewNote: r.review_note ? String(r.review_note) : undefined,
    approvedAt: r.approved_at
      ? toIso(r.approved_at)
      : r.review_status === "approved"
        ? toIso(r.updated_at)
        : undefined,
    approvedBy: r.approved_by ? String(r.approved_by) : undefined,
    revision: Number(r.revision ?? 1),
    createdAt: toIso(r.created_at),
    updatedAt: toIso(r.updated_at)
  };
}

function rowToConflict(r: Record<string, unknown>): StoredFieldConflict {
  return {
    id: String(r.id),
    entryId: String(r.entry_id),
    projectOrBusiness: String(r.project_or_business),
    fieldLabel: String(r.field_label),
    versionA: parseJsonObj(r.version_a_json) as unknown as ConflictVersionSnapshot,
    versionB: parseJsonObj(r.version_b_json) as unknown as ConflictVersionSnapshot,
    resolvedChoice: r.resolved_choice === "A" || r.resolved_choice === "B" ? r.resolved_choice : undefined,
    resolvedBy: r.resolved_by ? String(r.resolved_by) : undefined,
    resolvedAt: r.resolved_at ? toIso(r.resolved_at) : undefined,
    createdAt: toIso(r.created_at)
  };
}

function hashPin(pin: string): string {
  const salt = crypto.randomBytes(12).toString("hex");
  const hash = crypto.scryptSync(pin, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPin(pin: string, storedHash: string): boolean {
  const [salt, hexHash] = String(storedHash || "").split(":");
  if (!salt || !hexHash) return false;
  try {
    const derived = crypto.scryptSync(pin, salt, 32);
    const expected = Buffer.from(hexHash, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function rowToAccount(r: Record<string, unknown>): StoredFieldAccount {
  return {
    id: String(r.id),
    displayName: String(r.display_name),
    role: r.role === "coordinator" ? "coordinator" : "field",
    defaultIsland: String(r.default_island || "Honiara"),
    defaultProvince: (r.default_province as FieldProvince) || "Guadalcanal",
    avatarColor: String(r.avatar_color || "#0A5C8A"),
    createdAt: toIso(r.created_at)
  };
}

const SEED_ACCOUNTS: Array<{
  id: string;
  displayName: string;
  role: "field" | "coordinator";
  defaultIsland: string;
  defaultProvince: FieldProvince;
  avatarColor: string;
  pin: string;
}> = [
  {
    id: "ACC-MERE",
    displayName: "Mere T.",
    role: "field",
    defaultIsland: "Honiara",
    defaultProvince: "Guadalcanal",
    avatarColor: "#0E7C5B",
    pin: "1234"
  },
  {
    id: "ACC-SIONE",
    displayName: "Sione K.",
    role: "field",
    defaultIsland: "Auki",
    defaultProvince: "Malaita",
    avatarColor: "#0A5C8A",
    pin: "1234"
  },
  {
    id: "ACC-LINA",
    displayName: "Lina R.",
    role: "field",
    defaultIsland: "Kirakira",
    defaultProvince: "Makira",
    avatarColor: "#C26D10",
    pin: "1234"
  },
  {
    id: "ACC-AUSTIN",
    displayName: "David R.",
    role: "coordinator",
    defaultIsland: "Honiara",
    defaultProvince: "Guadalcanal",
    avatarColor: "#3B5B78",
    pin: "1234"
  }
];

function createSqliteDriver(dbFilePath: string): SqlDriver {
  fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  const db = new DatabaseSync(dbFilePath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  const schemaSql = `
    CREATE TABLE IF NOT EXISTS field_entries (
      id TEXT PRIMARY KEY,
      client_uuid TEXT UNIQUE,
      template_type TEXT NOT NULL DEFAULT 'general',
      project_or_business TEXT NOT NULL,
      province TEXT NOT NULL,
      site_name TEXT NOT NULL,
      pillar TEXT NOT NULL,
      entry_type TEXT NOT NULL,
      entry_date TEXT NOT NULL,
      gps TEXT NOT NULL DEFAULT '-9.4456, 159.9729',
      people_served INTEGER NOT NULL DEFAULT 0,
      water_systems_built INTEGER NOT NULL DEFAULT 0,
      employees_count INTEGER NOT NULL DEFAULT 0,
      hours_worked REAL NOT NULL DEFAULT 0,
      monthly_revenue_sbd REAL NOT NULL DEFAULT 0,
      monthly_revenue_usd REAL NOT NULL DEFAULT 0,
      template_data_json TEXT NOT NULL DEFAULT '{}',
      photo_label TEXT,
      photo_compressed_kb INTEGER,
      photo_url TEXT,
      photo_alt TEXT,
      before_photo_url TEXT,
      photo_pending_wifi INTEGER NOT NULL DEFAULT 0,
      consent_person_name TEXT,
      is_minor INTEGER NOT NULL DEFAULT 0,
      guardian_name TEXT,
      consent_withdrawn INTEGER NOT NULL DEFAULT 0,
      note TEXT NOT NULL DEFAULT '',
      recorded_by TEXT NOT NULL,
      review_status TEXT NOT NULL DEFAULT 'pending',
      review_note TEXT,
      approved_at TEXT,
      approved_by TEXT,
      revision INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_field_entries_status_created ON field_entries(review_status, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_field_entries_uuid ON field_entries(client_uuid);
    CREATE TABLE IF NOT EXISTS field_media (
      id TEXT PRIMARY KEY,
      entry_id TEXT NOT NULL REFERENCES field_entries(id) ON DELETE CASCADE,
      slot TEXT NOT NULL,
      mime_type TEXT NOT NULL DEFAULT 'image/webp',
      size_bytes INTEGER NOT NULL,
      data_base64 TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_field_media_entry ON field_media(entry_id);
    CREATE TABLE IF NOT EXISTS field_conflicts (
      id TEXT PRIMARY KEY,
      entry_id TEXT NOT NULL,
      project_or_business TEXT NOT NULL,
      field_label TEXT NOT NULL,
      version_a_json TEXT NOT NULL,
      version_b_json TEXT NOT NULL,
      resolved_choice TEXT,
      resolved_by TEXT,
      resolved_at TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_field_conflicts_entry ON field_conflicts(entry_id);
    CREATE TABLE IF NOT EXISTS field_accounts (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      pin_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'field',
      default_island TEXT NOT NULL DEFAULT 'Honiara',
      default_province TEXT NOT NULL DEFAULT 'Guadalcanal',
      avatar_color TEXT NOT NULL DEFAULT '#0A5C8A',
      created_at TEXT NOT NULL
    );
  `;

  return {
    backend: "sqlite",
    async execSchema() {
      db.exec(schemaSql);
      const cols = db.prepare("PRAGMA table_info(field_entries)").all() as Array<{ name: string }>;
      const colNames = new Set(cols.map((c) => c.name));
      if (!colNames.has("approved_at")) {
        db.exec("ALTER TABLE field_entries ADD COLUMN approved_at TEXT;");
      }
      if (!colNames.has("approved_by")) {
        db.exec("ALTER TABLE field_entries ADD COLUMN approved_by TEXT;");
      }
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
    path.resolve(__dirname, "../../migrations/002_field_operations_schema.sql"),
    path.resolve(__dirname, "../../../database/migrations/002_field_operations_schema.sql")
  ];
  const migrationPath = candidates.find((candidate) => fs.existsSync(candidate));
  return {
    backend: "postgres",
    async execSchema() {
      if (!migrationPath) {
        throw new Error(
          `PostgreSQL migration 002_field_operations_schema.sql not found. Checked: ${candidates.join(", ")}`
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

function boolParam(driver: SqlDriver, val: boolean): boolean | number {
  return driver.backend === "postgres" ? val : val ? 1 : 0;
}

const SEED_ENTRIES: Omit<StoredFieldEntry, "createdAt" | "updatedAt">[] = [
  {
    id: "FE-2026-031",
    clientUuid: "seed-fe-2026-031",
    templateType: "p13_education",
    projectOrBusiness: "School Fees & P-13 Education Support",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "education",
    entryType: "people served",
    date: "Nov 2026",
    gps: "-9.4456, 159.9729",
    peopleServed: 977,
    waterSystemsBuilt: 0,
    employeesCount: 0,
    hoursWorked: 0,
    monthlyRevenueSbd: 0,
    monthlyRevenueUsd: 0,
    templateData: { gradeBand: "Nursery–Form 7", p13Support: true },
    photoLabel: "pillar-education.webp",
    photoCompressedKb: 117,
    photoUrl: "/images/pillar-education.webp?v=8",
    photoAlt: "Solomon Islands uniformed school students with local teachers and SRCA founders Corey and Janis Lindley",
    photoPendingWifi: false,
    consentPersonName: "SR&C Education Program (Nov 2026)",
    isMinor: true,
    guardianName: "Honiara P-13 School Principal & Parent Committee (Signed Release)",
    consentWithdrawn: false,
    note: "977 students (Nursery–Form 7) supported through Church P-13 Subsidy Scholarships: fees, uniforms, books, and BYU Pathway mentoring.",
    recordedBy: "SR&C Honiara Team",
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott",
    revision: 1
  },
  {
    id: "FE-2026-034",
    clientUuid: "seed-fe-2026-034",
    templateType: "wash_build",
    projectOrBusiness: "Home WASH Stations (Water, Toilet, Shower & Sink)",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "basic-human-needs",
    entryType: "people served",
    date: "Nov 2026",
    gps: "-9.4412, 159.9618",
    peopleServed: 450,
    waterSystemsBuilt: 105,
    employeesCount: 0,
    hoursWorked: 0,
    monthlyRevenueSbd: 0,
    monthlyRevenueUsd: 0,
    templateData: { tank: true, toilet: true, shower: true, sink: true },
    photoLabel: "real-wash-station.webp",
    photoCompressedKb: 112,
    photoUrl: "/images/real-wash-station.webp?v=8",
    photoAlt: "Solomon Islander women beside a newly installed rainwater tank and concrete wash sink",
    photoPendingWifi: false,
    consentPersonName: "SR&C WASH Construction Crew",
    isMinor: false,
    consentWithdrawn: false,
    note: "105 home WASH stations (water tank, toilet, shower, sink) serving 450+ people.",
    recordedBy: "SR&C WASH Team",
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott",
    revision: 1
  },
  {
    id: "FE-2026-037",
    clientUuid: "seed-fe-2026-037",
    templateType: "home_repair",
    projectOrBusiness: "Safe Homes & Widow Food Support",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "basic-human-needs",
    entryType: "visit",
    date: "Nov 2026",
    gps: "-9.4390, 159.9585",
    peopleServed: 65,
    waterSystemsBuilt: 0,
    employeesCount: 0,
    hoursWorked: 0,
    monthlyRevenueSbd: 0,
    monthlyRevenueUsd: 0,
    templateData: { beneficiaryGroup: "Widows, elderly & single mothers", cycloneBraced: true },
    photoLabel: "real-home-repair-after.webp",
    photoCompressedKb: 88,
    photoUrl: "/images/real-home-repair-after.webp",
    photoAlt: "Completed blue elevated cyclone-safe home with covered porch and rainwater tank built by SR&C crews",
    beforePhotoUrl: "/images/real-home-repair-before.webp",
    photoPendingWifi: false,
    consentPersonName: "SR&C Home Repair & Relief Crew",
    isMinor: false,
    consentWithdrawn: false,
    note: "Regular food support for 65 widows and single mothers, plus cyclone-safe home repairs.",
    recordedBy: "SR&C Relief Society Liaison",
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott",
    revision: 1
  },
  {
    id: "FE-2026-039",
    clientUuid: "seed-fe-2026-039",
    templateType: "business_log",
    projectOrBusiness: "Honiara Local Workforce & Microloan Transition",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "job-creation",
    entryType: "business metrics",
    date: "Nov 2026",
    gps: "-9.4381, 159.9554",
    peopleServed: 110,
    waterSystemsBuilt: 0,
    employeesCount: 110,
    hoursWorked: 0,
    monthlyRevenueSbd: 0,
    monthlyRevenueUsd: 0,
    templateData: { microloansStudied: "600+" },
    photoLabel: "real-honiara-team.webp",
    photoCompressedKb: 158,
    photoUrl: "/images/real-honiara-team.webp?v=8",
    photoAlt: "Solomon Rise & Care Association Honiara office team and advisors",
    photoPendingWifi: false,
    consentPersonName: "SR&C Honiara Local Team",
    isMinor: false,
    consentWithdrawn: false,
    note: "110 local Honiara staff. After 600+ microloans, SR&C shifted to jobs first, then businesses.",
    recordedBy: "SR&C Honiara Office",
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott",
    revision: 1
  },
  {
    id: "FE-2026-041",
    clientUuid: "seed-fe-2026-041",
    templateType: "business_log",
    projectOrBusiness: "Pilot 1: Café & Shave Ice Shop",
    province: "Guadalcanal",
    siteName: "Honiara",
    pillar: "job-creation",
    entryType: "story",
    date: "Nov 2026",
    gps: "-9.4310, 159.9502",
    peopleServed: 0,
    waterSystemsBuilt: 0,
    employeesCount: 0,
    hoursWorked: 0,
    monthlyRevenueSbd: 0,
    monthlyRevenueUsd: 0,
    templateData: { stage: "Location & forecast scoping" },
    photoLabel: "real-womens-cafe-team.webp",
    photoCompressedKb: 59,
    photoUrl: "/images/real-womens-cafe-team.webp",
    photoAlt: "SR&C women's enterprise team reviewing site quotes and plans for the Honiara café and shave ice pilot",
    photoPendingWifi: false,
    consentPersonName: "SR&C Women's Enterprise Team",
    isMinor: false,
    consentWithdrawn: false,
    note: "Women-led 6-month pilot scoping high-traffic Honiara sites (Pematina Plaza or port), with rent quotes and forecasts underway.",
    recordedBy: "SR&C Women's Team",
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott",
    revision: 1
  },
  {
    id: "FE-2026-042",
    clientUuid: "seed-fe-2026-042",
    templateType: "general",
    projectOrBusiness: "Possible Pilot: Makira HER Project (World Vision)",
    province: "Makira",
    siteName: "Kirakira",
    pillar: "job-creation",
    entryType: "visit",
    date: "Nov 2026",
    gps: "-10.4544, 161.9205",
    peopleServed: 0,
    waterSystemsBuilt: 0,
    employeesCount: 0,
    hoursWorked: 0,
    monthlyRevenueSbd: 0,
    monthlyRevenueUsd: 0,
    templateData: { partner: "World Vision" },
    photoLabel: "real-small-business-classes.webp",
    photoCompressedKb: 86,
    photoUrl: "/images/real-small-business-classes.webp",
    photoAlt: "Solomon Islands women's small business class with notebooks, phones, and Janis Lindley",
    photoPendingWifi: false,
    consentPersonName: "SR&C & World Vision Scoping",
    isMinor: false,
    consentWithdrawn: false,
    note: "Proposed World Vision pilot in Makira: local women make reusable sanitary pads paired with girls' health education.",
    recordedBy: "SI Trip Report (Nov 2026)",
    reviewStatus: "approved",
    approvedAt: "2026-11-30T14:00:00.000Z",
    approvedBy: "Tanner Abbott",
    revision: 1
  },
  {
    id: "FE-2026-043",
    clientUuid: "seed-fe-2026-043",
    templateType: "wash_build",
    projectOrBusiness: "Outer-Island WASH & Home Repair Follow-Up",
    province: "Malaita",
    siteName: "Auki",
    pillar: "basic-human-needs",
    entryType: "visit",
    date: "2026-11-28",
    gps: "-8.7712, 160.7089",
    peopleServed: 24,
    waterSystemsBuilt: 3,
    employeesCount: 0,
    hoursWorked: 0,
    monthlyRevenueSbd: 0,
    monthlyRevenueUsd: 0,
    templateData: { tank: true, sink: true },
    photoLabel: "island-auki-malaita.webp",
    photoCompressedKb: 104,
    photoUrl: "/images/island-auki-malaita.webp",
    photoAlt: "Auki harbor and coastal community outreach shoreline in Malaita Province",
    photoPendingWifi: false,
    consentPersonName: "SR&C Field Crew (Demo Pending Entry)",
    isMinor: false,
    consentWithdrawn: false,
    note: "Prototype demo entry queued offline after 36 hours without signal. Ready for admin verification in Field Review.",
    recordedBy: "Malaita Field Crew",
    reviewStatus: "pending",
    revision: 1
  }
];

export async function createFieldStore(options: {
  pgPool?: Pool | null;
  sqlitePath?: string;
}): Promise<FieldStore> {
  const driver: SqlDriver = options.pgPool
    ? createPgDriver(options.pgPool)
    : createSqliteDriver(
        options.sqlitePath ?? path.resolve(__dirname, "../../data/srca-field.sqlite")
      );

  await driver.execSchema();

  const existingCountRow = await driver.get("SELECT COUNT(*) AS cnt FROM field_entries");
  const existingCount = Number(existingCountRow?.cnt ?? 0);
  if (existingCount === 0) {
    const baseMs = Date.parse("2026-11-30T12:00:00.000Z");
    for (let i = 0; i < SEED_ENTRIES.length; i += 1) {
      const item = SEED_ENTRIES[i];
      const ts = new Date(baseMs + i * 60000).toISOString();
      await driver.run(
        `INSERT INTO field_entries (
          id, client_uuid, template_type, project_or_business, province, site_name,
          pillar, entry_type, entry_date, gps, people_served, water_systems_built,
          employees_count, hours_worked, monthly_revenue_sbd, monthly_revenue_usd,
          template_data_json, photo_label, photo_compressed_kb, photo_url, photo_alt,
          before_photo_url, photo_pending_wifi, consent_person_name, is_minor,
          guardian_name, consent_withdrawn, note, recorded_by, review_status,
          review_note, approved_at, approved_by, revision, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.clientUuid,
          item.templateType,
          item.projectOrBusiness,
          item.province,
          item.siteName,
          item.pillar,
          item.entryType,
          item.date,
          item.gps,
          item.peopleServed,
          item.waterSystemsBuilt,
          item.employeesCount,
          item.hoursWorked,
          item.monthlyRevenueSbd,
          item.monthlyRevenueUsd,
          JSON.stringify(item.templateData),
          item.photoLabel ?? null,
          item.photoCompressedKb ?? null,
          item.photoUrl ?? null,
          item.photoAlt ?? null,
          item.beforePhotoUrl ?? null,
          boolParam(driver, item.photoPendingWifi),
          item.consentPersonName ?? null,
          boolParam(driver, item.isMinor),
          item.guardianName ?? null,
          boolParam(driver, item.consentWithdrawn),
          item.note,
          item.recordedBy,
          item.reviewStatus,
          item.reviewNote ?? null,
          item.approvedAt ?? null,
          item.approvedBy ?? null,
          item.revision,
          ts,
          ts
        ]
      );
    }

    await driver.run(
      `INSERT INTO field_conflicts (
        id, entry_id, project_or_business, field_label, version_a_json, version_b_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO NOTHING`,
      [
        "CNF-01",
        "FE-2026-034",
        "Home WASH Station Crew · Honiara",
        "November Home Repair & Tank Installation Count",
        JSON.stringify({
          editor: "Crew Lead A (Honiara)",
          device: "Budget Android Device",
          capturedAt: "2026-11-27 14:15 SBT",
          peopleServed: 446,
          employeesCount: 110,
          note: "Logged morning tank plumbing inspection at 104th household WASH station."
        }),
        JSON.stringify({
          editor: "Crew Lead B (Honiara)",
          device: "Budget Android Device",
          capturedAt: "2026-11-27 17:40 SBT",
          peopleServed: 450,
          employeesCount: 110,
          note: "Completed 105th WASH station sink/shower hookup and widow home roof reinforcement."
        }),
        "2026-11-28T09:00:00.000Z"
      ]
    );
  }

  const existingAccountsRow = await driver.get("SELECT COUNT(*) AS cnt FROM field_accounts");
  if (Number(existingAccountsRow?.cnt ?? 0) === 0) {
    for (const acc of SEED_ACCOUNTS) {
      await driver.run(
        `INSERT INTO field_accounts (
          id, display_name, pin_hash, role, default_island, default_province, avatar_color, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (id) DO NOTHING`,
        [
          acc.id,
          acc.displayName,
          hashPin(acc.pin),
          acc.role,
          acc.defaultIsland,
          acc.defaultProvince,
          acc.avatarColor,
          "2026-11-28T09:00:00.000Z"
        ]
      );
    }
  }

  // Self-clean legacy demo names from existing SQLite or live RDS PostgreSQL databases
  await driver.run(
    "UPDATE field_accounts SET display_name = ? WHERE id = ? AND display_name = ?",
    ["David R.", "ACC-AUSTIN", "Austin Pence"]
  );
  await driver.run(
    "DELETE FROM field_accounts WHERE id = ? OR LOWER(TRIM(display_name)) IN (?, ?) OR LOWER(display_name) LIKE ? OR LOWER(display_name) LIKE ?",
    ["ACC-DA299955", "joe mama", "joee moma", "%joe%mama%", "%joe%moma%"]
  );

  async function saveMediaAsset(
    entryId: string,
    slot: "primary" | "before",
    dataUrl: string
  ): Promise<{ id: string; url: string; kb: number }> {
    const parsed = parseImageDataUrl(dataUrl);
    const id = `MED-${crypto.randomUUID().slice(0, 12).toUpperCase()}`;
    const now = new Date().toISOString();
    await driver.run(
      `INSERT INTO field_media (id, entry_id, slot, mime_type, size_bytes, data_base64, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, entryId, slot, parsed.mimeType, parsed.sizeBytes, parsed.base64, now]
    );
    return {
      id,
      url: `/api/field/media/${id}`,
      kb: Math.max(1, Math.round(parsed.sizeBytes / 1024))
    };
  }

  return {
    backend: driver.backend,

    async listEntries() {
      const rows = await driver.all("SELECT * FROM field_entries ORDER BY created_at DESC");
      return rows.map(rowToFieldEntry);
    },

    async listConflicts() {
      const rows = await driver.all("SELECT * FROM field_conflicts ORDER BY created_at DESC");
      return rows.map(rowToConflict);
    },

    async listAccounts() {
      const rows = await driver.all("SELECT * FROM field_accounts ORDER BY created_at ASC");
      return rows.map(rowToAccount);
    },

    async verifyAccountLogin(accountId, pin) {
      const row = await driver.get("SELECT * FROM field_accounts WHERE id = ?", [accountId]);
      if (!row) return null;
      if (!verifyPin(String(pin || ""), String(row.pin_hash || ""))) {
        return null;
      }
      return rowToAccount(row);
    },

    async createAccount(input) {
      const name = String(input.displayName || "").trim();
      const pin = String(input.pin || "").trim();
      if (name.length < 2 || name.length > 60) {
        throw new FieldValidationError("Name must be 2 to 60 characters.");
      }
      if (!/^\d{4}$/.test(pin)) {
        throw new FieldValidationError("PIN must be 4 digits.");
      }
      const id = `ACC-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
      const colors = ["#0E7C5B", "#0A5C8A", "#C26D10", "#3B5B78"];
      const avatarColor = colors[name.charCodeAt(0) % colors.length];
      const nowIso = new Date().toISOString();
      await driver.run(
        `INSERT INTO field_accounts (
          id, display_name, pin_hash, role, default_island, default_province, avatar_color, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          name,
          hashPin(pin),
          "field",
          input.defaultIsland.trim() || "Honiara",
          input.defaultProvince,
          avatarColor,
          nowIso
        ]
      );
      const created = await driver.get("SELECT * FROM field_accounts WHERE id = ?", [id]);
      return rowToAccount(created!);
    },

    async syncEntry(input) {
      const clientUuid = String(input.clientUuid || "").trim();
      if (!clientUuid) {
        throw new FieldValidationError("clientUuid is required for idempotent sync.");
      }

      const hasMediaOrStory =
        Boolean(input.photoDataUrl) ||
        Boolean(input.beforePhotoDataUrl) ||
        input.entryType === "story";

      if (hasMediaOrStory && !String(input.consentPersonName || "").trim()) {
        throw new FieldValidationError(
          "Consent record (person name) is required whenever attaching a photo or story."
        );
      }
      if (input.isMinor && hasMediaOrStory && !String(input.guardianName || "").trim()) {
        throw new FieldValidationError(
          "Guardian full name is mandatory when capturing a photo or story involving a minor."
        );
      }

      // Idempotency check FIRST so airplane-mode retries never create duplicate entries or duplicate conflicts
      const existingByUuid = await driver.get("SELECT * FROM field_entries WHERE client_uuid = ?", [
        clientUuid
      ]);
      if (existingByUuid) {
        return {
          entry: rowToFieldEntry(existingByUuid),
          deduplicated: true,
          conflict: null
        };
      }

      const nowIso = new Date().toISOString();
      const sbd = Number(input.monthlyRevenueSbd ?? 0);
      const usd =
        input.monthlyRevenueUsd != null
          ? Number(input.monthlyRevenueUsd)
          : sbd > 0
            ? Number((sbd / 8.1).toFixed(2))
            : 0;

      // Conflict detection OR in-place update when editing an existing server entry
      if (input.targetEntryId) {
        const targetRow = await driver.get("SELECT * FROM field_entries WHERE id = ?", [
          input.targetEntryId
        ]);
        if (targetRow) {
          const existing = rowToFieldEntry(targetRow);
          const staleRevision =
            input.forceConflictDemo ||
            (typeof input.baseRevision === "number" && input.baseRevision < existing.revision);

          if (staleRevision) {
            // Avoid spawning duplicate conflict rows on retries of the same clientUuid
            const deterministicConflictId = `CNF-${crypto
              .createHash("sha256")
              .update(`${existing.id}:${clientUuid}`)
              .digest("hex")
              .slice(0, 8)
              .toUpperCase()}`;
            const existingConflict = await driver.get(
              "SELECT * FROM field_conflicts WHERE id = ?",
              [deterministicConflictId]
            );
            if (existingConflict) {
              return {
                entry: existing,
                deduplicated: true,
                conflict: rowToConflict(existingConflict)
              };
            }

            const versionA: ConflictVersionSnapshot = {
              editor: existing.recordedBy,
              device: "Server Latest Revision",
              capturedAt: existing.updatedAt.slice(0, 16).replace("T", " "),
              peopleServed: existing.peopleServed,
              employeesCount: existing.employeesCount,
              waterSystemsBuilt: existing.waterSystemsBuilt,
              hoursWorked: existing.hoursWorked,
              monthlyRevenueSbd: existing.monthlyRevenueSbd,
              monthlyRevenueUsd: existing.monthlyRevenueUsd,
              note: existing.note
            };
            const versionB: ConflictVersionSnapshot = {
              editor: input.recordedBy,
              device: input.deviceLabel || "Offline Android PWA",
              capturedAt: input.date,
              peopleServed: Number(input.peopleServed ?? existing.peopleServed),
              employeesCount: Number(input.employeesCount ?? existing.employeesCount),
              waterSystemsBuilt: Number(input.waterSystemsBuilt ?? existing.waterSystemsBuilt),
              hoursWorked: Number(input.hoursWorked ?? existing.hoursWorked),
              monthlyRevenueSbd: sbd,
              monthlyRevenueUsd: usd,
              note: String(input.note ?? "")
            };
            await driver.run(
              `INSERT INTO field_conflicts (
                id, entry_id, project_or_business, field_label, version_a_json, version_b_json, created_at
              ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
              [
                deterministicConflictId,
                existing.id,
                existing.projectOrBusiness,
                `Offline edit conflict (rev ${input.baseRevision ?? 0} vs server rev ${existing.revision})`,
                JSON.stringify(versionA),
                JSON.stringify(versionB),
                nowIso
              ]
            );
            const conflictRow = await driver.get("SELECT * FROM field_conflicts WHERE id = ?", [
              deterministicConflictId
            ]);
            return {
              entry: existing,
              deduplicated: false,
              conflict: conflictRow ? rowToConflict(conflictRow) : null
            };
          }

          // Non-stale edit (e.g., Field worker fixing a rejected entry): update existing row in place
          if (!input.photoPendingWifi && input.photoDataUrl) {
            parseImageDataUrl(input.photoDataUrl);
          }
          if (!input.photoPendingWifi && input.beforePhotoDataUrl) {
            parseImageDataUrl(input.beforePhotoDataUrl);
          }

          let nextPhotoUrl = existing.photoUrl ?? null;
          let nextBeforeUrl = existing.beforePhotoUrl ?? null;
          let nextKb = input.photoCompressedKb ?? existing.photoCompressedKb ?? null;

          if (!input.photoPendingWifi && input.photoDataUrl) {
            const saved = await saveMediaAsset(existing.id, "primary", input.photoDataUrl);
            nextPhotoUrl = saved.url;
            nextKb = saved.kb;
          }
          if (!input.photoPendingWifi && input.beforePhotoDataUrl) {
            const savedBefore = await saveMediaAsset(existing.id, "before", input.beforePhotoDataUrl);
            nextBeforeUrl = savedBefore.url;
          }

          const nextRev = existing.revision + 1;
          await driver.run(
            `UPDATE field_entries SET
              template_type = ?, project_or_business = ?, province = ?, site_name = ?,
              pillar = ?, entry_type = ?, entry_date = ?, gps = ?,
              people_served = ?, water_systems_built = ?, employees_count = ?, hours_worked = ?,
              monthly_revenue_sbd = ?, monthly_revenue_usd = ?, template_data_json = ?,
              photo_label = COALESCE(?, photo_label), photo_compressed_kb = ?,
              photo_url = ?, photo_alt = COALESCE(?, photo_alt), before_photo_url = ?,
              photo_pending_wifi = ?, consent_person_name = COALESCE(?, consent_person_name),
              is_minor = ?, guardian_name = COALESCE(?, guardian_name),
              note = ?, recorded_by = ?, review_status = 'pending', review_note = NULL,
              approved_at = NULL, approved_by = NULL,
              revision = ?, updated_at = ?
             WHERE id = ?`,
            [
              input.templateType ?? existing.templateType,
              input.projectOrBusiness.trim(),
              input.province,
              input.siteName.trim(),
              input.pillar,
              input.entryType,
              input.date,
              input.gps || existing.gps,
              Number(input.peopleServed ?? existing.peopleServed),
              Number(input.waterSystemsBuilt ?? existing.waterSystemsBuilt),
              Number(input.employeesCount ?? existing.employeesCount),
              Number(input.hoursWorked ?? existing.hoursWorked),
              sbd,
              usd,
              JSON.stringify(input.templateData ?? existing.templateData),
              input.photoLabel ?? null,
              nextKb,
              nextPhotoUrl,
              input.photoAlt ?? null,
              nextBeforeUrl,
              boolParam(driver, Boolean(input.photoPendingWifi)),
              input.consentPersonName?.trim() || null,
              boolParam(driver, Boolean(input.isMinor)),
              input.guardianName?.trim() || null,
              String(input.note ?? "").trim(),
              input.recordedBy.trim(),
              nextRev,
              nowIso,
              existing.id
            ]
          );
          const updatedRow = await driver.get("SELECT * FROM field_entries WHERE id = ?", [
            existing.id
          ]);
          return {
            entry: rowToFieldEntry(updatedRow!),
            deduplicated: false,
            conflict: null
          };
        }
      }

      const id = `FE-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

      // Validate inline photos up-front before inserting the entry row
      if (!input.photoPendingWifi && input.photoDataUrl) {
        parseImageDataUrl(input.photoDataUrl);
      }
      if (!input.photoPendingWifi && input.beforePhotoDataUrl) {
        parseImageDataUrl(input.beforePhotoDataUrl);
      }

      try {
        await driver.run(
          `INSERT INTO field_entries (
            id, client_uuid, template_type, project_or_business, province, site_name,
            pillar, entry_type, entry_date, gps, people_served, water_systems_built,
            employees_count, hours_worked, monthly_revenue_sbd, monthly_revenue_usd,
            template_data_json, photo_label, photo_compressed_kb, photo_url, photo_alt,
            before_photo_url, photo_pending_wifi, consent_person_name, is_minor,
            guardian_name, consent_withdrawn, note, recorded_by, review_status,
            review_note, revision, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            id,
            clientUuid,
            input.templateType ?? "general",
            input.projectOrBusiness.trim(),
            input.province,
            input.siteName.trim(),
            input.pillar,
            input.entryType,
            input.date,
            input.gps || "-9.4456, 159.9729",
            Number(input.peopleServed ?? 0),
            Number(input.waterSystemsBuilt ?? 0),
            Number(input.employeesCount ?? 0),
            Number(input.hoursWorked ?? 0),
            sbd,
            usd,
            JSON.stringify(input.templateData ?? {}),
            input.photoLabel ?? null,
            input.photoCompressedKb ?? null,
            null,
            input.photoAlt ?? `${input.projectOrBusiness} field capture`,
            null,
            boolParam(driver, Boolean(input.photoPendingWifi)),
            input.consentPersonName?.trim() || null,
            boolParam(driver, Boolean(input.isMinor)),
            input.guardianName?.trim() || null,
            boolParam(driver, false),
            String(input.note ?? "").trim(),
            input.recordedBy.trim(),
            "pending",
            null,
            1,
            nowIso,
            nowIso
          ]
        );
      } catch (err) {
        // Concurrent double-submit on the same clientUuid -> return deduplicated existing record
        const raceRow = await driver.get("SELECT * FROM field_entries WHERE client_uuid = ?", [
          clientUuid
        ]);
        if (raceRow) {
          return {
            entry: rowToFieldEntry(raceRow),
            deduplicated: true,
            conflict: null
          };
        }
        throw err;
      }

      let photoUrl: string | null = null;
      let beforePhotoUrl: string | null = null;
      let compressedKb = input.photoCompressedKb ?? null;

      try {
        if (!input.photoPendingWifi && input.photoDataUrl) {
          const saved = await saveMediaAsset(id, "primary", input.photoDataUrl);
          photoUrl = saved.url;
          compressedKb = saved.kb;
        }
        if (!input.photoPendingWifi && input.beforePhotoDataUrl) {
          const savedBefore = await saveMediaAsset(id, "before", input.beforePhotoDataUrl);
          beforePhotoUrl = savedBefore.url;
        }
      } catch (err) {
        await driver.run("DELETE FROM field_entries WHERE id = ?", [id]).catch(() => undefined);
        throw err;
      }

      if (photoUrl || beforePhotoUrl) {
        await driver.run(
          "UPDATE field_entries SET photo_url = ?, before_photo_url = ?, photo_compressed_kb = ? WHERE id = ?",
          [photoUrl, beforePhotoUrl, compressedKb, id]
        );
      }

      const created = await driver.get("SELECT * FROM field_entries WHERE id = ?", [id]);
      return {
        entry: rowToFieldEntry(created!),
        deduplicated: false,
        conflict: null
      };
    },

    async attachMedia(entryId, slot, dataUrl, label) {
      const existing = await driver.get("SELECT * FROM field_entries WHERE id = ?", [entryId]);
      if (!existing) return null;
      const entry = rowToFieldEntry(existing);
      if (entry.consentWithdrawn) {
        throw new FieldValidationError("Cannot attach media: consent has been withdrawn for this entry.");
      }
      if (!String(entry.consentPersonName || "").trim()) {
        throw new FieldValidationError(
          "Consent record (person name) is required whenever attaching a photo."
        );
      }
      if (entry.isMinor && !String(entry.guardianName || "").trim()) {
        throw new FieldValidationError(
          "Guardian full name is mandatory when attaching a photo involving a minor."
        );
      }
      const saved = await saveMediaAsset(entryId, slot, dataUrl);
      const nowIso = new Date().toISOString();
      if (slot === "before") {
        const stillWaitingPrimary = entry.photoPendingWifi && !entry.photoUrl;
        await driver.run(
          "UPDATE field_entries SET before_photo_url = ?, photo_pending_wifi = ?, updated_at = ? WHERE id = ?",
          [saved.url, boolParam(driver, stillWaitingPrimary), nowIso, entryId]
        );
      } else {
        await driver.run(
          "UPDATE field_entries SET photo_url = ?, photo_compressed_kb = ?, photo_label = COALESCE(?, photo_label), photo_pending_wifi = ?, updated_at = ? WHERE id = ?",
          [saved.url, saved.kb, label ?? null, boolParam(driver, false), nowIso, entryId]
        );
      }
      const updated = await driver.get("SELECT * FROM field_entries WHERE id = ?", [entryId]);
      return updated ? rowToFieldEntry(updated) : null;
    },

    async getMedia(mediaId) {
      const row = await driver.get(
        `SELECT m.id, m.entry_id, m.slot, m.mime_type, m.data_base64, e.consent_withdrawn
         FROM field_media m
         JOIN field_entries e ON e.id = m.entry_id
         WHERE m.id = ?`,
        [mediaId]
      );
      if (!row) return null;
      return {
        id: String(row.id),
        entryId: String(row.entry_id),
        slot: row.slot as "primary" | "before",
        mimeType: String(row.mime_type || "image/webp"),
        buffer: Buffer.from(String(row.data_base64), "base64"),
        consentWithdrawn: Boolean(row.consent_withdrawn)
      };
    },

    async reviewEntry(id, status, actor, reviewNote) {
      const existing = await driver.get("SELECT * FROM field_entries WHERE id = ?", [id]);
      if (!existing) return null;
      const nextRev = Number(existing.revision ?? 1) + 1;
      const nowIso = new Date().toISOString();
      const approvedAt = status === "approved" ? nowIso : null;
      const approvedBy = status === "approved" ? actor : null;
      await driver.run(
        `UPDATE field_entries
         SET review_status = ?, review_note = ?, approved_at = ?, approved_by = ?, revision = ?, updated_at = ?
         WHERE id = ?`,
        [status, reviewNote?.trim() || null, approvedAt, approvedBy, nextRev, nowIso, id]
      );
      const updated = await driver.get("SELECT * FROM field_entries WHERE id = ?", [id]);
      return updated ? rowToFieldEntry(updated) : null;
    },

    async setConsentWithdrawn(id, withdrawn, _actor) {
      const existing = await driver.get("SELECT * FROM field_entries WHERE id = ?", [id]);
      if (!existing) return null;
      const nextRev = Number(existing.revision ?? 1) + 1;
      const nowIso = new Date().toISOString();
      await driver.run(
        "UPDATE field_entries SET consent_withdrawn = ?, revision = ?, updated_at = ? WHERE id = ?",
        [boolParam(driver, withdrawn), nextRev, nowIso, id]
      );
      const updated = await driver.get("SELECT * FROM field_entries WHERE id = ?", [id]);
      return updated ? rowToFieldEntry(updated) : null;
    },

    async resolveConflict(conflictId, choice, actor) {
      const conflictRow = await driver.get("SELECT * FROM field_conflicts WHERE id = ?", [
        conflictId
      ]);
      if (!conflictRow) return null;
      const conflict = rowToConflict(conflictRow);
      const nowIso = new Date().toISOString();
      await driver.run(
        "UPDATE field_conflicts SET resolved_choice = ?, resolved_by = ?, resolved_at = ? WHERE id = ?",
        [choice, actor, nowIso, conflictId]
      );

      const chosen = choice === "B" ? conflict.versionB : conflict.versionA;
      const entryRow = await driver.get("SELECT * FROM field_entries WHERE id = ?", [
        conflict.entryId
      ]);
      if (entryRow && chosen) {
        const nextRev = Number(entryRow.revision ?? 1) + 1;
        await driver.run(
          `UPDATE field_entries
           SET people_served = ?, employees_count = ?,
               water_systems_built = COALESCE(?, water_systems_built),
               hours_worked = COALESCE(?, hours_worked),
               monthly_revenue_sbd = COALESCE(?, monthly_revenue_sbd),
               monthly_revenue_usd = COALESCE(?, monthly_revenue_usd),
               note = ?, revision = ?, updated_at = ?
           WHERE id = ?`,
          [
            chosen.peopleServed,
            chosen.employeesCount,
            chosen.waterSystemsBuilt ?? null,
            chosen.hoursWorked ?? null,
            chosen.monthlyRevenueSbd ?? null,
            chosen.monthlyRevenueUsd ?? null,
            chosen.note,
            nextRev,
            nowIso,
            conflict.entryId
          ]
        );
      }

      const updated = await driver.get("SELECT * FROM field_conflicts WHERE id = ?", [conflictId]);
      return updated ? rowToConflict(updated) : null;
    },

    async deleteEntry(id) {
      const existing = await driver.get("SELECT id FROM field_entries WHERE id = ?", [id]);
      if (!existing) return false;
      await driver.run("DELETE FROM field_media WHERE entry_id = ?", [id]);
      await driver.run("DELETE FROM field_conflicts WHERE entry_id = ?", [id]);
      await driver.run("DELETE FROM field_entries WHERE id = ?", [id]);
      return true;
    },

    async deleteAccount(id) {
      const existing = await driver.get("SELECT id FROM field_accounts WHERE id = ?", [id]);
      if (!existing) return false;
      await driver.run("DELETE FROM field_accounts WHERE id = ?", [id]);
      return true;
    },

    async close() {
      await driver.close();
    }
  };
}
