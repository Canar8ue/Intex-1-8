import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Mail,
  MessageCircle,
  Plus,
  RefreshCw,
  Users
} from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { CrmInquiry, FieldEntry, OfflineConflict } from "../../data/mockSrcaData";
import {
  CashFlowBarChart,
  MonthlyTrendPoint,
  PillarDonutChart,
  TeamHoursChart
} from "./AdminCharts";

export type OpsPeriod = "month" | "quarter" | "ytd";
type CurrencyCode = "USD" | "SBD";

export interface OpsSummaryResponse {
  period: OpsPeriod;
  peopleHelped: {
    approvedThisPeriod: number;
    pendingThisPeriod: number;
    allTimeApproved: number;
    fieldReportsThisPeriod: number;
    byPillar: {
      education: number;
      basicHumanNeeds: number;
      jobCreation: number;
    };
  };
  clockedHours: {
    totalHours: number;
    fieldAppHours: number;
    crewTimesheetHours: number;
    activeStaffCount: number;
    byTeam: { label: string; hours: number; source: string }[];
    recentTimeLogs: {
      id: string;
      workDate: string;
      staffName: string;
      teamOrSite: string;
      pillar: string;
      hours: number;
      source: string;
      note: string;
    }[];
  };
  cashFlow: {
    officeInUsd: number;
    fieldRevenueInUsd: number;
    totalInUsd: number;
    officeOutUsd: number;
    fieldExpensesOutUsd: number;
    totalOutUsd: number;
    netUsd: number;
    programOutUsd: number;
    adminOutUsd: number;
    programDirectPct: number;
    costPerPersonUsd: number;
    exchangeRateSbdPerUsd: number;
    recentLedger: {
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
    }[];
  };
  fieldConnection: {
    backend: string;
    totalEntries: number;
    approvedCount: number;
    pendingCount: number;
    rejectedCount: number;
    openConflicts: number;
    activeFieldAccounts: number;
    activeProvinces: string[];
    lastEntryAt: string | null;
  };
  monthlyTrend?: MonthlyTrendPoint[];
}

const PERIOD_LABELS: { id: OpsPeriod; label: string }[] = [
  { id: "month", label: "30 Days" },
  { id: "quarter", label: "Quarter" },
  { id: "ytd", label: "Year to Date" }
];

const GIVING_RANGE_MIDPOINTS: Record<string, number> = {
  "Under $1,000": 500,
  "$1,000 - $5,000": 3000,
  "$5,000 - $25,000": 15000,
  "$25,000 - $100,000": 62500,
  "$100,000+": 125000
};

export function estimateInquiryPipelineUsd(inquiries: CrmInquiry[]): number {
  return inquiries
    .filter((i) => i.status !== "Closed")
    .reduce((sum, i) => sum + (GIVING_RANGE_MIDPOINTS[i.givingRange ?? ""] ?? 0), 0);
}

