import { LogOut, RefreshCw, ShieldAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { isDemoIframePreview } from "../../lib/demoWalkthroughBridge";
import { FIELD_STRINGS } from "../../lib/fieldI18n";

export function FieldAccountPage() {
  const {
    currentFieldAccount,
    logoutFieldAccount,
    fieldLang,
    setFieldLang,
    wifiOnlyPhotos,
    setWifiOnlyPhotos,
    totalKbSynced,
    fieldEntries,
    offlineQueue,
    conflicts,
    resolveConflict,
    runTenEntryOfflineTest,
    triggerOfflineConflictDemo,
  } = usePrototype();

  const [searchParams] = useSearchParams();
  const demoFocusControls =
    isDemoIframePreview() && searchParams.get("demoFocus") === "controls";
  const t = FIELD_STRINGS[fieldLang];
  const [showQaTools, setShowQaTools] = useState(false);
  const [qaNotice, setQaNotice] = useState<string | null>(null);

  useEffect(() => {
    if (demoFocusControls) {
      setWifiOnlyPhotos(true);
    }
  }, [demoFocusControls, setWifiOnlyPhotos]);

  if (!currentFieldAccount) return null;

  const initials = currentFieldAccount.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const mySyncedCount = fieldEntries.filter(
    (e) => e.recordedBy.toLowerCase() === currentFieldAccount.displayName.toLowerCase()
  ).length;
  const myPhoneCount = offlineQueue.filter(
    (e) => e.recordedBy.toLowerCase() === currentFieldAccount.displayName.toLowerCase()
  ).length;
  const openConflicts = conflicts.filter((c) => !c.resolvedChoice);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="order-1 text-xl font-extrabold text-[#0F2C3F]">
        {demoFocusControls ? t.settingsTitle : t.accountTitle}
      </h1>

      {/* Signed-in Worker Profile Card */}
      <section
        className={`rounded-2xl border border-[#D3E0EB] bg-white p-4 shadow-xs ${
          demoFocusControls ? "order-4" : "order-2"
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-extrabold text-white"
            style={{ backgroundColor: currentFieldAccount.avatarColor }}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-lg font-extrabold text-[#0F2C3F]">
              {currentFieldAccount.displayName}
            </div>
            <div className="text-xs font-medium text-[#4E5D6C]">
              {currentFieldAccount.defaultIsland}, {currentFieldAccount.defaultProvince}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#F4F8FB] p-3">
            <div className="text-xl font-extrabold text-[#0A5C8A]">
              {mySyncedCount + myPhoneCount}
            </div>
            <div className="text-xs font-medium text-[#4E5D6C]">{t.myReports}</div>
          </div>
          <div className="rounded-xl bg-[#F4F8FB] p-3">
            <div className="text-xl font-extrabold text-[#0E7C5B]">{totalKbSynced} KB</div>
            <div className="text-xs font-medium text-[#4E5D6C]">{t.dataUsedLabel}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={logoutFieldAccount}
          className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#CBD8E3] bg-white px-4 text-sm font-extrabold text-[#0F2C3F] hover:bg-[#F5F7FA]"
        >
          <LogOut className="h-4 w-4" />
          <span>{t.switchAccount}</span>
        </button>
      </section>

      {/* Phone & Data Settings */}
      <section
        className={`space-y-3 rounded-2xl border border-[#D3E0EB] bg-white p-4 shadow-xs ${
          demoFocusControls ? "order-2" : "order-3"
        }`}
      >
        {!demoFocusControls && (
          <div className="text-sm font-extrabold text-[#0F2C3F]">{t.settingsTitle}</div>
        )}

        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-semibold text-[#354B5E]">Language / Toktok</span>
          <div className="flex rounded-full border border-[#CBD8E3] bg-[#F5F7FA] p-0.5">
            <button
              type="button"
              onClick={() => setFieldLang("en")}
              className={`min-h-[40px] rounded-full px-3 text-xs font-bold ${
                fieldLang === "en" ? "bg-[#0A5C8A] text-white" : "text-[#354B5E]"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setFieldLang("pis")}
              className={`min-h-[40px] rounded-full px-3 text-xs font-bold ${
                fieldLang === "pis" ? "bg-[#0A5C8A] text-white" : "text-[#354B5E]"
              }`}
            >
              Pijin
            </button>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={wifiOnlyPhotos}
          onClick={() => setWifiOnlyPhotos(!wifiOnlyPhotos)}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border border-[#DCE6EE] bg-[#F8FAFC] px-3.5 py-2 text-left"
        >
          <div className="min-w-0">
            <div className="text-sm font-bold text-[#0F2C3F]">{t.wifiWaitLabel}</div>
            <div className="text-xs text-[#4E5D6C]">{t.wifiWaitHint}</div>
          </div>
          <span
            className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition ${
              wifiOnlyPhotos ? "justify-end bg-[#B26B13]" : "justify-start bg-[#B7C7D6]"
            }`}
          >
            <span className="h-5 w-5 rounded-full bg-white shadow-xs" />
          </span>
        </button>
      </section>

      {/* Open Conflicts (only shown here cleanly) */}
      {openConflicts.length > 0 && (
        <section
          className={`rounded-2xl border-2 border-[#D9822B] bg-[#FFF4E5] p-4 ${
            demoFocusControls ? "order-3" : "order-4"
          }`}
        >
          <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#7A3F06]">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{t.conflictTitle}</span>
          </div>
          <p className="mt-1 text-xs text-[#5B4125]">{t.conflictExplain}</p>
          {openConflicts.map((c) => (
            <div key={c.id} className="mt-2.5 space-y-2 rounded-xl border border-[#ECCEA8] bg-white/70 p-2.5 text-xs text-[#4A3219]">
              <p className="font-semibold">
                {c.projectOrBusiness} — {c.fieldLabel}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => resolveConflict(c.id, "A")}
                  className="min-h-[46px] rounded-xl border border-[#CBD8E3] bg-white p-2 text-left"
                >
                  <div className="font-bold">
                    {t.conflictKeepOffice} ({c.versionA.peopleServed} served, {c.versionA.employeesCount} staff)
                  </div>
                  <div className="mt-1 line-clamp-2 text-[11px] font-normal text-[#4E5D6C]">
                    {c.versionA.note}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => resolveConflict(c.id, "B")}
                  className="min-h-[46px] rounded-xl border border-[#0E7C5B] bg-[#E8F6EF] p-2 text-left text-[#0B6649]"
                >
                  <div className="font-bold">
                    {t.conflictKeepYours} ({c.versionB.peopleServed} served, {c.versionB.employeesCount} staff)
                  </div>
                  <div className="mt-1 line-clamp-2 text-[11px] font-normal text-[#2D5748]">
                    {c.versionB.note}
                  </div>
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Collapsed Demo & QA Tools */}
      <section className="order-5 rounded-2xl border border-[#D5E1EB] bg-white p-3.5">
        <button
          type="button"
          onClick={() => setShowQaTools((v) => !v)}
          className="flex min-h-[44px] w-full items-center justify-between text-xs font-bold text-[#4E5D6C]"
        >
          <span>{t.qaToggle}</span>
          <span>{showQaTools ? "−" : "+"}</span>
        </button>

        {showQaTools && (
          <div className="mt-2 space-y-2 border-t border-[#E6EDF4] pt-2.5">
            <p className="text-xs text-[#4E5D6C]">{t.qaHint}</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  const count = runTenEntryOfflineTest();
                  setQaNotice(`Queued ${count} test reports on phone.`);
                }}
                className="min-h-[44px] rounded-xl border border-[#BBD0E0] bg-[#F4F8FB] px-3 text-xs font-bold text-[#0A5C8A]"
              >
                {t.qaSimulate10}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await triggerOfflineConflictDemo();
                  setQaNotice("Simulated an offline edit conflict on phone.");
                }}
                className="min-h-[44px] rounded-xl border border-[#E6C79A] bg-[#FFF8EB] px-3 text-xs font-bold text-[#8A4B08]"
              >
                {t.qaSimulateConflict}
              </button>
            </div>
            {qaNotice && (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B6649]">
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{qaNotice}</span>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
