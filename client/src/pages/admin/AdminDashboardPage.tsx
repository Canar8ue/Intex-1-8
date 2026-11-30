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
      <div className="rounded-lg border border-[#DCDFD9] bg-white p-6">
        <h1 className="text-2xl font-bold text-[#141615]">Operations Overview</h1>
        <p className="mt-1 text-sm text-[#4B5552]">
          Operational summary across CRM inquiries, field review queue, and verified public metrics.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-md border border-[#DCDFD9] bg-[#F7F7F5] p-4">
            <p className="text-xs text-[#4B5552]">Inquiries unanswered &gt; 5 business days</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#B42318]">
              {overdueInquiries}
            </p>
          </div>
          <div className="rounded-md border border-[#DCDFD9] bg-[#F7F7F5] p-4">
            <p className="text-xs text-[#4B5552]">Pending field entries</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#9E5E16]">
              {pendingReviews}
            </p>
          </div>
          <div className="rounded-md border border-[#DCDFD9] bg-[#F7F7F5] p-4">
            <p className="text-xs text-[#4B5552]">Unresolved offline conflicts</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#141615]">
              {openConflicts}
            </p>
          </div>
          <div className="rounded-md border border-[#DCDFD9] bg-[#F7F7F5] p-4">
            <p className="text-xs text-[#4B5552]">Approved people served</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-[#0E5A58]">
              {metrics.peopleServed}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-[#DCDFD9] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#141615]">Priority Actions</h2>
            <Link to="/admin/crm" className="text-xs font-medium text-[#0E5A58] hover:underline">
              Open CRM
            </Link>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            <li className="rounded-md bg-[#FEF3F2] p-3 text-[#B42318]">
              {overdueInquiries} inquiry exceeds the 5-business-day SLA and needs human reply review.
            </li>
            <li className="rounded-md bg-[#FDF3E7] p-3 text-[#9E5E16]">
              {pendingReviews} synced field entry and {openConflicts} offline edit conflict await approval.
            </li>
          </ul>
        </section>

        <section className="rounded-lg border border-[#DCDFD9] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#141615]">Recent Audit Events</h2>
            <Link to="/admin/audit" className="text-xs font-medium text-[#0E5A58] hover:underline">
              Full log
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-[#EFEFEA] text-xs">
            {auditLogs.slice(0, 4).map((log) => (
              <li key={log.id} className="py-2.5 flex justify-between gap-3">
                <span className="text-[#141615]">{log.action}</span>
                <span className="shrink-0 tabular-nums text-[#4B5552]">{log.timestamp}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
