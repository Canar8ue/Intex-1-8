import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import type { Pool } from "pg";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type LedgerDirection = "in" | "out";

export interface StoredLedgerEntry {
  id: string;
  entryDate: string;
  direction: LedgerDirection;
  category: string;
  pillar: string;
  description: string;
  amountUsd: number;
  amountSbd: number;
  isProgram: boolean;
  source: string;
  recordedBy: string;
  createdAt: string;
}

export interface StoredTimeLog {
  id: string;
  workDate: string;
  staffName: string;
  teamOrSite: string;
  pillar: string;
  hours: number;
  source: string;
  note: string;
  createdAt: string;
}

export interface CreateLedgerInput {
  entryDate: string;
  direction: LedgerDirection;
  category: string;
  pillar?: string;
  description: string;
  amountUsd: number;
  isProgram?: boolean;
  source?: string;
  recordedBy: string;
}

export interface CreateTimeLogInput {
  workDate: string;
  staffName: string;
  teamOrSite: string;
  pillar?: string;
  hours: number;
  source?: string;
  note?: string;
}

export interface OpsStore {
  backend: "postgres" | "sqlite";
  listLedger(): Promise<StoredLedgerEntry[]>;
  addLedgerEntry(input: CreateLedgerInput): Promise<StoredLedgerEntry>;
  listTimeLogs(): Promise<StoredTimeLog[]>;
  addTimeLog(input: CreateTimeLogInput): Promise<StoredTimeLog>;
  close(): Promise<void>;
}

interface SqlDriver {
  backend: "postgres" | "sqlite";
  execSchema(): Promise<void>;
  all(sql: string, params?: unknown[]): Promise<Record<string, unknown>[]>;
  get(sql: string, params?: unknown[]): Promise<Record<string, unknown> | null>;
  run(sql: string, params?: unknown[]): Promise<void>;
  close(): Promise<void>;
}

const SBD_PER_USD = 8.1;

function toPgSql(sqliteSql: string): string {
  let idx = 0;
  return sqliteSql.replace(/\?/g, () => `$${++idx}`);
}

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Date) return val.toISOString();
  return String(val);
}

function rowToLedger(r: Record<string, unknown>): StoredLedgerEntry {
  return {
    id: String(r.id),
    entryDate: String(r.entry_date),
    direction: r.direction === "in" ? "in" : "out",
    category: String(r.category),
    pillar: String(r.pillar ?? "operations"),
    description: String(r.description),
    amountUsd: Number(r.amount_usd ?? 0),
    amountSbd: Number(r.amount_sbd ?? 0),
    isProgram: Boolean(r.is_program),
    source: String(r.source ?? "office"),
    recordedBy: String(r.recorded_by),
    createdAt: toIso(r.created_at)
  };
}

function rowToTimeLog(r: Record<string, unknown>): StoredTimeLog {
  return {
    id: String(r.id),
    workDate: String(r.work_date),
    staffName: String(r.staff_name),
    teamOrSite: String(r.team_or_site),
    pillar: String(r.pillar ?? "operations"),
    hours: Number(r.hours ?? 0),
    source: String(r.source ?? "office"),
    note: String(r.note ?? ""),
    createdAt: toIso(r.created_at)
  };
}

function createSqliteDriver(dbFilePath: string): SqlDriver {
  const isMemory = dbFilePath === ":memory:";
  if (!isMemory) {
    fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });
  }
  const db = new DatabaseSync(dbFilePath);
  if (!isMemory) {
    db.exec("PRAGMA journal_mode = WAL;");
  }

  const schemaSql = `
    CREATE TABLE IF NOT EXISTS ops_ledger_entries (
      id TEXT PRIMARY KEY,
      entry_date TEXT NOT NULL,
      direction TEXT NOT NULL,
      category TEXT NOT NULL,
      pillar TEXT NOT NULL DEFAULT 'operations',
      description TEXT NOT NULL,
      amount_usd REAL NOT NULL,
      amount_sbd REAL NOT NULL,
      is_program INTEGER NOT NULL DEFAULT 1,
      source TEXT NOT NULL DEFAULT 'office',
      recorded_by TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ops_ledger_date ON ops_ledger_entries(entry_date DESC);

    CREATE TABLE IF NOT EXISTS ops_time_logs (
      id TEXT PRIMARY KEY,
      work_date TEXT NOT NULL,
      staff_name TEXT NOT NULL,
      team_or_site TEXT NOT NULL,
      pillar TEXT NOT NULL DEFAULT 'operations',
      hours REAL NOT NULL,
      source TEXT NOT NULL DEFAULT 'office',
      note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ops_time_logs_date ON ops_time_logs(work_date DESC);
  `;

  return {
    backend: "sqlite",
    async execSchema() {
      db.exec(schemaSql);
    },
    async all(sql, params = []) {
      const stmt = db.prepare(sql);
      return stmt.all(...(params as never[])) as Record<string, unknown>[];
    },
    async get(sql, params = []) {
      const stmt = db.prepare(sql);
      const row = stmt.get(...(params as never[])) as Record<string, unknown> | undefined;
      return row ?? null;
    },
    async run(sql, params = []) {
      const stmt = db.prepare(sql);
      stmt.run(...(params as never[]));
    },
    async close() {
      db.close();
    }
  };
}

