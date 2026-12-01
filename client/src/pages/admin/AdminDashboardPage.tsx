import { Link } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";

export function AdminDashboardPage() {
  const { inquiries, fieldEntries, conflicts, metrics, auditLogs } = usePrototype();
  const overdueInquiries = inquiries.filter(
    (i) => i.businessDaysOpen >= 5 && i.status === "New"
  ).length;
  const pendingReviews = fieldEntries.filter((e) => e.reviewStatus === "pending").length;
  const openConflicts = conflicts.filter((c) => !c.resolvedChoice).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E2E8EE] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#111820]">Operations Overview</h1>
            <p className="mt-1 text-sm text-[#4E5D6C]">
              Operational summary across SRCA Mail &amp; AI Assistant, CRM inquiries, field review
              queue, and verified public metrics.
            </p>
          </div>
          <Link
            to="/admin/mail"
            className="rounded-full bg-[#0F4477] px-5 py-2 text-xs font-medium text-white hover:bg-[#0B335A]"
          >
            Open Mail &amp; AI Assistant
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4">
            <p className="text-xs text-[#4E5D6C]">Inquiries unanswered &gt; 5 business days</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#B42318]">
              {overdueInquiries}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4">
            <p className="text-xs text-[#4E5D6C]">Pending field entries</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#946208]">
              {pendingReviews}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4">
            <p className="text-xs text-[#4E5D6C]">Unresolved offline conflicts</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#111820]">
              {openConflicts}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4">
            <p className="text-xs text-[#4E5D6C]">Approved people served</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#0F4477]">
              {metrics.peopleServed}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#111820]">Priority Actions</h2>
            <Link to="/admin/crm" className="text-xs font-medium text-[#0F4477] hover:underline">
              Open CRM
            </Link>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="rounded-xl bg-[#FEF3F2] p-3 text-[#B42318]">
              {overdueInquiries} inquiry exceeds the 5-business-day SLA and needs human reply review.
            </li>
            <li className="rounded-xl bg-[#FBF5E6] p-3 text-[#946208]">
              {pendingReviews} synced field entry and {openConflicts} offline edit conflict await
              approval.
            </li>
          </ul>
        </section>

        <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#111820]">Recent Audit Events</h2>
            <Link to="/admin/audit" className="text-xs font-medium text-[#0F4477] hover:underline">
              Full log
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-[#E2E8EE] text-xs">
            {auditLogs.slice(0, 4).map((log) => (
              <li key={log.id} className="py-2.5 flex justify-between gap-3">
                <span className="text-[#111820]">{log.action}</span>
                <span className="shrink-0 tabular-nums text-[#4E5D6C]">{log.timestamp}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
