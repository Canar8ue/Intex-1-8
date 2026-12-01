import { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  Droplets,
  GraduationCap,
  Home,
  RefreshCw,
  Trash2,
  Upload,
  WifiOff
} from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS } from "../../data/mockSrcaData";

const QUICK_CAPTURES = [
  {
    template: "wash_build",
    title: "WASH Build",
    subtitle: "Tank, toilet, shower, sink",
    tone: "bg-[#E8F0F8] text-[#0F4477] border-[#D2E0EE]",
    icon: Droplets
  },
  {
    template: "home_repair",
    title: "Home Repair",
    subtitle: "Before/after cyclone fix",
    tone: "bg-[#E8F4EE] text-[#175C3E] border-[#CBE2D6]",
    icon: Home
  },
  {
    template: "p13_education",
    title: "P-13 School Aid",
    subtitle: "Fees, uniforms & guardian lock",
    tone: "bg-[#FBF5E6] text-[#946208] border-[#EFE0BC]",
    icon: GraduationCap
  },
  {
    template: "business_log",
    title: "Business Log",
    subtitle: "Staff, hours & SBD revenue",
    tone: "bg-[#F7F9FB] text-[#111820] border-[#DCE6EF]",
    icon: Briefcase
  }
];

export function FieldHomePage() {
  const {
    isOfflineMode,
    wifiOnlyPhotos,
    offlineQueue,
    fieldEntries,
    isSyncing,
    lastSyncedAt,
    syncOfflineQueue,
    uploadPendingWifiPhotos,
    removeOfflineQueueItem,
    runTenEntryOfflineTest,
    triggerOfflineConflictDemo
  } = usePrototype();

  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [showQaTools, setShowQaTools] = useState(false);

  const pendingSyncItems = offlineQueue.filter((item) => !item.textSyncedAwaitingPhoto);
  const awaitingPhotoItems = offlineQueue.filter((item) => item.textSyncedAwaitingPhoto);
  const returnedEntries = fieldEntries.filter((e) => e.reviewStatus === "rejected");

  const handleSyncNow = async () => {
    const res = await syncOfflineQueue();
    if (res.error) {
      setSyncNotice(`Sync failed: ${res.error}`);
      return;
    }
    const parts: string[] = [];
    if (res.synced > 0) parts.push(`${res.synced} synced`);
    if (res.deduplicated > 0) parts.push(`${res.deduplicated} deduplicated`);
    if (res.conflicts > 0) parts.push(`${res.conflicts} conflict(s) flagged in Admin`);
    if (res.deferredPhotos > 0) parts.push(`${res.deferredPhotos} photo(s) waiting for Wi-Fi`);
    setSyncNotice(
      parts.length > 0
        ? `${parts.join(" · ")} (${res.kbUsed} KB transferred).`
        : "Switch to Online mode to sync queued entries."
    );
  };

  const handleUploadDeferred = async () => {
    const count = await uploadPendingWifiPhotos();
    setSyncNotice(
      count > 0
        ? `Uploaded ${count} deferred WebP photo(s) to Admin Review.`
        : "No deferred photos pending."
    );
  };

  const handleTenEntryQa = () => {
    const added = runTenEntryOfflineTest();
    setSyncNotice(
      `Queued ${added} offline entries with compressed WebP photos in IndexedDB. Try refreshing the page while Offline, then switch Online and Sync!`
    );
  };

  const handleConflictQa = async () => {
    await triggerOfflineConflictDemo();
    setSyncNotice(
      "Queued a stale-revision offline edit (in Offline mode). Switch Online and click Sync Now to inspect the conflict in Admin Review."
    );
  };

  return (
    <div className="space-y-5">
      {/* 4 One-Tap SRCA Quick-Capture Cards */}
      <section aria-labelledby="quick-capture-heading">
        <div className="flex items-center justify-between">
          <h1 id="quick-capture-heading" className="text-sm font-bold text-[#111820]">
            Quick Field Capture
          </h1>
          <span className="text-[11px] font-medium text-[#4E5D6C]">Saved to IndexedDB</span>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          {QUICK_CAPTURES.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.template}
                to={`/field/new?template=${card.template}`}
                className={`flex flex-col justify-between rounded-xl border p-3 transition-transform active:scale-[0.99] ${card.tone}`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <div className="mt-2.5">
                  <p className="text-xs font-bold leading-tight">{card.title}</p>
                  <p className="mt-0.5 text-[11px] opacity-85 leading-snug">{card.subtitle}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Sync Controls & Status Banner */}
      <section className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[#111820]">
              Device Offline Queue ({offlineQueue.length})
            </p>
            <p className="text-[11px] text-[#4E5D6C]">
              {isOfflineMode
                ? "Offline — entries stay safe on device across reloads."
                : wifiOnlyPhotos
                  ? "Wi-Fi saver on — text syncs first, photos wait for Wi-Fi."
                  : lastSyncedAt
                    ? `Last synced ${lastSyncedAt.slice(11, 16)} UTC`
                    : "Ready to sync with SRCA server."}
            </p>
          </div>
          {isOfflineMode && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF5E6] px-2 py-0.5 text-[10px] font-semibold text-[#946208]">
              <WifiOff className="h-3 w-3" /> Airplane Mode
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isOfflineMode || pendingSyncItems.length === 0 || isSyncing}
            onClick={handleSyncNow}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F4477] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0B335A] disabled:opacity-45 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            <span>
              {isSyncing
                ? "Syncing..."
                : `Sync Now (${pendingSyncItems.length})`}
            </span>
          </button>

          {awaitingPhotoItems.length > 0 && (
            <button
              type="button"
              disabled={isOfflineMode || isSyncing}
              onClick={handleUploadDeferred}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#175C3E] bg-[#E8F4EE] px-3.5 py-2 text-xs font-semibold text-[#175C3E] disabled:opacity-45 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Photos ({awaitingPhotoItems.length})</span>
            </button>
          )}
        </div>

        {syncNotice && (
          <div
            role="status"
            className="rounded-lg border border-[#CBE2D6] bg-[#E8F4EE] px-3 py-2 text-xs font-medium text-[#175C3E]"
          >
            {syncNotice}
          </div>
        )}
      </section>

      {/* Returned / Action Needed by Admin */}
      {returnedEntries.length > 0 && (
        <section className="rounded-xl border border-[#F3C6C2] bg-[#FEF3F2] p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#B42318]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Returned by Admin ({returnedEntries.length})</span>
          </div>
          {returnedEntries.map((entry) => (
            <div key={entry.id} className="rounded-lg bg-white p-2.5 text-xs border border-[#F3C6C2]">
              <p className="font-semibold text-[#111820]">{entry.projectOrBusiness}</p>
              <p className="mt-0.5 text-[#B42318]">
                {entry.reviewNote || "Needs updated count, photo, or consent check before publishing."}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Local IndexedDB Queue Cards */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#4E5D6C]">
            Queued on This Phone
          </h2>
          <Link to="/field/new" className="text-xs font-semibold text-[#0F4477] hover:underline">
            + New entry
          </Link>
        </div>

        {offlineQueue.length === 0 ? (
          <div className="flex items-center gap-2 rounded-xl border border-[#E2E8EE] bg-white p-3 text-xs text-[#4E5D6C]">
            <CheckCircle2 className="h-4 w-4 text-[#175C3E] shrink-0" />
            <span>All captured entries are synced to the server.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {offlineQueue.map((item) => (
              <div
                key={item.clientUuid}
                className="flex items-start gap-3 rounded-xl border border-[#EFE0BC] bg-[#FBF5E6]/65 p-3 text-xs"
              >
                {item.photoDataUrl && (
                  <img
                    src={item.photoDataUrl}
                    alt={item.photoLabel || "Queued WebP capture"}
                    className="h-12 w-12 shrink-0 rounded-lg object-cover border border-[#E2E8EE]"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-[#111820] truncate">{item.projectOrBusiness}</p>
                    <button
                      type="button"
                      onClick={() => removeOfflineQueueItem(item.clientUuid)}
                      aria-label={`Remove queued item ${item.projectOrBusiness}`}
                      className="text-[#4E5D6C] hover:text-[#B42318] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-0.5 text-[#4E5D6C] tabular-nums">
                    {PILLAR_LABELS[item.pillar]} · {item.siteName} · {item.peopleServed} served
                    {item.photoCompressedKb ? ` · ${item.photoCompressedKb} KB WebP` : ""}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        item.textSyncedAwaitingPhoto
                          ? "bg-[#E8F0F8] text-[#0F4477]"
                          : "bg-[#EFE0BC] text-[#946208]"
                      }`}
                    >
                      {item.textSyncedAwaitingPhoto
                        ? "Text synced · awaiting Wi-Fi photo"
                        : item.targetEntryId
                          ? "Offline edit queued"
                          : "Queued offline (IndexedDB)"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* QA & Acceptance Test Tools */}
      <section className="rounded-xl border border-[#DCE6EF] bg-white p-3">
        <button
          type="button"
          onClick={() => setShowQaTools((v) => !v)}
          className="flex w-full items-center justify-between text-left text-xs font-semibold text-[#0F4477] cursor-pointer"
        >
          <span>QA &amp; Acceptance Test Tools (10-Entry &amp; Conflict)</span>
          <span>{showQaTools ? "Hide" : "Show"}</span>
        </button>

        {showQaTools && (
          <div className="mt-3 space-y-2 border-t border-[#E2E8EE] pt-3 text-xs">
            <p className="text-[#4E5D6C] leading-relaxed">
              Verify the INTEX airplane-mode test or generate a stale-revision edit conflict without leaving this phone view.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleTenEntryQa}
                className="rounded-lg border border-[#0F4477] bg-[#E8F0F8] px-2.5 py-2 font-semibold text-[#0F4477] hover:bg-[#DCE8F5] cursor-pointer"
              >
                Queue 10 Offline Entries
              </button>
              <button
                type="button"
                onClick={handleConflictQa}
                className="rounded-lg border border-[#946208] bg-[#FBF5E6] px-2.5 py-2 font-semibold text-[#946208] hover:bg-[#F5E9C9] cursor-pointer"
              >
                Simulate Conflict Edit
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Recently Synced Entries from Server */}
      <section className="space-y-2 pb-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#4E5D6C]">
          Server Records ({fieldEntries.length})
        </h2>
        <div className="space-y-2">
          {fieldEntries.slice(0, 6).map((e) => (
            <div
              key={e.id}
              className="flex items-center gap-3 rounded-xl border border-[#E2E8EE] bg-white p-2.5 text-xs"
            >
              {e.photoUrl && !e.consentWithdrawn && (
                <img
                  src={e.photoUrl}
                  alt={e.photoAlt ?? e.projectOrBusiness}
                  className="h-10 w-10 shrink-0 rounded-lg object-cover border border-[#E2E8EE]"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#111820] truncate">
                    {e.projectOrBusiness}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                      e.reviewStatus === "approved"
                        ? "bg-[#E8F4EE] text-[#175C3E]"
                        : e.reviewStatus === "rejected"
                          ? "bg-[#FEF3F2] text-[#B42318]"
                          : "bg-[#FBF5E6] text-[#946208]"
                    }`}
                  >
                    {e.reviewStatus}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#4E5D6C] tabular-nums truncate">
                  {e.id} · {e.siteName} · {e.date}
                  {e.photoPendingWifi ? " · Photo awaiting Wi-Fi" : ""}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
