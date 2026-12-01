import { useState } from "react";
import { History, Search, Shield } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { StaffRole } from "../../data/mockSrcaData";

type RoleFilter = "all" | StaffRole;

const ROLE_BADGE: Record<StaffRole, string> = {
  admin: "bg-[#EBF2F9] text-[#0F4477]",
  editor: "bg-[#E8F4EE] text-[#175C3E]",
  viewer: "bg-[#F7F9FB] text-[#4E5D6C]"
};

export function AuditLogPage() {
  const { auditLogs } = usePrototype();
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const query = searchQuery.trim().toLowerCase();
  const filtered = auditLogs.filter((log) => {
    if (roleFilter !== "all" && log.role !== roleFilter) return false;
    if (!query) return true;
    return (
      log.actor.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      log.entity.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111820]">
              Security &amp; Operations Audit Log
            </h1>
            <p className="mt-1 text-sm text-[#4E5D6C]">
              Every field approval, conflict resolution, consent withdrawal, and CMS publish is
              logged.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2F9] px-3 py-1.5 text-xs font-semibold text-[#0F4477] tabular-nums">
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{auditLogs.length} events</span>
          </span>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E2E8EE] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "admin", "editor", "viewer"] as RoleFilter[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                  roleFilter === r
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                {r === "all" ? "All roles" : r}
              </button>
            ))}
          </div>

          <label className="flex w-full sm:max-w-xs items-center gap-2 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#4E5D6C]" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search actor, action, or entity..."
              aria-label="Search audit log"
              className="w-full bg-transparent text-xs text-[#111820] focus:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="overflow-x-auto rounded-2xl border border-[#E2E8EE] bg-white shadow-2xs">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4E5D6C]">
            No audit events match your current filter.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8EE] bg-[#F7F9FB] text-[11px] font-semibold uppercase tracking-wider text-[#4E5D6C]">
              <tr>
                <th className="px-4 py-3.5">Timestamp</th>
                <th className="px-4 py-3.5">Actor &amp; Role</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5 text-right">Entity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8EE]">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-[#F7F9FB] transition-colors">
                  <td className="px-4 py-3.5 text-xs tabular-nums text-[#4E5D6C] whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111820]">{log.actor}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${ROLE_BADGE[log.role]}`}
                      >
                        <Shield className="h-3 w-3" aria-hidden="true" />
                        <span>{log.role}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-[#111820]">{log.action}</td>
                  <td className="px-4 py-3.5 text-right text-xs whitespace-nowrap">
                    <span className="rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-2.5 py-0.5 font-medium text-[#4E5D6C]">
                      {log.entity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
