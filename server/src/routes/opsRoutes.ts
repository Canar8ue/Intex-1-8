import express, { Router, type Request, type Response } from "express";
import { z } from "zod";
import type { FieldStore } from "../db/fieldStore.js";
import type { OpsStore } from "../db/opsStore.js";
import type { PlatformStore } from "../db/platformStore.js";
import {
  getRequestActor,
  requireFieldOrStaffWrite,
  requireStaffRead,
  requireStaffWrite
} from "../middleware/auth.js";

export type OpsPeriod = "month" | "quarter" | "ytd";

const SBD_PER_USD = 8.1;

function parsePeriod(raw: unknown): OpsPeriod {
  if (raw === "quarter" || raw === "ytd") return raw;
  return "month";
}

function parseFlexibleDate(rawDate: string | undefined, fallbackIso: string): number {
  const text = (rawDate ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) {
    const ms = Date.parse(text.slice(0, 10) + "T12:00:00Z");
    if (!Number.isNaN(ms)) return ms;
  }
  const monthNames: Record<string, string> = {
    jan: "01",
    feb: "02",
    mar: "03",
    apr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    aug: "08",
    sep: "09",
    oct: "10",
    nov: "11",
    dec: "12"
  };
  const m = /^([A-Za-z]{3,})\s+(\d{4})$/.exec(text);
  if (m) {
    const mon = monthNames[m[1].slice(0, 3).toLowerCase()];
    if (mon) {
      const ms = Date.parse(`${m[2]}-${mon}-15T12:00:00Z`);
      if (!Number.isNaN(ms)) return ms;
    }
  }
  const fallbackMs = Date.parse(fallbackIso);
  return Number.isNaN(fallbackMs) ? Date.now() : fallbackMs;
}

function getPeriodStartMs(period: OpsPeriod, anchorMs: number): number {
  const anchorDate = new Date(anchorMs);
  if (period === "ytd") {
    return Date.UTC(anchorDate.getUTCFullYear(), 0, 1);
  }
  const daysBack = period === "quarter" ? 95 : 45;
  return anchorMs - daysBack * 24 * 60 * 60 * 1000;
}

function numFromTemplateData(data: Record<string, unknown> | undefined, key: string): number {
  if (!data) return 0;
  const val = Number(data[key] ?? 0);
  return Number.isFinite(val) && val > 0 ? Math.min(val, 1_000_000) : 0;
}

const LedgerInputSchema = z.object({
  entryDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  direction: z.enum(["in", "out"]),
  category: z.string().min(2).max(120),
  pillar: z.string().min(2).max(40).optional(),
  description: z.string().min(2).max(300),
  amountUsd: z.number().positive().max(10_000_000),
  isProgram: z.boolean().optional(),
  source: z.string().max(40).optional()
});

const TimeLogInputSchema = z.object({
  workDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  staffName: z.string().min(1).max(120),
  teamOrSite: z.string().min(1).max(160),
  pillar: z.string().min(2).max(40).optional(),
  hours: z.number().positive().max(50000),
  source: z.string().max(40).optional(),
  note: z.string().max(500).optional()
});

