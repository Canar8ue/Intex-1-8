import { useState } from "react";
import { History, Search, Shield } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { AuditLogEntry } from "../../data/mockSrcaData";

type RoleFilter = "all" | AuditLogEntry["role"];

const ROLE_BADGE: Record<AuditLogEntry["role"], string> = {
  admin: "bg-[#EBF2F9] text-[#0F4477]",
  editor: "bg-[#E8F4EE] text-[#175C3E]",
  viewer: "bg-[#F7F9FB] text-[#4E5D6C]",
  field: "bg-[#FBF5E6] text-[#946208]",
  system: "bg-[#F1F5F9] text-[#4E5D6C]"
};

export function AuditLogPage({ embedded = false }: { embedded?: boolean }) {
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
    <div className="space-y-5 sm:space-y-6">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs space-y-4">
        {!embedded && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111820]">
                Activity Log
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#4E5D6C]">
                Every approval, consent change, and page publish is recorded.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2F9] px-3 py-1.5 text-xs font-semibold text-[#0F4477] tabular-nums">
              <History className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{auditLogs.length} events</span>
            </span>
          </div>
        )}

        <div
          className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
            embedded ? "" : "border-t border-[#E2E8EE] pt-4"
          }`}
        >
          <div className="flex overflow-x-auto no-scrollbar items-center gap-1.5 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {(["all", "admin", "editor", "viewer", "field", "system"] as RoleFilter[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`min-h-[34px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                  roleFilter === r
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                {r === "all" ? "All roles" : r}
              </button>
            ))}
          </div>

          <label className="flex min-h-[38px] w-full sm:max-w-xs items-center gap-2 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-1.5 focus-within:border-[#0D4F8B] focus-within:ring-2 focus-within:ring-[#0D4F8B]/40">
            <Search className="h-3.5 w-3.5 text-[#4E5D6C] shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search actor, action, or entity..."
              aria-label="Search audit log"
              className="w-full bg-transparent text-xs text-[#111820] focus-visible:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="rounded-2xl border border-[#E2E8EE] bg-white shadow-2xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4E5D6C]">
            No audit events match your current filter.
          </div>
        ) : (
          <div>
            <div className="hidden md:grid md:grid-cols-[150px_190px_1fr_140px] border-b border-[#E2E8EE] bg-[#F7F9FB] text-[11px] font-semibold uppercase tracking-wider text-[#4E5D6C]">
              <div className="px-4 py-3.5">Timestamp</div>
              <div className="px-4 py-3.5">Actor &amp; Role</div>
              <div className="px-4 py-3.5">Action</div>
              <div className="px-4 py-3.5 text-right">Entity</div>
            </div>
            <ul className="divide-y divide-[#E2E8EE]">
              {filtered.map((log) => (
                <li
                  key={log.id}
                  className="p-4 md:p-0 md:grid md:grid-cols-[150px_190px_1fr_140px] md:items-center hover:bg-[#F7F9FB] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 md:block md:px-4 md:py-3.5 text-xs tabular-nums text-[#4E5D6C] whitespace-nowrap">
                    <span>{log.timestamp}</span>
                    <span className="md:hidden rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-2.5 py-0.5 font-medium text-[#4E5D6C]">
                      {log.entity}
                    </span>
                  </div>
                  <div className="mt-1.5 md:mt-0 md:px-4 md:py-3.5 text-xs whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#111820]">{log.actor}</span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${ROLE_BADGE[log.role]}`}
                      >
                        <Shield className="h-3 w-3" aria-hidden="true" />
                        <span>{log.role}</span>
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 md:mt-0 md:px-4 md:py-3.5 text-sm text-[#111820]">
                    {log.action}
                  </div>
                  <div className="hidden md:block px-4 py-3.5 text-right text-xs whitespace-nowrap">
                    <span className="rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-2.5 py-0.5 font-medium text-[#4E5D6C]">
                      {log.entity}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
