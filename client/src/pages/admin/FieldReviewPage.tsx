import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  GitCompareArrows,
  MapPin,
  ShieldCheck,
  WifiOff,
  XCircle
} from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS } from "../../data/mockSrcaData";

export function FieldReviewPage() {
  const { fieldEntries, conflicts, role, approveFieldEntry, rejectFieldEntry, resolveConflict } =
    usePrototype();

  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});
  const pending = fieldEntries.filter((e) => e.reviewStatus === "pending");
  const approvedCount = fieldEntries.filter((e) => e.reviewStatus === "approved").length;
  const openConflicts = conflicts.filter((c) => !c.resolvedChoice).length;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-[#111820]">
            Field Entry Review &amp; Conflicts
          </h1>
          <p className="mt-1 text-sm text-[#4E5D6C]">
            Approving a field report updates public KPI counters, maps, and consented stories
            automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF5E6] px-3 py-1.5 text-[#946208]">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{pending.length} pending</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4EE] px-3 py-1.5 text-[#175C3E]">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{approvedCount} approved</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2F9] px-3 py-1.5 text-[#0F4477]">
            <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{openConflicts} open conflicts</span>
          </span>
        </div>
      </section>

      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs space-y-4">
        <h2 className="text-lg font-bold text-[#111820]">
          Pending Field Entries ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 text-center text-sm text-[#4E5D6C]">
            All synced field entries have been reviewed.
          </div>
        ) : (
          <div className="space-y-4">
            {pending.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-5 lg:flex-row lg:items-start"
              >
                <div className="flex flex-1 gap-4 min-w-0">
                  {entry.photoUrl && (
                    <div className="flex shrink-0 gap-2">
                      {entry.beforePhotoUrl && (
                        <img
                          src={entry.beforePhotoUrl}
                          alt="Before repair"
                          className="h-24 w-24 rounded-xl object-cover border border-[#E2E8EE]"
                        />
                      )}
                      <img
                        src={entry.photoUrl}
                        alt={entry.photoAlt ?? entry.projectOrBusiness}
                        className="h-24 w-28 rounded-xl object-cover border border-[#E2E8EE]"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                      <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#0F4477] ring-1 ring-[#D2E0EE]">
                        {entry.id}
                      </span>
                      <span className="font-semibold text-[#0F4477]">
                        {PILLAR_LABELS[entry.pillar]}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#4E5D6C]">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {entry.siteName} ({entry.province})
                        </span>
                      </span>
                      {entry.photoPendingWifi && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF5E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#946208]">
                          <WifiOff className="h-3 w-3" aria-hidden="true" />
                          <span>Photo awaiting Wi-Fi</span>
                        </span>
                      )}
                    </div>

                    <p className="text-base font-bold text-[#111820]">{entry.projectOrBusiness}</p>
                    <p className="text-sm leading-relaxed text-[#4E5D6C]">{entry.note}</p>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs tabular-nums">
                      <span className="rounded-lg bg-white px-2.5 py-1 text-[#111820] ring-1 ring-[#E2E8EE]">
                        Served: <strong>{entry.peopleServed}</strong>
                      </span>
                      {(entry.waterSystemsBuilt ?? 0) > 0 && (
                        <span className="rounded-lg bg-white px-2.5 py-1 text-[#111820] ring-1 ring-[#E2E8EE]">
                          WASH stations: <strong>{entry.waterSystemsBuilt}</strong>
                        </span>
                      )}
                      {(entry.employeesCount ?? 0) > 0 && (
                        <span className="rounded-lg bg-white px-2.5 py-1 text-[#111820] ring-1 ring-[#E2E8EE]">
                          Staff: <strong>{entry.employeesCount}</strong>
                        </span>
                      )}
                      {(entry.monthlyRevenueSbd ?? 0) > 0 && (
                        <span className="rounded-lg bg-white px-2.5 py-1 text-[#111820] ring-1 ring-[#E2E8EE]">
                          SBD <strong>{entry.monthlyRevenueSbd}</strong>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[#4E5D6C]">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#175C3E]" aria-hidden="true" />
                        <span>
                          By {entry.recordedBy} · Consent:{" "}
                          {entry.consentPersonName ?? "None (metrics only)"}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 shrink-0 sm:w-64">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={role === "viewer"}
                      onClick={() => approveFieldEntry(entry.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#175C3E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#11452F] disabled:opacity-45 cursor-pointer transition-colors"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Approve &amp; Publish</span>
                    </button>
                    <button
                      type="button"
                      disabled={role === "viewer"}
                      onClick={() => rejectFieldEntry(entry.id, rejectNotes[entry.id])}
                      className="inline-flex items-center justify-center gap-1 rounded-full border border-[#B42318]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-45 cursor-pointer transition-colors"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reject</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Optional return note to field officer..."
                    aria-label={`Return note for ${entry.id}`}
                    value={rejectNotes[entry.id] ?? ""}
                    onChange={(e) =>
                      setRejectNotes((prev) => ({ ...prev, [entry.id]: e.target.value }))
                    }
                    className="rounded-xl border border-[#E2E8EE] bg-white px-3 py-2 text-xs text-[#111820]"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <GitCompareArrows className="h-5 w-5 text-[#0F4477]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#111820]">Offline Sync Conflict Queue</h2>
        </div>

        {conflicts.map((c) => (
          <div key={c.id} className="rounded-2xl border border-[#E2E8EE] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#946208] tabular-nums">
                  {c.entryId} · {c.fieldLabel}
                </p>
                <p className="mt-0.5 font-bold text-[#111820]">{c.projectOrBusiness}</p>
              </div>
              {c.resolvedChoice ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-3 py-1 text-xs font-semibold text-[#175C3E]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Resolved with Version {c.resolvedChoice}</span>
                </span>
              ) : (
                <span className="rounded-full bg-[#FBF5E6] px-3 py-1 text-xs font-semibold text-[#946208]">
                  Awaiting side-by-side decision
                </span>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div
                className={`rounded-xl border p-4 space-y-2.5 text-xs ${
                  c.resolvedChoice === "A"
                    ? "border-[#175C3E] bg-[#E8F4EE]/50"
                    : "border-[#E2E8EE] bg-[#F7F9FB]"
                }`}
              >
                <p className="font-bold text-[#111820]">
                  Version A · {c.versionA.editor} ({c.versionA.device})
                </p>
                <p className="text-[#4E5D6C] tabular-nums">{c.versionA.capturedAt}</p>
                <p className="tabular-nums text-[#111820]">
                  People served: <strong>{c.versionA.peopleServed}</strong> · Employees:{" "}
                  <strong>{c.versionA.employeesCount}</strong>
                </p>
                <p className="text-[#4E5D6C] leading-relaxed">{c.versionA.note}</p>
                <button
                  type="button"
                  disabled={role === "viewer"}
                  onClick={() => resolveConflict(c.id, "A")}
                  className="rounded-full border border-[#0F4477] bg-white px-4 py-1.5 font-semibold text-[#0F4477] hover:bg-[#EBF2F9] cursor-pointer disabled:opacity-45 transition-colors"
                >
                  Keep Version A
                </button>
              </div>

              <div
                className={`rounded-xl border p-4 space-y-2.5 text-xs ${
                  c.resolvedChoice === "B"
                    ? "border-[#175C3E] bg-[#E8F4EE]/50"
                    : "border-[#E2E8EE] bg-[#F7F9FB]"
                }`}
              >
                <p className="font-bold text-[#111820]">
                  Version B · {c.versionB.editor} ({c.versionB.device})
                </p>
                <p className="text-[#4E5D6C] tabular-nums">{c.versionB.capturedAt}</p>
                <p className="tabular-nums text-[#111820]">
                  People served: <strong>{c.versionB.peopleServed}</strong> · Employees:{" "}
                  <strong>{c.versionB.employeesCount}</strong>
                </p>
                <p className="text-[#4E5D6C] leading-relaxed">{c.versionB.note}</p>
                <button
                  type="button"
                  disabled={role === "viewer"}
                  onClick={() => resolveConflict(c.id, "B")}
                  className="rounded-full bg-[#0F4477] px-4 py-1.5 font-semibold text-white hover:bg-[#0B335A] cursor-pointer disabled:opacity-45 transition-colors"
                >
                  Keep Version B
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