function createPgDriver(pool: Pool): SqlDriver {
  const migrationCandidates = [
    path.resolve(__dirname, "../../migrations/003_ops_finance_and_hours.sql"),
    path.resolve(__dirname, "../../../database/migrations/003_ops_finance_and_hours.sql")
  ];
  const migrationPath = migrationCandidates.find((p) => fs.existsSync(p));
  const schemaSql = migrationPath
    ? fs.readFileSync(migrationPath, "utf8")
    : `
      CREATE TABLE IF NOT EXISTS ops_ledger_entries (
        id TEXT PRIMARY KEY,
        entry_date TEXT NOT NULL,
        direction TEXT NOT NULL,
        category TEXT NOT NULL,
        pillar TEXT NOT NULL DEFAULT 'operations',
        description TEXT NOT NULL,
        amount_usd NUMERIC NOT NULL,
        amount_sbd NUMERIC NOT NULL,
        is_program BOOLEAN NOT NULL DEFAULT TRUE,
        source TEXT NOT NULL DEFAULT 'office',
        recorded_by TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS ops_time_logs (
        id TEXT PRIMARY KEY,
        work_date TEXT NOT NULL,
        staff_name TEXT NOT NULL,
        team_or_site TEXT NOT NULL,
        pillar TEXT NOT NULL DEFAULT 'operations',
        hours NUMERIC NOT NULL,
        source TEXT NOT NULL DEFAULT 'office',
        note TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;

  return {
    backend: "postgres",
    async execSchema() {
      await pool.query(schemaSql);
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
      // Pool lifecycle is managed by the server process
    }
  };
}

const SEED_LEDGER: Omit<StoredLedgerEntry, "amountSbd" | "createdAt">[] = [
  // Current 30-day period (Dec / late Nov 2026)
  {
    id: "FIN-2026-101",
    entryDate: "2026-12-01",
    direction: "in",
    category: "Orchard Charities Monthly Program Tranche",
    pillar: "operations",
    description: "December Honiara payroll, WASH tanks, and P-13 school disbursements",
    amountUsd: 72000,
    isProgram: true,
    source: "office",
    recordedBy: "Devin Lindley"
  },
  {
    id: "FIN-2026-102",
    entryDate: "2026-11-28",
    direction: "in",
    category: "Individual Donor Contributions",
    pillar: "basic-human-needs",
    description: "Partner family gifts designated for rainwater tanks and widow food support",
    amountUsd: 11400,
    isProgram: true,
    source: "office",
    recordedBy: "Tanner Abbott"
  },
  {
    id: "FIN-2026-103",
    entryDate: "2026-11-26",
    direction: "in",
    category: "Honiara Café & Shave Ice Pilot Sales",
    pillar: "job-creation",
    description: "Early pop-up site test sales logged prior to permanent lease sign-off",
    amountUsd: 2450,
    isProgram: true,
    source: "office",
    recordedBy: "SR&C Women's Team"
  },
  {
    id: "FIN-2026-104",
    entryDate: "2026-11-30",
    direction: "out",
    category: "Honiara Local Payroll — 110 Staff",
    pillar: "job-creation",
    description: "Bi-weekly wages for 110 local employees across construction, school & ops",
    amountUsd: 38400,
    isProgram: true,
    source: "office",
    recordedBy: "SR&C Honiara Office"
  },
  {
    id: "FIN-2026-105",
    entryDate: "2026-11-27",
    direction: "out",
    category: "Home WASH Materials & Rainwater Tanks",
    pillar: "basic-human-needs",
    description: "Tanks, PVC plumbing, concrete pads, and fixtures for Honiara & Auki builds",
    amountUsd: 14250,
    isProgram: true,
    source: "office",
    recordedBy: "SR&C WASH Team"
  },
  {
    id: "FIN-2026-106",
    entryDate: "2026-11-24",
    direction: "out",
    category: "Church P-13 School Fees & Uniforms",
    pillar: "education",
    description: "Term tuition top-ups, textbooks, and uniforms for P-13 students",
    amountUsd: 11800,
    isProgram: true,
    source: "office",
    recordedBy: "SR&C Honiara Team"
  },
  {
    id: "FIN-2026-107",
    entryDate: "2026-11-22",
    direction: "out",
    category: "Cyclone-Safe Home Repair & Widow Food Aid",
    pillar: "basic-human-needs",
    description: "Corrugated roofing, framing timber, and monthly staples for 65 households",
    amountUsd: 6900,
    isProgram: true,
    source: "office",
    recordedBy: "SR&C Relief Liaison"
  },
  {
    id: "FIN-2026-108",
    entryDate: "2026-11-20",
    direction: "out",
    category: "Café & Farming Pilot Supplies",
    pillar: "job-creation",
    description: "Feed, chicks, and equipment deposits for Honiara agriculture & café pilots",
    amountUsd: 3850,
    isProgram: true,
    source: "office",
    recordedBy: "SR&C Agriculture Team"
  },
  {
    id: "FIN-2026-109",
    entryDate: "2026-11-25",
    direction: "out",
    category: "Honiara Office Lease, Telecom & Admin",
    pillar: "operations",
    description: "Ace Compound Unit F rent, local bank fees, and field phone credit",
    amountUsd: 2650,
    isProgram: false,
    source: "office",
    recordedBy: "SR&C Honiara Office"
  },
  // Earlier Quarter / YTD records (Oct & Sep 2026)
  {
    id: "FIN-2026-088",
    entryDate: "2026-10-15",
    direction: "in",
    category: "Orchard Charities October Program Tranche",
    pillar: "operations",
    description: "October grant transfer for Honiara operations and WASH rollout",
    amountUsd: 68500,
    isProgram: true,
    source: "office",
    recordedBy: "Devin Lindley"
  },
  {
    id: "FIN-2026-089",
    entryDate: "2026-10-18",
    direction: "out",
    category: "October Honiara Payroll & Field Programs",
    pillar: "operations",
    description: "October wages, WASH hardware, and P-13 tuition disbursements",
    amountUsd: 61200,
    isProgram: true,
    source: "office",
    recordedBy: "SR&C Honiara Office"
  },
  {
    id: "FIN-2026-072",
    entryDate: "2026-09-12",
    direction: "in",
    category: "Q3 Institutional & Foundation Grants",
    pillar: "operations",
    description: "Q3 baseline program reserve for school scholarships and WASH crews",
    amountUsd: 135000,
    isProgram: true,
    source: "office",
    recordedBy: "Corey & Janis Lindley"
  },
  {
    id: "FIN-2026-073",
    entryDate: "2026-09-20",
    direction: "out",
    category: "Q3 School, WASH & Construction Spend",
    pillar: "basic-human-needs",
    description: "Q3 rainwater tanks, structural repairs, and staff wages",
    amountUsd: 118400,
    isProgram: true,
    source: "office",
    recordedBy: "SR&C Honiara Office"
  }
];

const SEED_TIME_LOGS: Omit<StoredTimeLog, "createdAt">[] = [
  {
    id: "HRS-2026-201",
    workDate: "2026-12-01",
    staffName: "Mere T. & WASH Crew (38 staff)",
    teamOrSite: "Honiara WASH Construction Crew",
    pillar: "basic-human-needs",
    hours: 1520,
    source: "office",
    note: "Rainwater tank pads, shower plumbing, and household sink installs"
  },
  {
    id: "HRS-2026-202",
    workDate: "2026-11-30",
    staffName: "P-13 Liaison Team (24 staff)",
    teamOrSite: "P-13 Education & Mentoring Officers",
    pillar: "education",
    hours: 960,
    source: "office",
    note: "School fee checks, uniform distribution, and BYU Pathway mentoring"
  },
  {
    id: "HRS-2026-203",
    workDate: "2026-11-29",
    staffName: "Guadalcanal Repair Crew (26 staff)",
    teamOrSite: "Home Repair & Relief Society Crew",
    pillar: "basic-human-needs",
    hours: 1040,
    source: "office",
    note: "Cyclone-safe roof bracing and monthly food distribution for widows"
  },
  {
    id: "HRS-2026-204",
    workDate: "2026-11-28",
    staffName: "Women's & Agriculture Pilots (14 staff)",
    teamOrSite: "Café & Farming Pilot Crew",
    pillar: "job-creation",
    hours: 560,
    source: "office",
    note: "Pematina Plaza site quoting, poultry feed logs, and Makira HER scoping"
  },
  {
    id: "HRS-2026-205",
    workDate: "2026-11-27",
    staffName: "Ace Compound Ops (8 staff)",
    teamOrSite: "Honiara Admin & Operations Desk",
    pillar: "operations",
    hours: 320,
    source: "office",
    note: "Cash-basis bookkeeping, procurement, and donor reporting"
  },
  {
    id: "HRS-2026-160",
    workDate: "2026-10-24",
    staffName: "All Honiara Crews (110 staff)",
    teamOrSite: "October Honiara Operations Rollup",
    pillar: "operations",
    hours: 4180,
    source: "office",
    note: "Prior-month verified crew timesheets across all three pillars"
  },
  {
    id: "HRS-2026-110",
    workDate: "2026-09-20",
    staffName: "All Honiara Crews (110 staff)",
    teamOrSite: "Q3 Honiara Operations Rollup",
    pillar: "operations",
    hours: 8420,
    source: "office",
    note: "Q3 verified crew hours across Honiara and outer-island outreach"
  }
];

export async function createOpsStore(options: {
  pgPool?: Pool | null;
  sqlitePath?: string;
}): Promise<OpsStore> {
  const driver: SqlDriver = options.pgPool
    ? createPgDriver(options.pgPool)
    : createSqliteDriver(
        options.sqlitePath ?? path.resolve(__dirname, "../../data/srca-ops.sqlite")
      );

  await driver.execSchema();

  const ledgerCountRow = await driver.get("SELECT COUNT(*) AS cnt FROM ops_ledger_entries");
  if (Number(ledgerCountRow?.cnt ?? 0) === 0) {
    const nowIso = new Date().toISOString();
    for (const item of SEED_LEDGER) {
      const amountSbd = Math.round(item.amountUsd * SBD_PER_USD * 100) / 100;
      await driver.run(
        `INSERT INTO ops_ledger_entries (
          id, entry_date, direction, category, pillar, description,
          amount_usd, amount_sbd, is_program, source, recorded_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (id) DO NOTHING`,
        [
          item.id,
          item.entryDate,
          item.direction,
          item.category,
          item.pillar,
          item.description,
          item.amountUsd,
          amountSbd,
          driver.backend === "postgres" ? item.isProgram : item.isProgram ? 1 : 0,
          item.source,
          item.recordedBy,
          nowIso
        ]
      );
    }
  }

  const timeCountRow = await driver.get("SELECT COUNT(*) AS cnt FROM ops_time_logs");
  if (Number(timeCountRow?.cnt ?? 0) === 0) {
    const nowIso = new Date().toISOString();
    for (const log of SEED_TIME_LOGS) {
      await driver.run(
        `INSERT INTO ops_time_logs (
          id, work_date, staff_name, team_or_site, pillar, hours, source, note, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (id) DO NOTHING`,
        [
          log.id,
          log.workDate,
          log.staffName,
          log.teamOrSite,
          log.pillar,
          log.hours,
          log.source,
          log.note,
          nowIso
        ]
      );
    }
  }

  return {
    backend: driver.backend,

    async listLedger() {
      const rows = await driver.all(
        "SELECT * FROM ops_ledger_entries ORDER BY entry_date DESC, created_at DESC"
      );
      return rows.map(rowToLedger);
    },

    async addLedgerEntry(input) {
      const id = `FIN-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
      const nowIso = new Date().toISOString();
      const amountUsd = Math.round(input.amountUsd * 100) / 100;
      const amountSbd = Math.round(amountUsd * SBD_PER_USD * 100) / 100;
      const pillar = input.pillar ?? "operations";
      const isProgram = input.isProgram ?? true;
      const source = input.source ?? "office";

      await driver.run(
        `INSERT INTO ops_ledger_entries (
          id, entry_date, direction, category, pillar, description,
          amount_usd, amount_sbd, is_program, source, recorded_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          input.entryDate,
          input.direction,
          input.category,
          pillar,
          input.description,
          amountUsd,
          amountSbd,
          driver.backend === "postgres" ? isProgram : isProgram ? 1 : 0,
          source,
          input.recordedBy,
          nowIso
        ]
      );

      const saved = await driver.get("SELECT * FROM ops_ledger_entries WHERE id = ?", [id]);
      if (!saved) {
        throw new Error("Failed to read inserted ledger entry");
      }
      return rowToLedger(saved);
    },

    async listTimeLogs() {
      const rows = await driver.all(
        "SELECT * FROM ops_time_logs ORDER BY work_date DESC, created_at DESC"
      );
      return rows.map(rowToTimeLog);
    },

    async addTimeLog(input) {
      const id = `HRS-${new Date().getFullYear()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
      const nowIso = new Date().toISOString();
      const hours = Math.round(input.hours * 100) / 100;
      const pillar = input.pillar ?? "operations";
      const source = input.source ?? "office";
      const note = input.note ?? "";

      await driver.run(
        `INSERT INTO ops_time_logs (
          id, work_date, staff_name, team_or_site, pillar, hours, source, note, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          input.workDate,
          input.staffName,
          input.teamOrSite,
          pillar,
          hours,
          source,
          note,
          nowIso
        ]
      );

      const saved = await driver.get("SELECT * FROM ops_time_logs WHERE id = ?", [id]);
      if (!saved) {
        throw new Error("Failed to read inserted time log");
      }
      return rowToTimeLog(saved);
    },

    async close() {
      await driver.close();
    }
  };
}
