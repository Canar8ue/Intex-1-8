import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS } from "../../data/mockSrcaData";

export function FieldReviewPage() {
  const { fieldEntries, conflicts, role, approveFieldEntry, rejectFieldEntry, resolveConflict } =
    usePrototype();

  const pending = fieldEntries.filter((e) => e.reviewStatus === "pending");

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#DCDFD9] bg-white p-5">
        <h1 className="text-2xl font-bold text-[#141615]">Field Entry Review &amp; Conflicts</h1>
        <p className="mt-1 text-sm text-[#4B5552]">
          Approving an entry updates headline totals on the public site automatically.
        </p>
      </div>

      <section className="rounded-lg border border-[#DCDFD9] bg-white p-5 space-y-4">
        <h2 className="text-lg font-bold text-[#141615]">Pending Field Entries ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="text-sm text-[#4B5552]">All synced field entries have been reviewed.</p>
        ) : (
          <div className="space-y-3">
            {pending.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-4 rounded-md border border-[#DCDFD9] bg-[#F7F7F5] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-xs font-medium text-[#0E5A58] tabular-nums">
                    {entry.id} · {PILLAR_LABELS[entry.pillar]} · {entry.siteName}
                  </p>
                  <p className="mt-0.5 font-semibold text-[#141615]">{entry.projectOrBusiness}</p>
                  <p className="mt-1 text-sm text-[#4B5552]">{entry.note}</p>
                  <p className="mt-1 text-xs text-[#4B5552] tabular-nums">
                    People served: {entry.peopleServed} · Recorded by {entry.recordedBy} · Consent:{" "}
                    {entry.consentPersonName ?? "N/A"}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    disabled={role === "viewer"}
                    onClick={() => approveFieldEntry(entry.id)}
                    className="rounded-md bg-[#0E5A58] px-3 py-2 text-xs font-medium text-white hover:bg-[#0A4341] disabled:opacity-45 cursor-pointer"
                  >
                    Approve &amp; Publish
                  </button>
                  <button
                    type="button"
                    disabled={role === "viewer"}
                    onClick={() => rejectFieldEntry(entry.id)}
                    className="rounded-md border border-[#DCDFD9] bg-white px-3 py-2 text-xs font-medium text-[#B42318] disabled:opacity-45 cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-lg border border-[#DCDFD9] bg-white p-5 space-y-4">
        <h2 className="text-lg font-bold text-[#141615]">Offline Sync Conflict Queue</h2>
        {conflicts.map((c) => (
          <div key={c.id} className="rounded-md border border-[#DCDFD9] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-[#9E5E16]">
                  {c.entryId} · {c.fieldLabel}
                </p>
                <p className="font-semibold text-[#141615]">{c.projectOrBusiness}</p>
              </div>
              {c.resolvedChoice && (
                <span className="rounded bg-[#E8F2F1] px-2.5 py-1 text-xs font-semibold text-[#0E5A58]">
                  Resolved with Version {c.resolvedChoice}
                </span>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-md border border-[#DCDFD9] bg-[#F7F7F5] p-4 space-y-2 text-xs">
                <p className="font-semibold text-[#141615]">
                  Version A — {c.versionA.editor} ({c.versionA.device})
                </p>
                <p className="text-[#4B5552]">{c.versionA.capturedAt}</p>
                <p className="tabular-nums">
                  People served: <strong>{c.versionA.peopleServed}</strong> · Employees:{" "}
                  <strong>{c.versionA.employeesCount}</strong>
                </p>
                <p className="text-[#4B5552]">{c.versionA.note}</p>
                <button
                  type="button"
                  disabled={role === "viewer"}
                  onClick={() => resolveConflict(c.id, "A")}
                  className="rounded border border-[#0E5A58] bg-white px-3 py-1.5 font-medium text-[#0E5A58] cursor-pointer disabled:opacity-45"
                >
                  Keep Version A
                </button>
              </div>

              <div className="rounded-md border border-[#DCDFD9] bg-[#F7F7F5] p-4 space-y-2 text-xs">
                <p className="font-semibold text-[#141615]">
                  Version B — {c.versionB.editor} ({c.versionB.device})
                </p>
                <p className="text-[#4B5552]">{c.versionB.capturedAt}</p>
                <p className="tabular-nums">
                  People served: <strong>{c.versionB.peopleServed}</strong> · Employees:{" "}
                  <strong>{c.versionB.employeesCount}</strong>
                </p>
                <p className="text-[#4B5552]">{c.versionB.note}</p>
                <button
                  type="button"
                  disabled={role === "viewer"}
                  onClick={() => resolveConflict(c.id, "B")}
                  className="rounded bg-[#0E5A58] px-3 py-1.5 font-medium text-white cursor-pointer disabled:opacity-45"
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