export function buildFallbackOpsSummary(
  period: OpsPeriod,
  fieldEntries: FieldEntry[],
  conflicts: OfflineConflict[]
): OpsSummaryResponse {
  const sbdRate = 8.1;
  const approved = fieldEntries.filter((e) => e.reviewStatus === "approved");
  const pending = fieldEntries.filter((e) => e.reviewStatus === "pending");
  const rejected = fieldEntries.filter((e) => e.reviewStatus === "rejected");

  const approvedThisPeriod = approved.reduce((sum, e) => sum + e.peopleServed, 0);
  const pendingThisPeriod = pending.reduce((sum, e) => sum + e.peopleServed, 0);

  const fieldAppHours =
    Math.round(approved.reduce((sum, e) => sum + (e.hoursWorked ?? 0), 0) * 10) / 10;
  const baseHours = period === "ytd" ? 17000 : period === "quarter" ? 8580 : 4400;
  const totalHours = Math.round((baseHours + fieldAppHours) * 10) / 10;

  const baseInUsd = period === "ytd" ? 289350 : period === "quarter" ? 154350 : 85850;
  const baseOutUsd = period === "ytd" ? 257450 : period === "quarter" ? 139050 : 77850;

  const fieldRevenueInUsd =
    Math.round(
      approved.reduce((sum, e) => {
        if ((e.monthlyRevenueUsd ?? 0) > 0) return sum + (e.monthlyRevenueUsd ?? 0);
        if ((e.monthlyRevenueSbd ?? 0) > 0) return sum + (e.monthlyRevenueSbd ?? 0) / sbdRate;
        return sum;
      }, 0) * 100
    ) / 100;

  const fieldExpensesOutUsd =
    Math.round(
      approved.reduce((sum, e) => {
        const expUsd = Number(e.templateData?.expensesUsd ?? 0);
        const expSbd = Number(e.templateData?.expensesSbd ?? 0);
        if (Number.isFinite(expUsd) && expUsd > 0) return sum + expUsd;
        if (Number.isFinite(expSbd) && expSbd > 0) return sum + expSbd / sbdRate;
        return sum;
      }, 0) * 100
    ) / 100;

  const totalInUsd = Math.round((baseInUsd + fieldRevenueInUsd) * 100) / 100;
  const totalOutUsd = Math.round((baseOutUsd + fieldExpensesOutUsd) * 100) / 100;
  const netUsd = Math.round((totalInUsd - totalOutUsd) * 100) / 100;
  const adminOutUsd = 2650;
  const programOutUsd = Math.max(0, Math.round((totalOutUsd - adminOutUsd) * 100) / 100);
  const programDirectPct =
    totalOutUsd > 0 ? Math.round((programOutUsd / totalOutUsd) * 1000) / 10 : 100;
  const costPerPersonUsd =
    approvedThisPeriod > 0 ? Math.round((totalOutUsd / approvedThisPeriod) * 100) / 100 : 0;

  const byTeam = [
    { label: "Honiara WASH Construction Crew", hours: 1520, source: "office" },
    { label: "Home Repair & Relief Society Crew", hours: 1040, source: "office" },
    { label: "P-13 Education & Mentoring Officers", hours: 960, source: "office" },
    { label: "Café & Farming Pilot Crew", hours: 560, source: "office" },
    { label: "Honiara Admin & Operations Desk", hours: 320, source: "office" }
  ];
  if (fieldAppHours > 0) {
    byTeam.unshift({ label: "Field App Submissions", hours: fieldAppHours, source: "Field PWA" });
  }

  return {
    period,
    peopleHelped: {
      approvedThisPeriod,
      pendingThisPeriod,
      allTimeApproved: approvedThisPeriod,
      fieldReportsThisPeriod: fieldEntries.length,
      byPillar: {
        education: approved
          .filter((e) => e.pillar === "education")
          .reduce((sum, e) => sum + e.peopleServed, 0),
        basicHumanNeeds: approved
          .filter((e) => e.pillar === "basic-human-needs")
          .reduce((sum, e) => sum + e.peopleServed, 0),
        jobCreation: approved
          .filter((e) => e.pillar === "job-creation")
          .reduce((sum, e) => sum + e.peopleServed, 0)
      }
    },
    clockedHours: {
      totalHours,
      fieldAppHours,
      crewTimesheetHours: baseHours,
      activeStaffCount: Math.max(
        110,
        fieldEntries.reduce((max, e) => Math.max(max, e.employeesCount ?? 0), 0)
      ),
      byTeam,
      recentTimeLogs: [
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
        }
      ]
    },
    cashFlow: {
      officeInUsd: baseInUsd,
      fieldRevenueInUsd,
      totalInUsd,
      officeOutUsd: baseOutUsd,
      fieldExpensesOutUsd,
      totalOutUsd,
      netUsd,
      programOutUsd,
      adminOutUsd,
      programDirectPct,
      costPerPersonUsd,
      exchangeRateSbdPerUsd: sbdRate,
      recentLedger: [
        {
          id: "FIN-2026-101",
          entryDate: "2026-12-01",
          direction: "in",
          category: "Orchard Charities Monthly Program Tranche",
          pillar: "operations",
          description: "December Honiara payroll, WASH tanks, and P-13 school disbursements",
          amountUsd: 72000,
          amountSbd: 583200,
          isProgram: true,
          source: "office",
          recordedBy: "Devin Lindley"
        },
        {
          id: "FIN-2026-104",
          entryDate: "2026-11-30",
          direction: "out",
          category: "Honiara Local Payroll — 110 Staff",
          pillar: "job-creation",
          description: "Bi-weekly wages for 110 local employees across construction, school & ops",
          amountUsd: 38400,
          amountSbd: 311040,
          isProgram: true,
          source: "office",
          recordedBy: "SR&C Honiara Office"
        },
        {
          id: "FIN-2026-102",
          entryDate: "2026-11-28",
          direction: "in",
          category: "Individual Donor Contributions",
          pillar: "basic-human-needs",
          description: "Partner family gifts designated for rainwater tanks and widow food support",
          amountUsd: 11400,
          amountSbd: 92340,
          isProgram: true,
          source: "office",
          recordedBy: "Tanner Abbott"
        },
        {
          id: "FIN-2026-105",
          entryDate: "2026-11-27",
          direction: "out",
          category: "Home WASH Materials & Rainwater Tanks",
          pillar: "basic-human-needs",
          description: "Tanks, PVC plumbing, concrete pads, and fixtures for Honiara & Auki builds",
          amountUsd: 14250,
          amountSbd: 115425,
          isProgram: true,
          source: "office",
          recordedBy: "SR&C WASH Team"
        }
      ]
    },
    fieldConnection: {
      backend: "local-sync",
      totalEntries: fieldEntries.length,
      approvedCount: approved.length,
      pendingCount: pending.length,
      rejectedCount: rejected.length,
      openConflicts: conflicts.filter((c) => !c.resolvedChoice).length,
      activeFieldAccounts: 4,
      activeProvinces: Array.from(new Set(fieldEntries.map((e) => e.province))).sort(),
      lastEntryAt: null
    },
    monthlyTrend: [
      { monthKey: "2026-09", label: "Sep 26", inUsd: 135000, outUsd: 118400, hours: 8420, peopleHelped: 0 },
      { monthKey: "2026-10", label: "Oct 26", inUsd: 68500, outUsd: 61200, hours: 4180, peopleHelped: 0 },
      { monthKey: "2026-11", label: "Nov 26", inUsd: 13850 + fieldRevenueInUsd, outUsd: 77850 + fieldExpensesOutUsd, hours: 2880, peopleHelped: approvedThisPeriod },
      { monthKey: "2026-12", label: "Dec 26", inUsd: 72000, outUsd: 0, hours: 1520 + fieldAppHours, peopleHelped: 0 }
    ]
  };
}

