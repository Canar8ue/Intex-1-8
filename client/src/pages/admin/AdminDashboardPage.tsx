import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  FilePenLine,
  GitCompareArrows,
  GraduationCap,
  History,
  Mail,
  Users
} from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { UNIVERSITY_PROBLEMS } from "../../data/mockSrcaData";

export function AdminDashboardPage() {
  const { inquiries, fieldEntries, conflicts, metrics, auditLogs, cmsPages } = usePrototype();
  const overdueInquiries = inquiries.filter(
    (i) => i.businessDaysOpen >= 5 && i.status === "New"
  ).length;
  const pendingReviews = fieldEntries.filter((e) => e.reviewStatus === "pending").length;
  const openConflicts = conflicts.filter((c) => !c.resolvedChoice).length;

  const consentedRecords = fieldEntries.filter((e) => e.consentPersonName);
  const withdrawnCount = consentedRecords.filter((e) => e.consentWithdrawn).length;
  const activeConsentCount = consentedRecords.length - withdrawnCount;
  const openUniversityCount = UNIVERSITY_PROBLEMS.filter((p) => p.status === "Open").length;

  const kpis = [
    {
      label: "Overdue Inquiries (>5d)",
      value: overdueInquiries,
      detail: `${inquiries.length} total inquiries in CRM`,
      to: "/admin/crm",
      icon: AlertCircle,
      tone:
        overdueInquiries > 0
          ? "bg-[#FEF3F2] text-[#B42318]"
          : "bg-[#E8F4EE] text-[#175C3E]",
      valueColor: overdueInquiries > 0 ? "text-[#B42318]" : "text-[#175C3E]"
    },
    {
      label: "Pending Field Entries",
      value: pendingReviews,
      detail: `${metrics.approvedCount} approved records live`,
      to: "/admin/field-review",
      icon: ClipboardCheck,
      tone:
        pendingReviews > 0
          ? "bg-[#FBF5E6] text-[#946208]"
          : "bg-[#E8F4EE] text-[#175C3E]",
      valueColor: pendingReviews > 0 ? "text-[#946208]" : "text-[#175C3E]"
    },
    {
      label: "Offline Sync Conflicts",
      value: openConflicts,
      detail: `${conflicts.length} tracked device revision(s)`,
      to: "/admin/field-review",
      icon: GitCompareArrows,
      tone:
        openConflicts > 0
          ? "bg-[#FBF5E6] text-[#946208]"
          : "bg-[#F7F9FB] text-[#4E5D6C]",
      valueColor: openConflicts > 0 ? "text-[#946208]" : "text-[#111820]"
    },
    {
      label: "Approved People Served",
      value: metrics.peopleServed,
      detail: `${metrics.childrenInSchool} students · ${metrics.washStationsBuilt} WASH stations`,
      to: "/impact-map",
      icon: Users,
      tone: "bg-[#EBF2F9] text-[#0F4477]",
      valueColor: "text-[#0F4477]"
    }
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-[#111820]">
              Operations Overview
            </h1>
            <p className="mt-1 text-sm text-[#4E5D6C]">
              Live operations summary across Mail &amp; AI Assistant, CRM inquiries, offline field
              sync review, and verified public metrics.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/admin/field-review"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8EE] bg-white px-4 py-2 text-xs font-semibold text-[#111820] hover:bg-[#F7F9FB] transition-colors"
            >
              <ClipboardCheck className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
              <span>Review Field Queue</span>
            </Link>
            <Link
              to="/admin/mail"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4477] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B335A] transition-colors"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Mail &amp; AI Assistant</span>
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.label}
                to={kpi.to}
                className="group rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 transition-colors hover:border-[#0F4477]/40 hover:bg-white"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-medium text-[#4E5D6C]">{kpi.label}</p>
                  <span className={`rounded-xl p-2 ${kpi.tone}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <p
                  className={`mt-2 text-3xl font-bold font-serif-display tabular-nums ${kpi.valueColor}`}
                >
                  {kpi.value}
                </p>
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#4E5D6C]">
                  <span className="truncate">{kpi.detail}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-[#4E5D6C] group-hover:text-[#0F4477] transition-colors"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#111820]">Priority Action Queue</h2>
            <Link
              to="/admin/crm"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4477] hover:underline"
            >
              <span>Open CRM</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B42318]/20 bg-[#FEF3F2] p-3.5 text-[#B42318]">
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong>{overdueInquiries}</strong> inquiry exceeds the 5-business-day SLA and
                  needs human reply review.
                </span>
              </div>
              <Link
                to="/admin/crm"
                className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#B42318] ring-1 ring-[#B42318]/25 hover:bg-[#FEE4E2]"
              >
                Review CRM
              </Link>
            </li>

            <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#946208]/20 bg-[#FBF5E6] p-3.5 text-[#946208]">
              <div className="flex items-center gap-2.5 min-w-0">
                <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong>{pendingReviews}</strong> synced field entry and{" "}
                  <strong>{openConflicts}</strong> offline edit conflict await approval.
                </span>
              </div>
              <Link
                to="/admin/field-review"
                className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#946208] ring-1 ring-[#946208]/25 hover:bg-[#F7EBCB]"
              >
                Open Field Queue
              </Link>
            </li>

            <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#175C3E]/20 bg-[#E8F4EE] p-3.5 text-[#175C3E]">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong>{activeConsentCount}</strong> active story &amp; photo consents verified
                  ({withdrawnCount} withdrawn).
                </span>
              </div>
              <Link
                to="/admin/consent"
                className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#175C3E] ring-1 ring-[#175C3E]/25 hover:bg-[#DCF0E6]"
              >
                Audit Consents
              </Link>
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs">
          <div className="flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#111820]">
              <History className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
              <span>Recent Audit Activity</span>
            </h2>
            <Link
              to="/admin/audit"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4477] hover:underline"
            >
              <span>Full log</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-[#E2E8EE] text-xs">
            {auditLogs.slice(0, 5).map((log) => (
              <li key={log.id} className="py-2.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[#111820] leading-snug">{log.action}</p>
                  <p className="mt-0.5 text-[11px] text-[#4E5D6C]">
                    {log.actor} · <span className="capitalize">{log.role}</span> · {log.entity}
                  </p>
                </div>
                <span className="shrink-0 tabular-nums text-[#4E5D6C]">{log.timestamp}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/admin/cms"
          className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-5 shadow-2xs hover:border-[#0F4477]/40 transition-colors"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="rounded-xl bg-[#EBF2F9] p-2.5 text-[#0F4477]">
              <FilePenLine className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#111820]">Site CMS</p>
              <p className="text-xs text-[#4E5D6C]">
                {cmsPages.length} managed pages with version history
              </p>
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-[#4E5D6C] group-hover:text-[#0F4477]"
            aria-hidden="true"
          />
        </Link>

        <Link
          to="/admin/consent"
          className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-5 shadow-2xs hover:border-[#0F4477]/40 transition-colors"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="rounded-xl bg-[#E8F4EE] p-2.5 text-[#175C3E]">
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#111820]">Consent Registry</p>
              <p className="text-xs text-[#4E5D6C]">
                {activeConsentCount} active · {withdrawnCount} withdrawn
              </p>
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-[#4E5D6C] group-hover:text-[#0F4477]"
            aria-hidden="true"
          />
        </Link>

        <Link
          to="/admin/university"
          className="group flex items-center justify-between gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-5 shadow-2xs hover:border-[#0F4477]/40 transition-colors"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="rounded-xl bg-[#EBF2F9] p-2.5 text-[#0F4477]">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#111820]">University Board</p>
              <p className="text-xs text-[#4E5D6C]">
                {openUniversityCount} open student challenges
              </p>
            </div>
          </div>
          <ArrowRight
            className="h-4 w-4 shrink-0 text-[#4E5D6C] group-hover:text-[#0F4477]"
            aria-hidden="true"
          />
        </Link>
      </section>
    </div>
  );
}
