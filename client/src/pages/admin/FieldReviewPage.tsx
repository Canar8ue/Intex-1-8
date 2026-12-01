import { useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS } from "../../data/mockSrcaData";

export function FieldReviewPage() {
  const { fieldEntries, conflicts, role, approveFieldEntry, rejectFieldEntry, resolveConflict } =
    usePrototype();

  const [rejectNotes, setRejectNotes] = useState<Record<string, string>>({});
  const pending = fieldEntries.filter((e) => e.reviewStatus === "pending");

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#E2E8EE] bg-white p-5">
        <h1 className="text-2xl font-bold text-[#111820]">Field Entry Review &amp; Conflicts</h1>
        <p className="mt-1 text-sm text-[#4E5D6C]">
          Approving an entry updates headline totals and verified field stories on the public site automatically.
        </p>
      </div>

      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-5 space-y-4">
        <h2 className="text-lg font-bold text-[#111820]">Pending Field Entries ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-[#4E5D6C]">All synced field entries have been reviewed.</p>
        ) : (
          <div className="space-y-4">
            {pending.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 lg:flex-row lg:items-start"
              >
                <div className="flex flex-1 gap-4 min-w-0">
                  {entry.photoUrl && (
                    <div className="flex shrink-0 gap-2">
                      {entry.beforePhotoUrl && (
                        <img
                          src={entry.beforePhotoUrl}
                          alt="Before repair"
                          className="h-20 w-20 rounded-lg object-cover border border-[#E2E8EE]"
                        />
                      )}
                      <img
                        src={entry.photoUrl}
                        alt={entry.photoAlt ?? entry.projectOrBusiness}
                        className="h-20 w-24 rounded-lg object-cover border border-[#E2E8EE]"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0F4477] tabular-nums">
                      <span>{entry.id}</span>
                      <span>· {PILLAR_LABELS[entry.pillar]}</span>
                      <span>· {entry.siteName} ({entry.province})</span>
                      {entry.photoPendingWifi && (
                        <span className="rounded-full bg-[#FBF5E6] px-2 py-0.5 text-[10px] text-[#946208]">
                          Photo awaiting Wi-Fi
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-bold text-[#111820]">{entry.projectOrBusiness}</p>
                    <p className="mt-1 text-sm text-[#4E5D6C]">{entry.note}</p>
                    <p className="mt-1.5 text-xs text-[#4E5D6C] tabular-nums">
                      Served: <strong>{entry.peopleServed}</strong>
                      {(entry.waterSystemsBuilt ?? 0) > 0 && ` · WASH stations: ${entry.waterSystemsBuilt}`}
                      {(entry.employeesCount ?? 0) > 0 && ` · Staff: ${entry.employeesCount}`}
                      {(entry.monthlyRevenueSbd ?? 0) > 0 && ` · SBD ${entry.monthlyRevenueSbd}`}
                      {" · "}Recorded by {entry.recordedBy} · Consent:{" "}
                      {entry.consentPersonName ?? "None (metrics only)"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0 sm:w-64">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={role === "viewer"}
                      onClick={() => approveFieldEntry(entry.id)}
                      className="flex-1 rounded-full bg-[#175C3E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#11452F] disabled:opacity-45 cursor-pointer"
                    >
                      Approve &amp; Publish
                    </button>
                    <button
                      type="button"
                      disabled={role === "viewer"}
                      onClick={() => rejectFieldEntry(entry.id, rejectNotes[entry.id])}
                      className="rounded-full border border-[#E2E8EE] bg-white px-3.5 py-2 text-xs font-semibold text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-45 cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Optional return note to field officer..."
                    value={rejectNotes[entry.id] ?? ""}
                    onChange={(e) =>
                      setRejectNotes((prev) => ({ ...prev, [entry.id]: e.target.value }))
                    }
                    className="rounded-lg border border-[#DCE6EF] bg-white px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-5 space-y-4">
        <h2 className="text-lg font-bold text-[#111820]">Offline Sync Conflict Queue</h2>
        {conflicts.map((c) => (
          <div key={c.id} className="rounded-xl border border-[#E2E8EE] p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#946208]">
                  {c.entryId} · {c.fieldLabel}
                </p>
                <p className="font-bold text-[#111820]">{c.projectOrBusiness}</p>
              </div>
              {c.resolvedChoice && (
                <span className="rounded-full bg-[#E8F4EE] px-3 py-1 text-xs font-semibold text-[#175C3E]">
                  Resolved with Version {c.resolvedChoice}
                </span>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 space-y-2 text-xs">
                <p className="font-semibold text-[#111820]">
                  Version A — {c.versionA.editor} ({c.versionA.device})
                </p>
                <p className="text-[#4E5D6C]">{c.versionA.capturedAt}</p>
                <p className="tabular-nums">
                  People served: <strong>{c.versionA.peopleServed}</strong> · Employees:{" "}
                  <strong>{c.versionA.employeesCount}</strong>
                </p>
                <p className="text-[#4E5D6C]">{c.versionA.note}</p>
                <button
                  type="button"
                  disabled={role === "viewer"}
                  onClick={() => resolveConflict(c.id, "A")}
                  className="rounded-full border border-[#0F4477] bg-white px-3.5 py-1.5 font-semibold text-[#0F4477] cursor-pointer disabled:opacity-45"
                >
                  Keep Version A
                </button>
              </div>

              <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 space-y-2 text-xs">
                <p className="font-semibold text-[#111820]">
                  Version B — {c.versionB.editor} ({c.versionB.device})
                </p>
                <p className="text-[#4E5D6C]">{c.versionB.capturedAt}</p>
                <p className="tabular-nums">
                  People served: <strong>{c.versionB.peopleServed}</strong> · Employees:{" "}
                  <strong>{c.versionB.employeesCount}</strong>
                </p>
                <p className="text-[#4E5D6C]">{c.versionB.note}</p>
                <button
                  type="button"
                  disabled={role === "viewer"}
                  onClick={() => resolveConflict(c.id, "B")}
                  className="rounded-full bg-[#0F4477] px-3.5 py-1.5 font-semibold text-white cursor-pointer disabled:opacity-45"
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