function formatMoney(usd: number, currency: CurrencyCode, rate = 8.1): string {
  const value = currency === "SBD" ? Math.round(usd * rate) : Math.round(usd);
  const absFormatted = Math.abs(value).toLocaleString();
  const prefix = value < 0 ? "-" : "";
  return currency === "SBD" ? `${prefix}SBD $${absFormatted}` : `${prefix}$${absFormatted}`;
}

export function BusinessStatsSection({ compact = false }: { compact?: boolean }) {
  const {
    role,
    fieldEntries,
    conflicts,
    inquiries,
    lastSyncedAt,
    refreshFieldEntries
  } = usePrototype();

  const [period, setPeriod] = useState<OpsPeriod>("month");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [summary, setSummary] = useState<OpsSummaryResponse>(() =>
    buildFallbackOpsSummary("month", fieldEntries, conflicts)
  );
  const [unreadWorkerChats, setUnreadWorkerChats] = useState(0);
  const [unreadEmails, setUnreadEmails] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showLedger, setShowLedger] = useState(false);

  // Quick-entry forms
  const [activeForm, setActiveForm] = useState<"ledger" | "hours" | null>(null);
  const [ledgerDir, setLedgerDir] = useState<"in" | "out">("in");
  const [ledgerCategory, setLedgerCategory] = useState("");
  const [ledgerAmountUsd, setLedgerAmountUsd] = useState("500");
  const [ledgerDesc, setLedgerDesc] = useState("");
  const [ledgerIsProgram, setLedgerIsProgram] = useState(true);

  const [timeStaff, setTimeStaff] = useState("Mere T.");
  const [timeTeam, setTimeTeam] = useState("Honiara WASH Construction Crew");
  const [timeHours, setTimeHours] = useState("8");
  const [timeNote, setTimeNote] = useState("");
  const [formBusy, setFormBusy] = useState(false);
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const approvedCount = fieldEntries.filter((e) => e.reviewStatus === "approved").length;

  useEffect(() => {
    if (role === "viewer" && activeForm !== null) {
      setActiveForm(null);
    }
  }, [role, activeForm]);

  const fetchOpsSummary = useCallback(
    async (targetPeriod: OpsPeriod) => {
      setLoading(true);
      try {
        const [opsRes, chatRes, mailRes] = await Promise.all([
          fetch(`/api/admin/ops-summary?period=${targetPeriod}`, { credentials: "include" }),
          fetch("/api/workers/messages", { credentials: "include" }).catch(() => null),
          fetch("/api/mail/accounts?excludeInternal=1", { credentials: "include" }).catch(() => null)
        ]);
        if (chatRes?.ok) {
          const cd = (await chatRes.json()) as { unreadForAdmin?: number };
          setUnreadWorkerChats(Number(cd.unreadForAdmin ?? 0));
        }
        if (mailRes?.ok) {
          const md = (await mailRes.json()) as { counts?: { totalUnread?: number } };
          setUnreadEmails(Number(md.counts?.totalUnread ?? 0));
        }
        if (opsRes.ok) {
          const data = (await opsRes.json()) as OpsSummaryResponse;
          setSummary(data);
          return;
        }
      } catch {
        // Fallback when offline or in unit tests
      } finally {
        setLoading(false);
      }
      setSummary(buildFallbackOpsSummary(targetPeriod, fieldEntries, conflicts));
    },
    [fieldEntries, conflicts]
  );

  useEffect(() => {
    fetchOpsSummary(period);
  }, [period, fieldEntries.length, approvedCount, lastSyncedAt, fetchOpsSummary]);

  const handleRefresh = async () => {
    await refreshFieldEntries();
    await fetchOpsSummary(period);
  };

  const handleLedgerSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (role === "viewer") return;
    const amount = Number(ledgerAmountUsd);
    if (!ledgerCategory.trim() || !ledgerDesc.trim() || !Number.isFinite(amount) || amount <= 0) {
      return;
    }
    setFormBusy(true);
    setFormNotice(null);
    try {
      const resp = await fetch("/api/admin/ledger", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-srca-role": role,
          "x-srca-actor": role === "editor" ? "Austin Pence" : "Tanner Abbott"
        },
        body: JSON.stringify({
          direction: ledgerDir,
          category: ledgerCategory.trim(),
          description: ledgerDesc.trim(),
          amountUsd: amount,
          isProgram: ledgerIsProgram
        })
      });
      if (!resp.ok) {
        const d = (await resp.json().catch(() => ({}))) as { error?: string };
        setFormNotice(d.error || "Could not record entry.");
        return;
      }
      setLedgerCategory("");
      setLedgerDesc("");
      setActiveForm(null);
      setFormNotice(`Recorded $${amount.toLocaleString()} ${ledgerDir === "in" ? "in" : "out"}.`);
      await fetchOpsSummary(period);
    } catch {
      setFormNotice("Network error saving entry.");
    } finally {
      setFormBusy(false);
    }
  };

  const handleTimeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (role === "viewer") return;
    const hrs = Number(timeHours);
    if (!timeStaff.trim() || !timeTeam.trim() || !Number.isFinite(hrs) || hrs <= 0) {
      return;
    }
    setFormBusy(true);
    setFormNotice(null);
    try {
      const resp = await fetch("/api/admin/time-logs", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-srca-role": role
        },
        body: JSON.stringify({
          staffName: timeStaff.trim(),
          teamOrSite: timeTeam.trim(),
          hours: hrs,
          note: timeNote.trim()
        })
      });
      if (!resp.ok) {
        const d = (await resp.json().catch(() => ({}))) as { error?: string };
        setFormNotice(d.error || "Could not save hours.");
        return;
      }
      setTimeNote("");
      setActiveForm(null);
      setFormNotice(`Logged ${hrs} hours for ${timeStaff.trim()}.`);
      await fetchOpsSummary(period);
    } catch {
      setFormNotice("Network error saving hours.");
    } finally {
      setFormBusy(false);
    }
  };

  const rate = summary.cashFlow.exchangeRateSbdPerUsd || 8.1;
  const overdueInquiries = inquiries.filter(
    (i) => i.businessDaysOpen >= 5 && i.status === "New"
  ).length;
  const pendingReports = summary.fieldConnection.pendingCount;
  const openConflicts = summary.fieldConnection.openConflicts;

  if (compact) {
    return null;
  }

  return (
    <section aria-label="Operations Overview" className="space-y-5">
      {/* Clean Overview Header & Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E3E7EC] bg-white p-4 sm:px-6 sm:py-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0E2A47]">Overview</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-full border border-[#E3E7EC] bg-[#F2F5F8] p-0.5"
            role="group"
            aria-label="Reporting period"
          >
            {PERIOD_LABELS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                  period === p.id
                    ? "bg-[#0D4F8B] text-white"
                    : "text-[#526273] hover:text-[#0E2A47]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div
            className="inline-flex rounded-full border border-[#E3E7EC] bg-[#F2F5F8] p-0.5"
            role="group"
            aria-label="Display currency"
          >
            {(["USD", "SBD"] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className={`min-h-[34px] rounded-full px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                  currency === code
                    ? "bg-white text-[#0E2A47] shadow-2xs"
                    : "text-[#526273] hover:text-[#0E2A47]"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={role === "viewer"}
            onClick={() => setActiveForm((f) => (f === "ledger" ? null : "ledger"))}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#E4DDD0] bg-white px-3 py-1.5 text-xs font-semibold text-[#111820] hover:bg-[#F6F4EF] disabled:opacity-45 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
            <span>Log Entry</span>
          </button>

          <button
            type="button"
            disabled={role === "viewer"}
            onClick={() => setActiveForm((f) => (f === "hours" ? null : "hours"))}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#E4DDD0] bg-white px-3 py-1.5 text-xs font-semibold text-[#111820] hover:bg-[#F6F4EF] disabled:opacity-45 cursor-pointer"
          >
            <Clock className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
            <span>Log Hours</span>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh overview"
            title="Refresh"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E4DDD0] bg-[#F6F4EF] text-[#0F4477] hover:bg-[#EAE3D5] cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {formNotice && (
        <div
          role="status"
          className="rounded-xl border border-[#175C3E]/25 bg-[#E8F4EE] px-4 py-2.5 text-xs font-semibold text-[#175C3E]"
        >
          {formNotice}
        </div>
      )}

      {/* Optional Quick-Entry Forms */}
      {activeForm === "ledger" && (
        <form
          onSubmit={handleLedgerSubmit}
          className="rounded-2xl border border-[#D2E0EE] bg-white p-5 space-y-4 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111820]">Log Cash In or Out (USD)</h2>
            <button
              type="button"
              onClick={() => setActiveForm(null)}
              className="text-xs font-medium text-[#4E5D6C] hover:text-[#111820] cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              value={ledgerDir}
              onChange={(e) => setLedgerDir(e.target.value as "in" | "out")}
              aria-label="Cash flow direction"
              className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs font-semibold text-[#111820]"
            >
              <option value="in">Cash In (Grant / Sale)</option>
              <option value="out">Cash Out (Program / Ops)</option>
            </select>
            <input
              type="text"
              required
              value={ledgerCategory}
              onChange={(e) => setLedgerCategory(e.target.value)}
              placeholder="Category (e.g. WASH Pipe Stock)"
              className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              min={1}
              step="0.01"
              value={ledgerAmountUsd}
              onChange={(e) => setLedgerAmountUsd(e.target.value)}
              placeholder="Amount (USD)"
              className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs tabular-nums"
            />
            <input
              type="text"
              required
              value={ledgerDesc}
              onChange={(e) => setLedgerDesc(e.target.value)}
              placeholder="Short memo..."
              className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs"
            />
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs text-[#111820] shrink-0">
                <input
                  type="checkbox"
                  checked={ledgerIsProgram}
                  onChange={(e) => setLedgerIsProgram(e.target.checked)}
                  className="accent-[#0F4477]"
                />
                <span>Program</span>
              </label>
              <button
                type="submit"
                disabled={formBusy}
                className="flex-1 rounded-full bg-[#0F4477] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B335A] cursor-pointer disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      )}

      {activeForm === "hours" && (
        <form
          onSubmit={handleTimeSubmit}
          className="rounded-2xl border border-[#D2E0EE] bg-white p-5 space-y-4 shadow-2xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111820]">Log Crew Hours</h2>
            <button
              type="button"
              onClick={() => setActiveForm(null)}
              className="text-xs font-medium text-[#4E5D6C] hover:text-[#111820] cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              required
              value={timeStaff}
              onChange={(e) => setTimeStaff(e.target.value)}
              placeholder="Staff / Crew Lead"
              className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={timeTeam}
              onChange={(e) => setTimeTeam(e.target.value)}
              placeholder="Team or Site"
              className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              min={0.5}
              step="0.5"
              value={timeHours}
              onChange={(e) => setTimeHours(e.target.value)}
              placeholder="Hours"
              className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs tabular-nums"
            />
            <input
              type="text"
              value={timeNote}
              onChange={(e) => setTimeNote(e.target.value)}
              placeholder="Work note (optional)"
              className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={formBusy}
              className="rounded-full bg-[#0F4477] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B335A] cursor-pointer disabled:opacity-50"
            >
              Save Hours
            </button>
          </div>
        </form>
      )}

      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <div className="srca-card srca-card-hover rounded-2xl border-t-4 border-t-[#0D4F8B] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#526273]">People Helped</p>
            <Users className="h-4 w-4 text-[#0D4F8B]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tabular-nums text-[#0E2A47]">
            {summary.peopleHelped.approvedThisPeriod.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#526273] tabular-nums">
            {summary.fieldConnection.approvedCount} approved reports
          </p>
        </div>

        <div className="srca-card srca-card-hover rounded-2xl border-t-4 border-t-[#136F4A] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#526273]">Cash In</p>
            <ArrowDownLeft className="h-4 w-4 text-[#136F4A]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tabular-nums text-[#136F4A]">
            {formatMoney(summary.cashFlow.totalInUsd, currency, rate)}
          </p>
          <p className="mt-1 text-xs text-[#526273] tabular-nums">
            Sales {formatMoney(summary.cashFlow.fieldRevenueInUsd, currency, rate)}
          </p>
        </div>

        <div className="srca-card srca-card-hover rounded-2xl border-t-4 border-t-[#B83B28] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#526273]">Cash Out</p>
            <ArrowUpRight className="h-4 w-4 text-[#B83B28]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tabular-nums text-[#0E2A47]">
            {formatMoney(summary.cashFlow.totalOutUsd, currency, rate)}
          </p>
          <p className="mt-1 text-xs text-[#526273] tabular-nums">
            Net {summary.cashFlow.netUsd >= 0 ? "+" : ""}
            {formatMoney(summary.cashFlow.netUsd, currency, rate)}
          </p>
        </div>

        <div className="srca-card srca-card-hover rounded-2xl border-t-4 border-t-[#D49A00] p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#526273]">Hours Logged</p>
            <Clock className="h-4 w-4 text-[#8A5A00]" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-bold tabular-nums text-[#0E2A47]">
            {summary.clockedHours.totalHours.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-[#526273] tabular-nums">
            {summary.clockedHours.activeStaffCount} active staff
          </p>
        </div>
      </div>

      {/* Row 1: Primary Visual Graphs */}
      <div className="grid gap-5 lg:grid-cols-[1.35fr_0.95fr]">
        <CashFlowBarChart
          data={summary.monthlyTrend ?? []}
          currency={currency}
          rate={rate}
          programDirectPct={summary.cashFlow.programDirectPct}
        />
        <PillarDonutChart
          education={summary.peopleHelped.byPillar.education}
          basicHumanNeeds={summary.peopleHelped.byPillar.basicHumanNeeds}
          jobCreation={summary.peopleHelped.byPillar.jobCreation}
        />
      </div>

      {/* Row 2: Crew Hours Graph + Compact Needs Attention */}
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <TeamHoursChart
          byTeam={summary.clockedHours.byTeam}
          totalHours={summary.clockedHours.totalHours}
          fieldAppHours={summary.clockedHours.fieldAppHours}
        />

        <section className="rounded-2xl border border-[#E3E7EC] bg-white p-4 sm:p-5 shadow-2xs space-y-3">
          <h2 className="text-base font-bold text-[#0E2A47]">Needs Attention</h2>
          <div className="space-y-2.5 text-xs">
            <Link
              to="/admin/workers"
              className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                pendingReports > 0 || openConflicts > 0
                  ? "border-[#F2DA8E] bg-[#FFF8E6] hover:border-[#D49A00]"
                  : "border-[#E3E7EC] bg-[#F2F5F8] hover:border-[#0D4F8B]/45"
              }`}
            >
              <span className="flex items-center gap-2.5 font-medium text-[#0E2A47]">
                <ClipboardCheck className="h-4 w-4 text-[#8A5A00]" aria-hidden="true" />
                <span>
                  <strong className="tabular-nums">{pendingReports}</strong> pending report(s) ·{" "}
                  <strong className="tabular-nums">{openConflicts}</strong> conflict(s)
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[#526273]" aria-hidden="true" />
            </Link>

            <Link
              to="/admin/workers?tab=messages"
              className="flex items-center justify-between gap-3 rounded-xl border border-[#E3E7EC] bg-[#F2F5F8] px-3.5 py-3 hover:border-[#0D4F8B]/45 transition-colors"
            >
              <span className="flex items-center gap-2.5 font-medium text-[#0E2A47]">
                <MessageCircle className="h-4 w-4 text-[#0D4F8B]" aria-hidden="true" />
                <span>
                  <strong className="tabular-nums">{unreadWorkerChats}</strong> unread worker message(s)
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[#526273]" aria-hidden="true" />
            </Link>

            <Link
              to="/admin/crm"
              className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                overdueInquiries > 0
                  ? "border-[#F2DA8E] bg-[#FFF8E6] hover:border-[#D49A00]"
                  : "border-[#E3E7EC] bg-[#F2F5F8] hover:border-[#0D4F8B]/45"
              }`}
            >
              <span className="flex items-center gap-2.5 font-medium text-[#0E2A47]">
                <AlertCircle
                  className={`h-4 w-4 ${overdueInquiries > 0 ? "text-[#B83B28]" : "text-[#136F4A]"}`}
                  aria-hidden="true"
                />
                <span>
                  <strong className="tabular-nums">{overdueInquiries}</strong> overdue donor inquiry
                  (5+ days)
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[#526273]" aria-hidden="true" />
            </Link>

            <Link
              to="/admin/mail"
              className="flex items-center justify-between gap-3 rounded-xl border border-[#E3E7EC] bg-[#F2F5F8] px-3.5 py-3 hover:border-[#0D4F8B]/45 transition-colors"
            >
              <span className="flex items-center gap-2.5 font-medium text-[#0E2A47]">
                <Mail className="h-4 w-4 text-[#0D4F8B]" aria-hidden="true" />
                <span>
                  <strong className="tabular-nums">{unreadEmails}</strong> unread external email(s)
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[#526273]" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>

      {/* Collapsible Cash Ledger & Hours Log */}
      <div className="rounded-2xl border border-[#E3E7EC] bg-white shadow-2xs overflow-hidden">
        <button
          type="button"
          onClick={() => setShowLedger((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-xs font-bold text-[#0E2A47] hover:bg-[#F2F5F8] cursor-pointer"
        >
          <span>Recent Cash Ledger &amp; Time Logs</span>
          {showLedger ? <ChevronUp className="h-4 w-4 text-[#526273]" /> : <ChevronDown className="h-4 w-4 text-[#526273]" />}
        </button>

        {showLedger && (
          <div className="border-t border-[#E2E8EE] p-5 grid gap-6 lg:grid-cols-2 text-xs">
            <div>
              <p className="mb-2 font-semibold uppercase tracking-wider text-[#4E5D6C]">
                Recent Cash Entries
              </p>
              <ul className="divide-y divide-[#E2E8EE]">
                {summary.cashFlow.recentLedger.slice(0, 6).map((item) => (
                  <li key={item.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#111820] truncate">{item.category}</p>
                      <p className="text-[#4E5D6C] truncate">
                        {item.entryDate} · {item.description}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 font-semibold tabular-nums ${
                        item.direction === "in" ? "text-[#175C3E]" : "text-[#111820]"
                      }`}
                    >
                      {item.direction === "in" ? "+" : "-"}
                      {formatMoney(item.amountUsd, currency, rate)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="mb-2 font-semibold uppercase tracking-wider text-[#4E5D6C]">
                Recent Time Logs
              </p>
              <ul className="divide-y divide-[#E2E8EE]">
                {summary.clockedHours.recentTimeLogs.slice(0, 6).map((log) => (
                  <li key={log.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#111820] truncate">{log.teamOrSite}</p>
                      <p className="text-[#4E5D6C] truncate">
                        {log.workDate} · {log.staffName}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold tabular-nums text-[#0F4477]">
                      {log.hours.toLocaleString()} hrs
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
