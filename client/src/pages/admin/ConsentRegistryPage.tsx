import { useEffect, useState } from "react";
import { FileCheck2, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";

type ConsentFilter = "all" | "active" | "withdrawn";

export function ConsentRegistryPage({ embedded = false }: { embedded?: boolean }) {
  const { fieldEntries, role, toggleConsentWithdrawal, refreshFieldEntries } = usePrototype();
  const [filter, setFilter] = useState<ConsentFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    refreshFieldEntries();
  }, [refreshFieldEntries]);

  const records = fieldEntries.filter((e) =>
    Boolean(e.consentPersonName || e.consentWithdrawn || e.photoUrl || e.photoLabel)
  );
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
    <div className="space-y-5 sm:space-y-6">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs space-y-4">
        {!embedded && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111820]">
                Photo Permissions
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#4E5D6C]">
                Parent consent is required for children. Withdrawing permission hides the story and
                photo from all public pages immediately.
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
        )}

        <div
          className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
            embedded ? "" : "border-t border-[#E2E8EE] pt-4"
          }`}
        >
          <div className="flex overflow-x-auto no-scrollbar items-center gap-1.5 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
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
                className={`min-h-[34px] shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  filter === tab.id
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="flex min-h-[38px] w-full sm:max-w-xs items-center gap-2 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3.5 py-1.5 focus-within:border-[#0D4F8B] focus-within:ring-2 focus-within:ring-[#0D4F8B]/40">
            <Search className="h-3.5 w-3.5 text-[#4E5D6C] shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search person, guardian, or ID..."
              aria-label="Search consent records"
              className="w-full bg-transparent text-xs text-[#111820] focus-visible:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="rounded-2xl border border-[#E2E8EE] bg-white shadow-2xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4E5D6C]">
            No consent records match your current filter.
          </div>
        ) : (
          <div>
            <div className="hidden md:grid md:grid-cols-[120px_1.1fr_1.3fr_140px_165px] border-b border-[#E2E8EE] bg-[#F7F9FB] text-[11px] font-semibold uppercase tracking-wider text-[#4E5D6C]">
              <div className="px-4 py-3.5">Entry</div>
              <div className="px-4 py-3.5">Person / Guardian</div>
              <div className="px-4 py-3.5">Media Asset</div>
              <div className="px-4 py-3.5">Status</div>
              <div className="px-4 py-3.5 text-right">Action</div>
            </div>
            <ul className="divide-y divide-[#E2E8EE]">
              {filtered.map((rec) => (
                <li
                  key={rec.id}
                  className="p-4 md:p-0 md:grid md:grid-cols-[120px_1.1fr_1.3fr_140px_165px] md:items-center hover:bg-[#F7F9FB] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 md:block md:px-4 md:py-3.5 tabular-nums text-xs">
                    <div>
                      <p className="font-semibold text-[#111820]">{rec.id}</p>
                      <p className="text-[#4E5D6C]">{rec.date}</p>
                    </div>
                    <div className="md:hidden">
                      {rec.consentWithdrawn ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3F2] px-2.5 py-1 font-semibold text-[#B42318]">
                          Withdrawn (Hidden)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-2.5 py-1 font-semibold text-[#175C3E]">
                          Active Consent
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 md:mt-0 md:px-4 md:py-3.5">
                    <p className="font-semibold text-sm text-[#111820]">
                      {rec.consentPersonName ?? rec.projectOrBusiness}
                    </p>
                    {rec.isMinor && (
                      <p className="mt-0.5 text-xs font-medium text-[#946208]">
                        Minor · Guardian: {rec.guardianName}
                      </p>
                    )}
                  </div>

                  <div className="mt-2.5 md:mt-0 md:px-4 md:py-3.5 text-xs text-[#4E5D6C]">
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
                  </div>

                  <div className="hidden md:block px-4 py-3.5 text-xs">
                    {rec.consentWithdrawn ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3F2] px-2.5 py-1 font-semibold text-[#B42318]">
                        Withdrawn (Hidden)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-2.5 py-1 font-semibold text-[#175C3E]">
                        Active Consent
                      </span>
                    )}
                  </div>

                  <div className="mt-3 md:mt-0 md:px-4 md:py-3.5 md:text-right">
                    <button
                      type="button"
                      disabled={role === "viewer"}
                      onClick={() => toggleConsentWithdrawal(rec.id)}
                      className={`w-full md:w-auto min-h-[38px] rounded-full border px-3.5 py-2 text-xs font-semibold disabled:opacity-45 cursor-pointer transition-colors ${
                        rec.consentWithdrawn
                          ? "border-[#175C3E]/30 bg-white text-[#175C3E] hover:bg-[#E8F4EE]"
                          : "border-[#B42318]/30 bg-white text-[#B42318] hover:bg-[#FEF3F2]"
                      }`}
                    >
                      {rec.consentWithdrawn ? "Restore Consent" : "Withdraw Consent"}
                    </button>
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
