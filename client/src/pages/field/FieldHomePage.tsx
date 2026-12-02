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
  ShieldAlert,
  Trash2,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { usePrototype } from "../../context/PrototypeContext";
import { formatDisplayDate } from "../../lib/dateFormat";
import { FIELD_STRINGS } from "../../lib/fieldI18n";

export function FieldHomePage() {
  const {
    isOfflineMode,
    isSyncing,
    fieldEntries,
    offlineQueue,
    conflicts,
    fieldLang,
    currentFieldAccount,
    syncOfflineQueue,
    uploadPendingWifiPhotos,
    removeOfflineQueueItem,
  } = usePrototype();

  const t = FIELD_STRINGS[fieldLang];
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [showRecent, setShowRecent] = useState(true);
  const [confirmDiscardUuid, setConfirmDiscardUuid] = useState<string | null>(null);

  const pendingToSync = offlineQueue.filter((item) => !item.textSyncedAwaitingPhoto);
  const deferredPhotos = offlineQueue.filter((item) => item.textSyncedAwaitingPhoto);
  const returnedEntries = fieldEntries.filter((e) => e.reviewStatus === "rejected");
  const openConflicts = conflicts.filter((c) => !c.resolvedChoice);
  const hasActionNeeded =
    pendingToSync.length > 0 ||
    deferredPhotos.length > 0 ||
    returnedEntries.length > 0 ||
    openConflicts.length > 0;

  const firstName = currentFieldAccount?.displayName.split(/\s+/)[0] || "";
  const greetingPrefix = fieldLang === "pis" ? "Halo" : "Hi";

  const handleSyncAll = async () => {
    const outcome = await syncOfflineQueue();
    if (outcome.error) {
      setSyncMessage(outcome.error);
    } else if (outcome.synced > 0) {
      setSyncMessage(
        fieldLang === "pis"
          ? `${outcome.synced} ripot go lo ofis finis.`
          : outcome.synced === 1
            ? "Sent 1 report to the office."
            : `Sent ${outcome.synced} reports to the office.`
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
          : `Sent ${uploaded} waiting photo(s) on Wi-Fi.`
      );
    }
  };

  const categoryCards = [
    {
      template: "wash_build",
      title: t.catWashTitle,
      sub: t.catWashSub,
      icon: Droplets,
      cardClass: "border-[#E3E7EC] border-t-4 border-t-[#0D4F8B] bg-white text-[#0E2A47]",
      iconBg: "bg-[#E8F2FC] text-[#0D4F8B]",
    },
    {
      template: "home_repair",
      title: t.catHomeTitle,
      sub: t.catHomeSub,
      icon: Wrench,
      cardClass: "border-[#E3E7EC] border-t-4 border-t-[#B83B28] bg-white text-[#0E2A47]",
      iconBg: "bg-[#FCECE8] text-[#B83B28]",
    },
    {
      template: "p13_education",
      title: t.catSchoolTitle,
      sub: t.catSchoolSub,
      icon: BookOpen,
      cardClass: "border-[#E3E7EC] border-t-4 border-t-[#136F4A] bg-white text-[#0E2A47]",
      iconBg: "bg-[#EBF4E7] text-[#136F4A]",
    },
    {
      template: "business_log",
      title: t.catBizTitle,
      sub: t.catBizSub,
      icon: Briefcase,
      cardClass: "border-[#E3E7EC] border-t-4 border-t-[#0E2A47] bg-white text-[#0E2A47]",
      iconBg: "bg-[#EDF2F7] text-[#0E2A47]",
    },
  ] as const;

  const recentItems = [
    ...pendingToSync.map((item) => ({
      id: item.clientUuid,
      title: item.siteName || item.province,
      subtitle: `${item.peopleServed} ${fieldLang === "pis" ? "pipol" : "helped"} · ${formatDisplayDate(item.date)}`,
      status: "phone" as const,
      approvedDateLabel: null as string | null,
    })),
    ...fieldEntries.slice(0, 5).map((e) => ({
      id: e.id,
      title: e.siteName || e.province,
      subtitle: `${e.peopleServed} ${fieldLang === "pis" ? "pipol" : "helped"} · ${t.submittedOn} ${formatDisplayDate(e.date)}`,
      status: e.reviewStatus,
      approvedDateLabel:
        e.reviewStatus === "approved" && e.approvedAt
          ? `${t.approvedOn} ${formatDisplayDate(e.approvedAt)}`
          : null,
    })),
  ].slice(0, 5);

  return (
    <div className="space-y-4">
      <section>
        {firstName && (
          <p className="text-sm font-bold text-[#136F4A]">
            {greetingPrefix}, {firstName}
          </p>
        )}
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0E2A47]">
          {t.greetingTitle}
        </h1>
      </section>

      {/* 2x2 Picture Category Cards */}
      <section aria-label="Work categories" className="grid grid-cols-2 gap-3">
        {categoryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.template}
              to={`/field/new?template=${card.template}`}
              data-demo-target={`field-cat-${card.template}`}
              className={`flex min-h-[124px] flex-col justify-between rounded-2xl border p-3.5 shadow-xs transition active:scale-[0.97] hover:shadow-sm ${card.cardClass}`}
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

      {/* Slim 1-Tap Voice Shortcut */}
      <Link
        to="/field/new?voice=1"
        className="flex min-h-[58px] items-center gap-3 rounded-2xl bg-[#136F4A] px-4 py-3 text-white shadow-xs transition active:scale-[0.98] hover:bg-[#0E5639]"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
          <Mic className="h-5 w-5 text-white" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-extrabold">{t.speakShortcut}</div>
          <div className="truncate text-xs text-white/90">{t.speakShortcutSub}</div>
        </div>
      </Link>

      {/* Compact Single Status Section */}
      <section className="srca-card rounded-2xl p-3.5">
        {!hasActionNeeded ? (
          <div className="flex items-center gap-2.5 text-[#0B6649]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span className="text-sm font-bold">{t.allSentTitle}</span>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingToSync.length > 0 && (
              <div className="space-y-2">
                <div className="text-sm font-extrabold text-[#8A4B08]">
                  {t.unsentTitle} ({pendingToSync.length})
                </div>
                <div className="space-y-1.5">
                  {pendingToSync.map((qItem) => (
                    <div
                      key={qItem.clientUuid}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#ECE4D4] bg-[#FFFDF8] px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-bold text-[#0F2C3F]">
                          {qItem.siteName || qItem.province} · {qItem.projectOrBusiness}
                        </div>
                        <div className="text-[#4E5D6C]">
                          {qItem.date} · {qItem.peopleServed}{" "}
                          {fieldLang === "pis" ? "pipol" : "helped"}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setConfirmDiscardUuid(qItem.clientUuid)}
                        aria-label={`Discard queued report ${qItem.siteName || qItem.province}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#9B1C1C] hover:bg-[#FDECEC]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={isOfflineMode || isSyncing}
                  onClick={handleSyncAll}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0E7C5B] px-4 text-sm font-extrabold text-white disabled:bg-[#9FB5AD]"
                >
                  <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
                  <span>
                    {isSyncing ? t.sendingNow : `${t.sendAllNow} (${pendingToSync.length})`}
                  </span>
                </button>
              </div>
            )}

            {openConflicts.length > 0 && (
              <div className="rounded-xl border border-[#D9822B] bg-[#FFF4E5] p-3">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#7A3F06]">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  <span>
                    {t.conflictTitle} ({openConflicts.length})
                  </span>
                </div>
                <Link
                  to="/field/account"
                  className="mt-2 inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#8A4B08] px-3 text-xs font-bold text-white"
                >
                  {fieldLang === "pis" ? "Jekem Konflik lo Akaon" : "Resolve Conflict on Account"}
                </Link>
              </div>
            )}

            {deferredPhotos.length > 0 && (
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
            )}

            {returnedEntries.length > 0 && (
              <div className="rounded-xl border border-[#E3B26B] bg-[#FFF8EB] p-3">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#8A4B08]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    {t.returnedAlertTitle} ({returnedEntries.length})
                  </span>
                </div>
                <Link
                  to={`/field/new?template=${returnedEntries[0].templateType || "general"}&fix=${encodeURIComponent(returnedEntries[0].id)}`}
                  className="mt-2 inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#C26D10] px-3 text-xs font-bold text-white"
                >
                  {t.returnedAlertBtn}
                </Link>
              </div>
            )}
          </div>
        )}

        {syncMessage && (
          <div className="mt-2.5 rounded-xl bg-[#E8F6EF] px-3 py-2 text-xs font-semibold text-[#0B6649]">
            {syncMessage}
          </div>
        )}
      </section>

      {/* Collapsed Recent Reports Toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowRecent((v) => !v)}
          className="flex min-h-[44px] w-full items-center justify-between px-1 text-xs font-bold text-[#4E5D6C]"
        >
          <span>{t.recentReportsToggle}</span>
          {showRecent ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showRecent && (
          <div className="mt-1 divide-y divide-[#EFE9DE] rounded-2xl border border-[#E4DDD0] bg-white px-3.5">
            {recentItems.map((item) => {
              const badge =
                item.status === "phone"
                  ? { label: t.statusOnPhone, cls: "bg-[#FBF5E6] text-[#946208]" }
                  : item.status === "approved"
                    ? { label: t.statusApproved, cls: "bg-[#E8F4EE] text-[#175C3E]" }
                    : item.status === "rejected"
                      ? { label: t.statusNeedsFix, cls: "bg-[#FEF3F2] text-[#B42318]" }
                      : { label: t.statusWaiting, cls: "bg-[#E9F0F6] text-[#0F4477]" };
              return (
                <div key={item.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-[#111820]">{item.title}</div>
                    <div className="truncate text-xs text-[#4E5D6C]">{item.subtitle}</div>
                    {item.approvedDateLabel && (
                      <div className="mt-0.5 text-[11px] font-semibold text-[#175C3E]">
                        {item.approvedDateLabel}
                      </div>
                    )}
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${badge.cls}`}
                  >
                    {badge.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDiscardUuid)}
        title={t.deleteReportTitle}
        description={t.deleteReportConfirm}
        confirmLabel={t.deleteYes}
        cancelLabel={t.cancelLabel}
        tone="danger"
        onCancel={() => setConfirmDiscardUuid(null)}
        onConfirm={() => {
          if (confirmDiscardUuid) {
            removeOfflineQueueItem(confirmDiscardUuid);
          }
          setConfirmDiscardUuid(null);
        }}
      />
    </div>
  );
}
