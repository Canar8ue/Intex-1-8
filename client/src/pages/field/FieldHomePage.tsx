import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CloudUpload,
  Droplets,
  Mic,
  RefreshCw,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { FIELD_STRINGS } from "../../lib/fieldI18n";

export function FieldHomePage() {
  const {
    isOfflineMode,
    isSyncing,
    fieldEntries,
    offlineQueue,
    conflicts,
    fieldLang,
    syncOfflineQueue,
    uploadPendingWifiPhotos,
    runTenEntryOfflineTest,
    triggerOfflineConflictDemo,
    resolveConflict,
  } = usePrototype();

  const t = FIELD_STRINGS[fieldLang];
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [showQaTools, setShowQaTools] = useState(false);

  const pendingToSync = offlineQueue.filter((item) => !item.textSyncedAwaitingPhoto);
  const deferredPhotos = offlineQueue.filter((item) => item.textSyncedAwaitingPhoto);
  const returnedEntries = fieldEntries.filter((e) => e.reviewStatus === "rejected");
  const openConflicts = conflicts.filter((c) => !c.resolvedChoice);

  const handleSyncAll = async () => {
    const outcome = await syncOfflineQueue();
    if (outcome.error) {
      setSyncMessage(outcome.error);
    } else if (outcome.synced > 0) {
      setSyncMessage(
        fieldLang === "pis"
          ? `${outcome.synced} ripot go lo ofis finis (${outcome.kbUsed} KB).`
          : outcome.synced === 1
            ? `Sent 1 report to the office (${outcome.kbUsed} KB).`
            : `Sent ${outcome.synced} reports to the office (${outcome.kbUsed} KB).`
      );
    } else if (outcome.deduplicated > 0) {
      setSyncMessage(
        fieldLang === "pis" ? "Evri ripot i stap finis lo ofis." : "Already sent — no duplicates."
      );
    }
  };

  const handleUploadWifiPhotos = async () => {
    const uploaded = await uploadPendingWifiPhotos();
    if (uploaded > 0) {
      setSyncMessage(
        fieldLang === "pis"
          ? `${uploaded} piksa go finis lo Wi-Fi.`
          : `${uploaded} waiting photo(s) sent on Wi-Fi.`
      );
    }
  };

  const categoryCards = [
    {
      template: "wash_build",
      title: t.catWashTitle,
      sub: t.catWashSub,
      icon: Droplets,
      cardClass: "border-[#9CD2EC] bg-[#EEF8FD] text-[#0A4E75]",
      iconBg: "bg-[#0A5C8A] text-white",
    },
    {
      template: "home_repair",
      title: t.catHomeTitle,
      sub: t.catHomeSub,
      icon: Wrench,
      cardClass: "border-[#F0CFA0] bg-[#FFF8EC] text-[#78460A]",
      iconBg: "bg-[#C26D10] text-white",
    },
    {
      template: "p13_education",
      title: t.catSchoolTitle,
      sub: t.catSchoolSub,
      icon: BookOpen,
      cardClass: "border-[#9ADAC2] bg-[#EDFAF4] text-[#0B5A42]",
      iconBg: "bg-[#0E7C5B] text-white",
    },
    {
      template: "business_log",
      title: t.catBizTitle,
      sub: t.catBizSub,
      icon: Briefcase,
      cardClass: "border-[#BFCFE0] bg-[#F2F6FA] text-[#173A54]",
      iconBg: "bg-[#2C5678] text-white",
    },
  ] as const;

  const recentItems = [
    ...pendingToSync.map((item) => ({
      id: item.clientUuid,
      title: item.siteName || item.province,
      subtitle: `${item.projectOrBusiness} · ${item.peopleServed} ${fieldLang === "pis" ? "pipol" : "helped"}`,
      status: "phone" as const,
      reviewNote: undefined as string | undefined,
    })),
    ...fieldEntries.slice(0, 5).map((e) => ({
      id: e.id,
      title: e.siteName || e.province,
      subtitle: `${e.projectOrBusiness} · ${e.peopleServed} ${fieldLang === "pis" ? "pipol" : "helped"}`,
      status: e.reviewStatus,
      reviewNote: e.reviewNote,
    })),
  ].slice(0, 6);

  return (
    <div className="space-y-4">
      {/* Greeting */}
      <section>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0F2C3F]">
          {t.greetingTitle}
        </h1>
        <p className="mt-1 text-sm text-[#42586A]">{t.greetingSub}</p>
      </section>

      {/* Prominent Voice Shortcut */}
      <Link
        to="/field/new?voice=1"
        className="flex min-h-[68px] items-center gap-3.5 rounded-2xl border-2 border-[#0E7C5B] bg-[#0E7C5B] p-4 text-white shadow-sm transition active:scale-[0.99] hover:bg-[#0B674B]"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/20">
          <Mic className="h-6 w-6 text-white" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-base font-extrabold">{t.speakShortcut}</div>
          <div className="text-xs text-white/90">{t.speakShortcutSub}</div>
        </div>
      </Link>

      {/* 2x2 Picture Category Cards */}
      <section aria-label="Work categories" className="grid grid-cols-2 gap-3">
        {categoryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.template}
              to={`/field/new?template=${card.template}`}
              className={`flex min-h-[126px] flex-col justify-between rounded-2xl border-2 p-3.5 shadow-xs transition active:scale-[0.98] ${card.cardClass}`}
            >
              <span
                className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${card.iconBg}`}
              >
                <Icon className="h-6 w-6" />
              </span>
              <div className="mt-3">
                <div className="text-base font-extrabold leading-tight">{card.title}</div>
                <div className="mt-1 text-xs leading-snug opacity-85">{card.sub}</div>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Calm Sync Card */}
      <section className="rounded-2xl border border-[#D3E0EB] bg-white p-4 shadow-xs">
        {pendingToSync.length === 0 && deferredPhotos.length === 0 ? (
          <div className="flex items-center gap-3 text-[#0B6649]">
            <CheckCircle2 className="h-7 w-7 shrink-0" />
            <div>
              <div className="text-base font-bold">{t.allSentTitle}</div>
              <div className="text-xs text-[#3F5F55]">{t.allSentSub}</div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingToSync.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-base font-bold text-[#8A4B08]">
                      {t.unsentTitle} ({pendingToSync.length})
                    </div>
                    <p className="text-xs text-[#5B4930]">{t.unsentSub}</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isOfflineMode || isSyncing}
                  onClick={handleSyncAll}
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#0E7C5B] px-4 text-sm font-extrabold text-white shadow-xs transition disabled:cursor-not-allowed disabled:bg-[#9FB5AD] hover:bg-[#0B674B]"
                >
                  <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
                  <span>
                    {isSyncing
                      ? t.sendingNow
                      : `${t.sendAllNow} (${pendingToSync.length})`}
                  </span>
                </button>
              </div>
            )}

            {deferredPhotos.length > 0 && (
              <div className="space-y-2 rounded-xl border border-[#C6E0EE] bg-[#F2F9FD] p-3">
                <div className="text-sm font-bold text-[#0A5C8A]">
                  {t.photosWaitingTitle} ({deferredPhotos.length})
                </div>
                <p className="text-xs text-[#395970]">{t.photosWaitingSub}</p>
                <button
                  type="button"
                  disabled={isOfflineMode || isSyncing}
                  onClick={handleUploadWifiPhotos}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0A5C8A] px-4 text-xs font-extrabold text-white disabled:bg-[#9EB4C4]"
                >
                  <CloudUpload className="h-4 w-4" />
                  <span>
                    {t.uploadPhotosNow} ({deferredPhotos.length})
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {syncMessage && (
          <div className="mt-3 rounded-xl bg-[#E8F6EF] px-3 py-2 text-xs font-semibold text-[#0B6649]">
            {syncMessage}
          </div>
        )}
      </section>

      {/* Returned by Office Alert */}
      {returnedEntries.length > 0 && (
        <section className="rounded-2xl border-2 border-[#E3B26B] bg-[#FFF8EB] p-4">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#8A4B08]">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>
              {t.returnedAlertTitle} ({returnedEntries.length})
            </span>
          </div>
          <div className="mt-2.5 space-y-2">
            {returnedEntries.slice(0, 3).map((entry) => (
              <div key={entry.id} className="rounded-xl bg-white p-3 shadow-xs">
                <div className="text-sm font-bold text-[#0F2C3F]">
                  {entry.siteName} — {entry.projectOrBusiness}
                </div>
                {entry.reviewNote && (
                  <p className="mt-1 text-xs font-medium text-[#7D440B]">{entry.reviewNote}</p>
                )}
                <Link
                  to={`/field/new?template=${entry.templateType || "general"}&fix=${encodeURIComponent(entry.id)}`}
                  className="mt-2 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#C26D10] px-3.5 text-xs font-bold text-white"
                >
                  {t.returnedAlertBtn}
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Simple Open Conflict Prompt (only visible if there's an actual conflict) */}
      {openConflicts.length > 0 && (
        <section className="rounded-2xl border-2 border-[#D9822B] bg-[#FFF4E5] p-4">
          <div className="text-sm font-extrabold text-[#7A3F06]">{t.conflictTitle}</div>
          <p className="mt-0.5 text-xs text-[#5B4125]">{t.conflictExplain}</p>
          {openConflicts.slice(0, 1).map((c) => (
            <div key={c.id} className="mt-2 space-y-2 text-xs text-[#4A3219]">
              <p className="font-semibold">{c.projectOrBusiness} — {c.fieldLabel}</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => resolveConflict(c.id, "A")}
                  className="min-h-[46px] rounded-xl border border-[#CBD8E3] bg-white p-2 text-left font-bold"
                >
                  {t.conflictKeepOffice} ({c.versionA.peopleServed})
                </button>
                <button
                  type="button"
                  onClick={() => resolveConflict(c.id, "B")}
                  className="min-h-[46px] rounded-xl border border-[#0E7C5B] bg-[#E8F6EF] p-2 text-left font-bold text-[#0B6649]"
                >
                  {t.conflictKeepYours} ({c.versionB.peopleServed})
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Recent Reports */}
      <section className="rounded-2xl border border-[#D3E0EB] bg-white p-4 shadow-xs">
        <h2 className="text-base font-extrabold text-[#0F2C3F]">{t.recentReportsTitle}</h2>
        <div className="mt-2.5 divide-y divide-[#EEF3F7]">
          {recentItems.map((item) => {
            const badge =
              item.status === "phone"
                ? { label: t.statusOnPhone, cls: "bg-[#FFF3DC] text-[#8A4B08]" }
                : item.status === "approved"
                  ? { label: t.statusApproved, cls: "bg-[#E6F7F0] text-[#0B6649]" }
                  : item.status === "rejected"
                    ? { label: t.statusNeedsFix, cls: "bg-[#FDECEC] text-[#9B1C1C]" }
                    : { label: t.statusWaiting, cls: "bg-[#EAF3FA] text-[#0A5C8A]" };
            return (
              <div key={item.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-[#0F2C3F]">{item.title}</div>
                  <div className="truncate text-xs text-[#4E5D6C]">{item.subtitle}</div>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${badge.cls}`}>
                  {badge.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Discreet Demo & QA Tools (collapsed for normal field staff) */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setShowQaTools((v) => !v)}
          className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-2 text-xs font-semibold text-[#5A6E7F] hover:text-[#0F2C3F]"
        >
          <span>{t.qaToggle}</span>
          {showQaTools ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showQaTools && (
          <div className="mt-1 space-y-2 rounded-2xl border border-[#D5E1EB] bg-white p-3.5">
            <p className="text-xs text-[#4E5D6C]">{t.qaHint}</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  const count = runTenEntryOfflineTest();
                  setSyncMessage(`Queued ${count} test reports on phone.`);
                }}
                className="min-h-[44px] rounded-xl border border-[#BBD0E0] bg-[#F4F8FB] px-3 text-xs font-bold text-[#0A5C8A]"
              >
                {t.qaSimulate10}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await triggerOfflineConflictDemo();
                  setSyncMessage("Simulated an offline edit conflict on phone.");
                }}
                className="min-h-[44px] rounded-xl border border-[#E6C79A] bg-[#FFF8EB] px-3 text-xs font-bold text-[#8A4B08]"
              >
                {t.qaSimulateConflict}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
