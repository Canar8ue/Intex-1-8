import { useState } from "react";
import { Link } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS } from "../../data/mockSrcaData";

export function FieldHomePage() {
  const { isOfflineMode, offlineQueue, fieldEntries, syncOfflineQueue } = usePrototype();
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const handleSync = () => {
    const count = syncOfflineQueue();
    setSyncNotice(
      count > 0
        ? `Synced ${count} entry(s) to Admin Review Queue with zero lost records.`
        : "Switch to Online mode to sync queued entries."
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-[#DCDFD9] bg-[#F7F7F5] p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0E5A58]">
          Low-Bandwidth Offline Storage
        </p>
        <p className="mt-1 text-sm text-[#141615]">
          Entries save locally to IndexedDB in airplane mode and compress photos under 150 KB.
        </p>
        <div className="mt-3 flex gap-2">
          <Link
            to="/field/new"
            className="flex-1 rounded-md bg-[#0E5A58] px-3 py-2.5 text-center text-sm font-medium text-white"
          >
            New Field Entry
          </Link>
          <button
            type="button"
            disabled={isOfflineMode || offlineQueue.length === 0}
            onClick={handleSync}
            className="rounded-md border border-[#DCDFD9] bg-white px-3 py-2.5 text-sm font-medium text-[#141615] disabled:opacity-45 cursor-pointer"
          >
            Sync ({offlineQueue.length})
          </button>
        </div>
        {syncNotice && <p className="mt-2 text-xs font-medium text-[#0E5A58]">{syncNotice}</p>}
      </div>

      <section className="space-y-2">
        <h1 className="text-base font-bold text-[#141615]">
          Local Device Queue ({offlineQueue.length})
        </h1>
        {offlineQueue.length === 0 ? (
          <p className="text-xs text-[#4B5552]">No unsynced entries remaining on this phone.</p>
        ) : (
          offlineQueue.map((item) => (
            <div key={item.id} className="rounded-md border border-[#9E5E16]/40 bg-[#FDF3E7] p-3 text-xs">
              <div className="flex justify-between font-semibold text-[#141615]">
                <span>{item.projectOrBusiness}</span>
                <span className="text-[#9E5E16]">Queued</span>
              </div>
              <p className="mt-1 text-[#4B5552]">
                {PILLAR_LABELS[item.pillar]} · People served: {item.peopleServed}
              </p>
              {item.photoCompressedKb && (
                <p className="mt-1 text-[#4B5552]">
                  Photo: {item.photoLabel} ({item.photoCompressedKb} KB WebP)
                </p>
              )}
              {item.voiceNoteTranscript && (
                <p className="mt-1 text-[#141615]">Voice transcript: &ldquo;{item.voiceNoteTranscript}&rdquo;</p>
              )}
            </div>
          ))
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-bold text-[#141615]">Recently Synced ({fieldEntries.length})</h2>
        {fieldEntries.slice(0, 3).map((e) => (
          <div key={e.id} className="rounded-md border border-[#DCDFD9] p-3 text-xs">
            <div className="flex justify-between font-medium">
              <span>{e.projectOrBusiness}</span>
              <span className="capitalize text-[#0E5A58]">{e.reviewStatus}</span>
            </div>
            <p className="mt-0.5 text-[#4B5552]">
              {e.id} · {e.siteName} · {e.date}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
