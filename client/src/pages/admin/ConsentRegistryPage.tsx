import { useState } from "react";
import { FileCheck2, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";

type ConsentFilter = "all" | "active" | "withdrawn";

export function ConsentRegistryPage() {
  const { fieldEntries, role, toggleConsentWithdrawal } = usePrototype();
  const [filter, setFilter] = useState<ConsentFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const records = fieldEntries.filter((e) => e.consentPersonName);
  const withdrawnCount = records.filter((r) => r.consentWithdrawn).length;
  const activeCount = records.length - withdrawnCount;
  const minorCount = records.filter((r) => r.isMinor).length;

  const query = searchQuery.trim().toLowerCase();
  const filtered = records.filter((rec) => {
    if (filter === "active" && rec.consentWithdrawn) return false;
    if (filter === "withdrawn" && !rec.consentWithdrawn) return false;
    if (!query) return true;
    return (
      rec.id.toLowerCase().includes(query) ||
      (rec.consentPersonName ?? "").toLowerCase().includes(query) ||
      (rec.guardianName ?? "").toLowerCase().includes(query) ||
      (rec.photoLabel ?? "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-[#111820]">
              Story &amp; Photo Consent Registry
            </h1>
            <p className="mt-1 text-sm text-[#4E5D6C]">
              Guardian consent is mandatory for minors. Withdrawing consent immediately hides the
              story and photo across every public page.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4EE] px-3 py-1.5 text-[#175C3E]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{activeCount} active</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3F2] px-3 py-1.5 text-[#B42318]">
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{withdrawnCount} withdrawn</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2F9] px-3 py-1.5 text-[#0F4477]">
              <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{minorCount} minor guardian</span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E2E8EE] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: `All (${records.length})` },
                { id: "active", label: `Active (${activeCount})` },
                { id: "withdrawn", label: `Withdrawn (${withdrawnCount})` }
              ] as { id: ConsentFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  filter === tab.id
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="flex w-full sm:max-w-xs items-center gap-2 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#4E5D6C]" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search person, guardian, or ID..."
              aria-label="Search consent records"
              className="w-full bg-transparent text-xs text-[#111820] focus:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="overflow-x-auto rounded-2xl border border-[#E2E8EE] bg-white shadow-2xs">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4E5D6C]">
            No consent records match your current filter.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E2E8EE] bg-[#F7F9FB] text-[11px] font-semibold uppercase tracking-wider text-[#4E5D6C]">
              <tr>
                <th className="px-4 py-3.5">Entry</th>
                <th className="px-4 py-3.5">Person / Guardian</th>
                <th className="px-4 py-3.5">Media Asset</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8EE]">
              {filtered.map((rec) => (
                <tr key={rec.id} className="hover:bg-[#F7F9FB] transition-colors">
                  <td className="px-4 py-3.5 tabular-nums text-xs">
                    <p className="font-semibold text-[#111820]">{rec.id}</p>
                    <p className="text-[#4E5D6C]">{rec.date}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[#111820]">{rec.consentPersonName}</p>
                    {rec.isMinor && (
                      <p className="mt-0.5 text-xs font-medium text-[#946208]">
                        Minor · Guardian: {rec.guardianName}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#4E5D6C]">
                    <div className="flex items-center gap-3">
                      {rec.photoUrl && (
                        <img
                          src={rec.photoUrl}
                          alt={rec.photoAlt ?? rec.projectOrBusiness}
                          className="h-10 w-12 shrink-0 rounded-lg object-cover border border-[#E2E8EE]"
                        />
                      )}
                      <span className="tabular-nums">
                        {rec.photoLabel ?? "Story text"} ({rec.photoCompressedKb ?? 0} KB)
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {rec.consentWithdrawn ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3F2] px-2.5 py-1 font-semibold text-[#B42318]">
                        Withdrawn (Hidden)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-2.5 py-1 font-semibold text-[#175C3E]">
                        Active Consent
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      disabled={role === "viewer"}
                      onClick={() => toggleConsentWithdrawal(rec.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold disabled:opacity-45 cursor-pointer transition-colors ${
                        rec.consentWithdrawn
                          ? "border-[#175C3E]/30 bg-white text-[#175C3E] hover:bg-[#E8F4EE]"
                          : "border-[#B42318]/30 bg-white text-[#B42318] hover:bg-[#FEF3F2]"
                      }`}
                    >
                      {rec.consentWithdrawn ? "Restore Consent" : "Withdraw Consent"}
                    </button>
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
