import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  DollarSign,
  Plus,
  RefreshCw,
  Smartphone,
  TrendingUp,
  Users,
  Wallet
} from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { CrmInquiry, FieldEntry, OfflineConflict } from "../../data/mockSrcaData";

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
}

const PERIOD_LABELS: { id: OpsPeriod; label: string }[] = [
  { id: "month", label: "This Month (30d)" },
  { id: "quarter", label: "This Quarter" },
  { id: "ytd", label: "Year to Date" }
];

const GIVING_RANGE_MIDPOINTS: Record<string, number> = {
  "Under $1,000": 500,
  "$1,000 - $5,000": 3000,
  "$5,000 - $25,000": 15000,
  "$25,000 - $100,000": 62500,
  "$100,000+": 125000
};

/**
 * Estimates open donor/funder pipeline USD value from active CRM inquiry giving ranges.
 */
export function estimateInquiryPipelineUsd(inquiries: CrmInquiry[]): number {
  return inquiries
    .filter((i) => i.status !== "Closed")
    .reduce((sum, i) => sum + (GIVING_RANGE_MIDPOINTS[i.givingRange ?? ""] ?? 0), 0);
}

/**
 * Builds an offline/test-safe executive summary directly from live Field App entries
 * and baseline SRCA Honiara operations figures whenever the API is unreachable.
 */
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
    byTeam.unshift({ label: "Field PWA Submissions", hours: fieldAppHours, source: "Field PWA" });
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
    }
  };
}

function formatMoney(usd: number, currency: CurrencyCode, rate = 8.1): string {
  const value = currency === "SBD" ? Math.round(usd * rate) : Math.round(usd);
  const absFormatted = Math.abs(value).toLocaleString();
  const prefix = value < 0 ? "-" : "";
  return currency === "SBD" ? `${prefix}SBD $${absFormatted}` : `${prefix}$${absFormatted}`;
}

interface BusinessStatsSectionProps {
  compact?: boolean;
}