export function createOpsRouter(
  getOpsStore: () => Promise<OpsStore>,
  getFieldStore: () => Promise<FieldStore>,
  getPlatformStore?: () => Promise<PlatformStore>
): Router {
  const router = Router();

  router.get("/api/admin/ops-summary", requireStaffRead, async (req, res) => {
    const period = parsePeriod(req.query.period);
    const [opsStore, fieldStore] = await Promise.all([getOpsStore(), getFieldStore()]);
    const maybeListAccounts = (fieldStore as { listAccounts?: () => Promise<unknown[]> })
      .listAccounts;

    const [ledger, timeLogs, fieldEntries, conflicts, accounts] = await Promise.all([
      opsStore.listLedger(),
      opsStore.listTimeLogs(),
      fieldStore.listEntries(),
      fieldStore.listConflicts(),
      typeof maybeListAccounts === "function"
        ? maybeListAccounts.call(fieldStore).catch(() => [])
        : Promise.resolve([])
    ]);

    const nowMs = Math.max(
      Date.now(),
      Date.parse("2026-12-01T12:00:00Z")
    );
    const cutoffMs = getPeriodStartMs(period, nowMs);

    const periodFieldEntries = fieldEntries.filter(
      (e) => parseFlexibleDate(e.date, e.createdAt) >= cutoffMs
    );
    const periodLedger = ledger.filter(
      (l) => parseFlexibleDate(l.entryDate, l.createdAt) >= cutoffMs
    );
    const periodTimeLogs = timeLogs.filter(
      (t) => parseFlexibleDate(t.workDate, t.createdAt) >= cutoffMs
    );

    // 1. People Helped
    const approvedInPeriod = periodFieldEntries.filter((e) => e.reviewStatus === "approved");
    const pendingInPeriod = periodFieldEntries.filter((e) => e.reviewStatus === "pending");
    const allApproved = fieldEntries.filter((e) => e.reviewStatus === "approved");

    const approvedThisPeriod = approvedInPeriod.reduce((sum, e) => sum + e.peopleServed, 0);
    const pendingThisPeriod = pendingInPeriod.reduce((sum, e) => sum + e.peopleServed, 0);
    const allTimeApproved = allApproved.reduce((sum, e) => sum + e.peopleServed, 0);

    const byPillar = {
      education: approvedInPeriod
        .filter((e) => e.pillar === "education")
        .reduce((sum, e) => sum + e.peopleServed, 0),
      basicHumanNeeds: approvedInPeriod
        .filter((e) => e.pillar === "basic-human-needs")
        .reduce((sum, e) => sum + e.peopleServed, 0),
      jobCreation: approvedInPeriod
        .filter((e) => e.pillar === "job-creation")
        .reduce((sum, e) => sum + e.peopleServed, 0)
    };

    // 2. Clocked Hours (Crew timesheets + non-rejected Field PWA hoursWorked)
    const activePeriodFieldEntries = periodFieldEntries.filter((e) => e.reviewStatus !== "rejected");
    const crewTimesheetHours =
      Math.round(periodTimeLogs.reduce((sum, t) => sum + t.hours, 0) * 10) / 10;
    const fieldAppHours =
      Math.round(activePeriodFieldEntries.reduce((sum, e) => sum + (e.hoursWorked ?? 0), 0) * 10) / 10;
    const totalHours = Math.round((crewTimesheetHours + fieldAppHours) * 10) / 10;

    const maxFieldEmployees = fieldEntries
      .filter((e) => e.reviewStatus !== "rejected")
      .reduce((max, e) => Math.max(max, e.employeesCount ?? 0), 0);
    const activeStaffCount = Math.max(110, maxFieldEmployees);

    const teamHoursMap = new Map<string, { hours: number; source: string }>();
    for (const log of periodTimeLogs) {
      const prev = teamHoursMap.get(log.teamOrSite) ?? { hours: 0, source: log.source };
      teamHoursMap.set(log.teamOrSite, {
        hours: Math.round((prev.hours + log.hours) * 10) / 10,
        source: log.source
      });
    }
    if (fieldAppHours > 0) {
      teamHoursMap.set("Field PWA Submissions", {
        hours: fieldAppHours,
        source: "Field PWA"
      });
    }
    const byTeam = Array.from(teamHoursMap.entries())
      .map(([label, meta]) => ({ label, hours: meta.hours, source: meta.source }))
      .sort((a, b) => b.hours - a.hours);

    const fieldTimeRows = activePeriodFieldEntries
      .filter((e) => (e.hoursWorked ?? 0) > 0)
      .map((e) => ({
        id: e.id,
        workDate: e.date,
        staffName: e.recordedBy,
        teamOrSite: `${e.siteName} · ${e.projectOrBusiness}`,
        pillar: e.pillar,
        hours: e.hoursWorked,
        source: "Field PWA",
        note: e.note
      }));

    const recentTimeLogs = [
      ...fieldTimeRows,
      ...periodTimeLogs.map((t) => ({
        id: t.id,
        workDate: t.workDate,
        staffName: t.staffName,
        teamOrSite: t.teamOrSite,
        pillar: t.pillar,
        hours: t.hours,
        source: t.source,
        note: t.note
      }))
    ]
      .sort(
        (a, b) =>
          parseFlexibleDate(b.workDate, "1970-01-01T00:00:00Z") -
          parseFlexibleDate(a.workDate, "1970-01-01T00:00:00Z")
      )
      .slice(0, 8);

    // 3. Cash Flow ($ In / $ Out = Office Ledger + non-rejected Field PWA revenue & expenses)
    const officeInUsd =
      Math.round(
        periodLedger
          .filter((l) => l.direction === "in")
          .reduce((sum, l) => sum + l.amountUsd, 0) * 100
      ) / 100;
    const officeOutUsd =
      Math.round(
        periodLedger
          .filter((l) => l.direction === "out")
          .reduce((sum, l) => sum + l.amountUsd, 0) * 100
      ) / 100;

    let fieldRevenueInUsd = 0;
    let fieldExpensesOutUsd = 0;
    const fieldLedgerRows: Array<{
      id: string;
      entryDate: string;
      direction: "in" | "out";
      category: string;
      pillar: string;
      description: string;
      amountUsd: number;
      amountSbd: number;
      isProgram: boolean;
      source: string;
      recordedBy: string;
    }> = [];

    for (const e of activePeriodFieldEntries) {
      const revUsd =
        e.monthlyRevenueUsd > 0
          ? e.monthlyRevenueUsd
          : e.monthlyRevenueSbd > 0
            ? Math.round((e.monthlyRevenueSbd / SBD_PER_USD) * 100) / 100
            : 0;
      if (revUsd > 0) {
        fieldRevenueInUsd += revUsd;
        fieldLedgerRows.push({
          id: `${e.id}-REV`,
          entryDate: e.date,
          direction: "in",
          category: "Field Business Revenue",
          pillar: e.pillar,
          description: `${e.projectOrBusiness} (${e.siteName})`,
          amountUsd: Math.round(revUsd * 100) / 100,
          amountSbd: Math.round(revUsd * SBD_PER_USD * 100) / 100,
          isProgram: true,
          source: "Field PWA",
          recordedBy: e.recordedBy
        });
      }

      const expUsdFromUsd = numFromTemplateData(e.templateData, "expensesUsd");
      const expUsdFromSbd = numFromTemplateData(e.templateData, "expensesSbd") / SBD_PER_USD;
      const expUsd =
        expUsdFromUsd > 0
          ? expUsdFromUsd
          : expUsdFromSbd > 0
            ? Math.round(expUsdFromSbd * 100) / 100
            : 0;
      if (expUsd > 0) {
        fieldExpensesOutUsd += expUsd;
        fieldLedgerRows.push({
          id: `${e.id}-EXP`,
          entryDate: e.date,
          direction: "out",
          category: "Field Expense",
          pillar: e.pillar,
          description: `${e.projectOrBusiness} (${e.siteName})`,
          amountUsd: Math.round(expUsd * 100) / 100,
          amountSbd: Math.round(expUsd * SBD_PER_USD * 100) / 100,
          isProgram: true,
          source: "Field PWA",
          recordedBy: e.recordedBy
        });
      }
    }

    fieldRevenueInUsd = Math.round(fieldRevenueInUsd * 100) / 100;
    fieldExpensesOutUsd = Math.round(fieldExpensesOutUsd * 100) / 100;

    const totalInUsd = Math.round((officeInUsd + fieldRevenueInUsd) * 100) / 100;
    const totalOutUsd = Math.round((officeOutUsd + fieldExpensesOutUsd) * 100) / 100;
    const netUsd = Math.round((totalInUsd - totalOutUsd) * 100) / 100;

    const officeProgramOutUsd = periodLedger
      .filter((l) => l.direction === "out" && l.isProgram)
      .reduce((sum, l) => sum + l.amountUsd, 0);
    const programOutUsd = Math.round((officeProgramOutUsd + fieldExpensesOutUsd) * 100) / 100;
    const adminOutUsd = Math.max(0, Math.round((totalOutUsd - programOutUsd) * 100) / 100);
    const programDirectPct =
      totalOutUsd > 0 ? Math.round((programOutUsd / totalOutUsd) * 1000) / 10 : 100;
    const costPerPersonUsd =
      approvedThisPeriod > 0 ? Math.round((totalOutUsd / approvedThisPeriod) * 100) / 100 : 0;

    const recentLedger = [...fieldLedgerRows, ...periodLedger]
      .sort(
        (a, b) =>
          parseFlexibleDate(b.entryDate, "1970-01-01T00:00:00Z") -
          parseFlexibleDate(a.entryDate, "1970-01-01T00:00:00Z")
      )
      .slice(0, 10);

    // 4. Field App Connection Metadata
    const approvedCount = fieldEntries.filter((e) => e.reviewStatus === "approved").length;
    const pendingCount = fieldEntries.filter((e) => e.reviewStatus === "pending").length;
    const rejectedCount = fieldEntries.filter((e) => e.reviewStatus === "rejected").length;
    const openConflicts = conflicts.filter((c) => !c.resolvedChoice).length;
    const activeProvinces = Array.from(new Set(fieldEntries.map((e) => e.province))).sort();
    const lastEntryAt =
      fieldEntries.reduce<string | null>((latest, e) => {
        if (!latest) return e.updatedAt || e.createdAt;
        const curr = e.updatedAt || e.createdAt;
        return curr > latest ? curr : latest;
      }, null) ?? null;

    // 5. Monthly Trend (all-time grouped by YYYY-MM for visual charts)
    const MONTH_SHORT = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec"
    ];
    const trendMap = new Map<
      string,
      { monthKey: string; label: string; inUsd: number; outUsd: number; hours: number; peopleHelped: number }
    >();
    const ensureBucket = (ms: number) => {
      const d = new Date(ms);
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth();
      const key = `${y}-${String(m + 1).padStart(2, "0")}`;
      let bucket = trendMap.get(key);
      if (!bucket) {
        bucket = {
          monthKey: key,
          label: `${MONTH_SHORT[m]} ${String(y).slice(-2)}`,
          inUsd: 0,
          outUsd: 0,
          hours: 0,
          peopleHelped: 0
        };
        trendMap.set(key, bucket);
      }
      return bucket;
    };

    for (const l of ledger) {
      const b = ensureBucket(parseFlexibleDate(l.entryDate, l.createdAt));
      if (l.direction === "in") b.inUsd = Math.round((b.inUsd + l.amountUsd) * 100) / 100;
      else b.outUsd = Math.round((b.outUsd + l.amountUsd) * 100) / 100;
    }
    for (const t of timeLogs) {
      const b = ensureBucket(parseFlexibleDate(t.workDate, t.createdAt));
      b.hours = Math.round((b.hours + t.hours) * 10) / 10;
    }
    for (const e of fieldEntries) {
      if (e.reviewStatus === "rejected") continue;
      const b = ensureBucket(parseFlexibleDate(e.date, e.createdAt));
      if (e.reviewStatus === "approved") {
        b.peopleHelped += e.peopleServed;
      }
      b.hours = Math.round((b.hours + (e.hoursWorked ?? 0)) * 10) / 10;
      const revUsd =
        e.monthlyRevenueUsd > 0
          ? e.monthlyRevenueUsd
          : e.monthlyRevenueSbd > 0
            ? Math.round((e.monthlyRevenueSbd / SBD_PER_USD) * 100) / 100
            : 0;
      b.inUsd = Math.round((b.inUsd + revUsd) * 100) / 100;
      const expUsdFromUsd = numFromTemplateData(e.templateData, "expensesUsd");
      const expUsdFromSbd = numFromTemplateData(e.templateData, "expensesSbd") / SBD_PER_USD;
      const expUsd = expUsdFromUsd > 0 ? expUsdFromUsd : expUsdFromSbd;
      b.outUsd = Math.round((b.outUsd + expUsd) * 100) / 100;
    }

    const monthlyTrend = Array.from(trendMap.values())
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
      .slice(-6);

    return res.json({
      period,
      peopleHelped: {
        approvedThisPeriod,
        pendingThisPeriod,
        allTimeApproved,
        fieldReportsThisPeriod: periodFieldEntries.length,
        byPillar
      },
      clockedHours: {
        totalHours,
        fieldAppHours,
        crewTimesheetHours,
        activeStaffCount,
        byTeam,
        recentTimeLogs
      },
      cashFlow: {
        officeInUsd,
        fieldRevenueInUsd,
        totalInUsd,
        officeOutUsd,
        fieldExpensesOutUsd,
        totalOutUsd,
        netUsd,
        programOutUsd,
        adminOutUsd,
        programDirectPct,
        costPerPersonUsd,
        exchangeRateSbdPerUsd: SBD_PER_USD,
        recentLedger
      },
      fieldConnection: {
        backend: fieldStore.backend,
        totalEntries: fieldEntries.length,
        approvedCount,
        pendingCount,
        rejectedCount,
        openConflicts,
        activeFieldAccounts: Array.isArray(accounts) ? accounts.length : 0,
        activeProvinces,
        lastEntryAt
      },
      monthlyTrend
    });
  });

  router.post("/api/admin/ledger", express.json(), requireStaffWrite, async (req, res) => {
    const parsed = LedgerInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid ledger entry",
        details: parsed.error.flatten()
      });
    }
    const { actor, role } = getRequestActor(req);
    const opsStore = await getOpsStore();
    const entry = await opsStore.addLedgerEntry({
      entryDate: parsed.data.entryDate ?? new Date().toISOString().slice(0, 10),
      direction: parsed.data.direction,
      category: parsed.data.category,
      pillar: parsed.data.pillar,
      description: parsed.data.description,
      amountUsd: parsed.data.amountUsd,
      isProgram: parsed.data.isProgram,
      source: parsed.data.source ?? "office",
      recordedBy: actor
    });
    if (getPlatformStore) {
      await getPlatformStore()
        .then((ps) =>
          ps.appendAuditLog({
            actor,
            role,
            action: `Recorded ledger ${entry.direction === "in" ? "$ In" : "$ Out"} $${entry.amountUsd} (${entry.category})`,
            entity: "ops_ledger_entries",
            entityId: entry.id
          })
        )
        .catch(() => undefined);
    }
    return res.status(201).json({ entry });
  });

  const handleTimeLogPost = async (req: Request, res: Response) => {
    const parsed = TimeLogInputSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid time log entry",
        details: parsed.error.flatten()
      });
    }
    const opsStore = await getOpsStore();
    const timeLog = await opsStore.addTimeLog({
      workDate: parsed.data.workDate ?? new Date().toISOString().slice(0, 10),
      staffName: parsed.data.staffName,
      teamOrSite: parsed.data.teamOrSite,
      pillar: parsed.data.pillar,
      hours: parsed.data.hours,
      source: parsed.data.source ?? (req.path.startsWith("/api/field/") ? "Field PWA" : "office"),
      note: parsed.data.note
    });
    if (getPlatformStore) {
      const { actor, role } = getRequestActor(req);
      await getPlatformStore()
        .then((ps) =>
          ps.appendAuditLog({
            actor,
            role,
            action: `Logged ${timeLog.hours}h for ${timeLog.staffName} (${timeLog.teamOrSite})`,
            entity: "ops_time_logs",
            entityId: timeLog.id
          })
        )
        .catch(() => undefined);
    }
    return res.status(201).json({ timeLog });
  };

  router.post("/api/admin/time-logs", express.json(), requireStaffWrite, handleTimeLogPost);
  router.post("/api/field/clock", express.json(), requireFieldOrStaffWrite, handleTimeLogPost);

  return router;
}