export function BusinessStatsSection({ compact = false }: BusinessStatsSectionProps) {
  const {
    role,
    fieldEntries,
    offlineQueue,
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
  const [loading, setLoading] = useState(false);
  const [liveConnected, setLiveConnected] = useState(false);

  // Quick-entry forms (full mode)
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
        const resp = await fetch(`/api/admin/ops-summary?period=${targetPeriod}`, {
          credentials: "include"
        });
        if (resp.ok) {
          const data = (await resp.json()) as OpsSummaryResponse;
          setSummary(data);
          setLiveConnected(true);
          return;
        }
      } catch {
        // Fallback smoothly when backend is offline or running in unit tests
      } finally {
        setLoading(false);
      }
      setSummary(buildFallbackOpsSummary(targetPeriod, fieldEntries, conflicts));
      setLiveConnected(false);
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
        setFormNotice(d.error || "Could not record ledger entry.");
        return;
      }
      setLedgerCategory("");
      setLedgerDesc("");
      setActiveForm(null);
      setFormNotice(`Recorded $${amount.toLocaleString()} ${ledgerDir === "in" ? "inflow" : "outflow"} to ledger.`);
      await fetchOpsSummary(period);
    } catch {
      setFormNotice("Network error saving ledger entry.");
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
        setFormNotice(d.error || "Could not save clocked hours.");
        return;
      }
      setTimeNote("");
      setActiveForm(null);
      setFormNotice(`Logged ${hrs} clocked hours for ${timeStaff.trim()}.`);
      await fetchOpsSummary(period);
    } catch {
      setFormNotice("Network error saving clocked hours.");
    } finally {
      setFormBusy(false);
    }
  };

  const pipelineUsd = useMemo(() => estimateInquiryPipelineUsd(inquiries), [inquiries]);
  const rate = summary.cashFlow.exchangeRateSbdPerUsd || 8.1;
  const maxCashBar = Math.max(summary.cashFlow.totalInUsd, summary.cashFlow.totalOutUsd, 1);
  const inBarPct = Math.round((summary.cashFlow.totalInUsd / maxCashBar) * 100);
  const outProgramPct = Math.round((summary.cashFlow.programOutUsd / maxCashBar) * 100);
  const outAdminPct = Math.max(
    0,
    Math.round((summary.cashFlow.totalOutUsd / maxCashBar) * 100) - outProgramPct
  );
  const maxTeamHours = Math.max(...summary.clockedHours.byTeam.map((t) => t.hours), 1);

  return (
    <section aria-label="Business Owner Performance & Field Sync Metrics" className="space-y-5">
      {/* Controls Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:px-5 sm:py-3.5 shadow-2xs lg:flex-row lg:flex-wrap lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
          <div
            className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex rounded-full border border-[#E2E8EE] bg-[#F7F9FB] p-0.5"
            role="group"
            aria-label="Reporting period"
          >
            {PERIOD_LABELS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`min-h-[34px] rounded-full px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors truncate ${
                  period === p.id
                    ? "bg-[#0F4477] text-white"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start">
            <div className="inline-flex rounded-full border border-[#E2E8EE] bg-[#F7F9FB] p-0.5" role="group" aria-label="Display currency">
              {(["USD", "SBD"] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`min-h-[32px] rounded-full px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                    currency === code
                      ? "bg-white text-[#111820] shadow-2xs"
                      : "text-[#4E5D6C] hover:text-[#111820]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4EE] px-2.5 py-1 text-[11px] font-semibold text-[#175C3E]">
              <Smartphone className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>
                {liveConnected ? "Field App Connected" : "Field State Synced"} ·{" "}
                {summary.fieldConnection.totalEntries} reports
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!compact && (
            <>
              <button
                type="button"
                disabled={role === "viewer"}
                onClick={() => setActiveForm((f) => (f === "ledger" ? null : "ledger"))}
                className="inline-flex min-h-[38px] flex-1 sm:flex-none items-center justify-center gap-1 rounded-full border border-[#E2E8EE] bg-white px-3 py-1.5 text-xs font-semibold text-[#111820] hover:bg-[#F7F9FB] disabled:opacity-45 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
                <span>Log $ In / Out</span>
              </button>
              <button
                type="button"
                disabled={role === "viewer"}
                onClick={() => setActiveForm((f) => (f === "hours" ? null : "hours"))}
                className="inline-flex min-h-[38px] flex-1 sm:flex-none items-center justify-center gap-1 rounded-full border border-[#E2E8EE] bg-white px-3 py-1.5 text-xs font-semibold text-[#111820] hover:bg-[#F7F9FB] disabled:opacity-45 cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
                <span>Log Hours</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleRefresh}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-1.5 text-xs font-semibold text-[#111820] hover:bg-[#EDF2F7] cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#0F4477] ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>Refresh Sync</span>
          </button>
          {compact && (
            <Link
              to="/admin"
              className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#EBF2F9] px-3.5 py-1.5 text-xs font-semibold text-[#0F4477] hover:bg-[#DCE8F5]"
            >
              <span>Full Ops Ledger</span>
            </Link>
          )}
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

      {/* 4 Executive Owner KPI Cards (2-up glanceable grid on mobile) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8EE] bg-white p-3.5 sm:p-5 shadow-2xs">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#4E5D6C]">
              People Helped
            </p>
            <span className="hidden sm:inline-flex rounded-xl bg-[#EBF2F9] p-2 text-[#0F4477]">
              <Users className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
            {summary.peopleHelped.approvedThisPeriod.toLocaleString()}
          </p>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-2 text-[11px] sm:text-xs">
            {summary.peopleHelped.pendingThisPeriod > 0 ? (
              <Link
                to="/admin/field-review"
                className="rounded-full bg-[#FBF5E6] px-2 py-0.5 font-semibold text-[#946208] hover:underline tabular-nums"
              >
                +{summary.peopleHelped.pendingThisPeriod.toLocaleString()} pending
              </Link>
            ) : (
              <span className="text-[#4E5D6C] tabular-nums">
                {summary.peopleHelped.fieldReportsThisPeriod} verified reports
              </span>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8EE] bg-white p-3.5 sm:p-5 shadow-2xs">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#4E5D6C]">
              Clocked Hours
            </p>
            <span className="hidden sm:inline-flex rounded-xl bg-[#EBF2F9] p-2 text-[#0F4477]">
              <Clock className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
            {summary.clockedHours.totalHours.toLocaleString()} hrs
          </p>
          <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs text-[#4E5D6C] tabular-nums">
            <strong className="text-[#0F4477]">{summary.clockedHours.fieldAppHours} hrs</strong>{" "}
            Field PWA · {summary.clockedHours.activeStaffCount} staff
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8EE] bg-white p-3.5 sm:p-5 shadow-2xs">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#4E5D6C]">
              Cash In ($ In)
            </p>
            <span className="hidden sm:inline-flex rounded-xl bg-[#E8F4EE] p-2 text-[#175C3E]">
              <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold font-serif-display tabular-nums text-[#175C3E]">
            {formatMoney(summary.cashFlow.totalInUsd, currency, rate)}
          </p>
          <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs text-[#4E5D6C] tabular-nums">
            Grants {formatMoney(summary.cashFlow.officeInUsd, currency, rate)} · Sales{" "}
            <strong className="text-[#175C3E]">
              {formatMoney(summary.cashFlow.fieldRevenueInUsd, currency, rate)}
            </strong>
          </p>
        </div>

        <div className="rounded-2xl border border-[#E2E8EE] bg-white p-3.5 sm:p-5 shadow-2xs">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#4E5D6C]">
              Cash Out ($ Out) &amp; Net
            </p>
            <span className="hidden sm:inline-flex rounded-xl bg-[#F7F9FB] p-2 text-[#111820]">
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-1.5 sm:mt-2 text-2xl sm:text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
            {formatMoney(summary.cashFlow.totalOutUsd, currency, rate)}
          </p>
          <div className="mt-1.5 sm:mt-2 flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs tabular-nums">
            <span
              className={`rounded-full px-2 py-0.5 font-semibold ${
                summary.cashFlow.netUsd >= 0
                  ? "bg-[#E8F4EE] text-[#175C3E]"
                  : "bg-[#FEF3F2] text-[#B42318]"
              }`}
            >
              Net {summary.cashFlow.netUsd >= 0 ? "+" : ""}
              {formatMoney(summary.cashFlow.netUsd, currency, rate)}
            </span>
            <span className="text-[#4E5D6C]">
              {summary.cashFlow.programDirectPct}% direct
            </span>
          </div>
        </div>
      </div>

      {/* Inline Quick Entry Forms (Full Mode Only) */}
      {!compact && activeForm === "ledger" && (
        <form
          onSubmit={handleLedgerSubmit}
          className="rounded-2xl border border-[#D2E0EE] bg-[#EBF2F9]/50 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111820]">Log Cash In / Cash Out (USD)</h3>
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
              className="rounded-xl border border-[#E2E8EE] bg-white px-3 py-2 text-xs font-semibold text-[#111820]"
            >
              <option value="in">$ In (Grant / Sale / Gift)</option>
              <option value="out">$ Out (Payroll / Program / Ops)</option>
            </select>
            <input
              type="text"
              required
              value={ledgerCategory}
              onChange={(e) => setLedgerCategory(e.target.value)}
              placeholder="Category (e.g. WASH Pipe Stock)"
              className="rounded-xl border border-[#E2E8EE] bg-white px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              min={1}
              step="0.01"
              value={ledgerAmountUsd}
              onChange={(e) => setLedgerAmountUsd(e.target.value)}
              placeholder="Amount (USD)"
              className="rounded-xl border border-[#E2E8EE] bg-white px-3 py-2 text-xs tabular-nums"
            />
            <input
              type="text"
              required
              value={ledgerDesc}
              onChange={(e) => setLedgerDesc(e.target.value)}
              placeholder="Short memo..."
              className="rounded-xl border border-[#E2E8EE] bg-white px-3 py-2 text-xs"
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
                Save Entry
              </button>
            </div>
          </div>
        </form>
      )}

      {!compact && activeForm === "hours" && (
        <form
          onSubmit={handleTimeSubmit}
          className="rounded-2xl border border-[#D2E0EE] bg-[#EBF2F9]/50 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#111820]">Log Crew Clocked Hours</h3>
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
              className="rounded-xl border border-[#E2E8EE] bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              value={timeTeam}
              onChange={(e) => setTimeTeam(e.target.value)}
              placeholder="Team or Site"
              className="rounded-xl border border-[#E2E8EE] bg-white px-3 py-2 text-xs"
            />
            <input
              type="number"
              required
              min={0.5}
              step="0.5"
              value={timeHours}
              onChange={(e) => setTimeHours(e.target.value)}
              placeholder="Hours"
              className="rounded-xl border border-[#E2E8EE] bg-white px-3 py-2 text-xs tabular-nums"
            />
            <input
              type="text"
              value={timeNote}
              onChange={(e) => setTimeNote(e.target.value)}
              placeholder="Work summary (optional)"
              className="rounded-xl border border-[#E2E8EE] bg-white px-3 py-2 text-xs"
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

      {/* Full Mode: Cash Flow Ledger + Live Field App Sync & Clocked Hours */}
      {!compact && (
        <div className="grid gap-5 sm:gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          {/* Cash Flow & Recent Ledger */}
          <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-6 shadow-2xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#111820]">
                  Cash Flow ($ In vs. $ Out) &amp; Cost Efficiency
                </h2>
              </div>
              <span className="text-xs text-[#4E5D6C] tabular-nums">
                ~{formatMoney(summary.cashFlow.costPerPersonUsd, currency, rate)} / person helped
              </span>
            </div>

            <div className="space-y-3 rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#175C3E]">Cash In (Grants, Donors &amp; Field Pilots)</span>
                  <span className="tabular-nums text-[#175C3E]">
                    {formatMoney(summary.cashFlow.totalInUsd, currency, rate)}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#DCE6EF]">
                  <div className="h-2.5 rounded-full bg-[#175C3E]" style={{ width: `${inBarPct}%` }} />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-[#111820]">
                    Cash Out (Program {summary.cashFlow.programDirectPct}% · Admin{" "}
                    {Number((100 - summary.cashFlow.programDirectPct).toFixed(1))}%)
                  </span>
                  <span className="tabular-nums text-[#111820]">
                    {formatMoney(summary.cashFlow.totalOutUsd, currency, rate)}
                  </span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#DCE6EF]">
                  <div className="h-2.5 bg-[#0F4477]" style={{ width: `${outProgramPct}%` }} />
                  <div className="h-2.5 bg-[#C88A19]" style={{ width: `${outAdminPct}%` }} />
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5">
                <p className="text-[#4E5D6C]">Net Cash Flow</p>
                <p
                  className={`mt-1 text-lg font-bold font-serif-display tabular-nums ${
                    summary.cashFlow.netUsd >= 0 ? "text-[#175C3E]" : "text-[#B42318]"
                  }`}
                >
                  {summary.cashFlow.netUsd >= 0 ? "+" : ""}
                  {formatMoney(summary.cashFlow.netUsd, currency, rate)}
                </p>
              </div>
              <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5">
                <p className="text-[#4E5D6C]">Field Business Inflow</p>
                <p className="mt-1 text-lg font-bold font-serif-display tabular-nums text-[#0F4477]">
                  {formatMoney(summary.cashFlow.fieldRevenueInUsd, currency, rate)}
                </p>
              </div>
              <Link
                to="/admin/crm"
                className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 hover:border-[#0F4477]/40 transition-colors"
              >
                <p className="flex items-center justify-between text-[#4E5D6C]">
                  <span>CRM Donor Pipeline</span>
                  <TrendingUp className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
                </p>
                <p className="mt-1 text-lg font-bold font-serif-display tabular-nums text-[#111820]">
                  ~{formatMoney(pipelineUsd, currency, rate)}
                </p>
              </Link>
            </div>

            <div className="text-xs">
              <div className="hidden md:grid md:grid-cols-[88px_1fr_84px_92px] gap-3 border-b border-[#E2E8EE] pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#4E5D6C]">
                <span>Date</span>
                <span>Category &amp; Memo</span>
                <span>Source</span>
                <span className="text-right">Amount</span>
              </div>
              <ul className="divide-y divide-[#E2E8EE]">
                {summary.cashFlow.recentLedger.slice(0, 6).map((item) => (
                  <li
                    key={item.id}
                    className="py-3 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 md:grid-cols-[88px_1fr_84px_92px] md:items-center"
                  >
                    <span className="tabular-nums text-[#4E5D6C] whitespace-nowrap order-3 md:order-1">
                      {item.entryDate}
                    </span>
                    <div className="min-w-0 col-span-1 order-1 md:order-2">
                      <p className="font-semibold text-[#111820]">{item.category}</p>
                      <p className="text-[#4E5D6C] line-clamp-1">{item.description}</p>
                    </div>
                    <div className="order-4 md:order-3 text-right md:text-left">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          item.source === "Field PWA"
                            ? "bg-[#EBF2F9] text-[#0F4477]"
                            : "bg-[#F7F9FB] text-[#4E5D6C]"
                        }`}
                      >
                        {item.source === "Field PWA" ? "Field PWA" : "Office"}
                      </span>
                    </div>
                    <span
                      className={`text-right font-semibold tabular-nums whitespace-nowrap order-2 md:order-4 ${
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
          </div>

          {/* Live Field App Sync & Clocked Hours Breakdown */}
          <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-6 shadow-2xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#111820]">
                  Live Field App Sync &amp; Clocked Hours
                </h2>
              </div>
              <Link
                to="/field"
                className="text-xs font-semibold text-[#0F4477] hover:underline"
              >
                Open Field PWA
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#D2E0EE] bg-[#EBF2F9]/55 p-4 text-xs">
              <div>
                <p className="text-[#4E5D6C]">Synced / Approved Reports</p>
                <p className="mt-0.5 text-base font-bold text-[#111820] tabular-nums">
                  {summary.fieldConnection.approvedCount} / {summary.fieldConnection.totalEntries}{" "}
                  entries
                </p>
              </div>
              <div>
                <p className="text-[#4E5D6C]">Pending / Device Offline Queue</p>
                <p className="mt-0.5 text-base font-bold text-[#946208] tabular-nums">
                  {summary.fieldConnection.pendingCount} review · {offlineQueue.length} on device
                </p>
              </div>
              <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#D2E0EE] pt-2.5 text-[11px] text-[#4E5D6C]">
                <span>
                  Provinces:{" "}
                  <strong className="text-[#111820]">
                    {summary.fieldConnection.activeProvinces.join(", ")}
                  </strong>
                </span>
                <span className="tabular-nums">
                  {summary.fieldConnection.activeFieldAccounts} field accounts ·{" "}
                  {summary.fieldConnection.openConflicts} conflict(s)
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4E5D6C]">
                Clocked Hours by Team &amp; Source
              </p>
              {summary.clockedHours.byTeam.slice(0, 6).map((team) => {
                const widthPct = Math.max(6, Math.round((team.hours / maxTeamHours) * 100));
                return (
                  <div key={team.label} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#111820] truncate">{team.label}</span>
                      <span className="shrink-0 font-semibold tabular-nums text-[#0F4477]">
                        {team.hours.toLocaleString()} hrs
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#DCE6EF]">
                      <div
                        className={`h-2 rounded-full ${
                          team.source === "Field PWA" ? "bg-[#175C3E]" : "bg-[#0F4477]"
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#E2E8EE] pt-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#4E5D6C]">
                People Helped by Pillar (Approved)
              </p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
                <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-2.5">
                  <p className="font-bold text-[#0F4477] text-base">
                    {summary.peopleHelped.byPillar.education.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-[#4E5D6C]">Education</p>
                </div>
                <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-2.5">
                  <p className="font-bold text-[#175C3E] text-base">
                    {summary.peopleHelped.byPillar.basicHumanNeeds.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-[#4E5D6C]">Basic Needs</p>
                </div>
                <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-2.5">
                  <p className="font-bold text-[#111820] text-base">
                    {summary.peopleHelped.byPillar.jobCreation.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-[#4E5D6C]">Job Creation</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
