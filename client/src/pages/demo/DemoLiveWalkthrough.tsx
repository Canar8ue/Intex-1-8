import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Globe,
  Mail,
  Monitor,
  RotateCcw,
  Smartphone,
  Sparkles
} from "lucide-react";
import {
  DEMO_AUKI_ENTRY_ID,
  publishDemoMessage,
  subscribeDemoMessages
} from "../../lib/demoWalkthroughBridge";

type RouteKey = "home" | "field" | "review" | "crm";

interface StageMeta {
  id: string;
  label: string;
  routeKey: RouteKey;
  path: string;
  cleanPath: string;
  defaultMobile: boolean;
  surface: "public" | "field" | "admin";
  icon: typeof Globe;
  jumpStep: number;
  defaultStatus: string;
}

const DEMO_STAGES: StageMeta[] = [
  {
    id: "home-before",
    label: "Public Site",
    routeKey: "home",
    path: "/?demoWalkthrough=1",
    cleanPath: "/",
    defaultMobile: false,
    surface: "public",
    icon: Globe,
    jumpStep: 0,
    defaultStatus: "Live Public Site · baseline metrics"
  },
  {
    id: "field",
    label: "Field App",
    routeKey: "field",
    path: "/field?demoWalkthrough=1",
    cleanPath: "/field",
    defaultMobile: true,
    surface: "field",
    icon: Smartphone,
    jumpStep: 1,
    defaultStatus: "Live Field App · manual entry"
  },
  {
    id: "review",
    label: "Field Review",
    routeKey: "review",
    path: "/admin/field-review?demoWalkthrough=1",
    cleanPath: "/admin/field-review",
    defaultMobile: false,
    surface: "admin",
    icon: ClipboardCheck,
    jumpStep: 2,
    defaultStatus: "Admin Field Review · approve & publish"
  },
  {
    id: "crm",
    label: "AI Mail & CRM",
    routeKey: "crm",
    path: "/admin/crm?demoWalkthrough=1",
    cleanPath: "/admin/crm",
    defaultMobile: false,
    surface: "admin",
    icon: Mail,
    jumpStep: 3,
    defaultStatus: "Lite CRM · draft & approve donor update"
  },
  {
    id: "home-live",
    label: "Live Home",
    routeKey: "home",
    path: "/?demoWalkthrough=1",
    cleanPath: "/",
    defaultMobile: false,
    surface: "public",
    icon: Sparkles,
    jumpStep: 4,
    defaultStatus: "Live Public Site · verified updates"
  }
];

const UNIQUE_IFRAME_ROUTES: { key: RouteKey; path: string; label: string }[] = [
  { key: "home", path: "/?demoWalkthrough=1", label: "Public Site" },
  { key: "field", path: "/field?demoWalkthrough=1", label: "Field App" },
  { key: "review", path: "/admin/field-review?demoWalkthrough=1", label: "Field Review" },
  { key: "crm", path: "/admin/crm?demoWalkthrough=1", label: "AI Mail & CRM" }
];

export function SlideLiveDemo({
  isActive,
  step,
  onSetStep
}: {
  isActive: boolean;
  step: number;
  onSetStep: (nextStep: number) => void;
}) {
  const stageIdx = Math.max(0, Math.min(DEMO_STAGES.length - 1, step));
  const activeStage = DEMO_STAGES[stageIdx];

  // Sticky manual viewport lock: once the presenter clicks Phone (or Desktop),
  // pressing Right Arrow / Enter keeps that selected mode until switched back.
  const [viewportLock, setViewportLock] = useState<"auto" | "desktop" | "phone">("auto");
  const [reloadNonces, setReloadNonces] = useState<Record<RouteKey, number>>({
    home: 0,
    field: 0,
    review: 0,
    crm: 0
  });
  const [flowPhase, setFlowPhase] = useState<
    "baseline" | "field-sent" | "approved" | "crm-drafted"
  >("baseline");
  const [liveBanner, setLiveBanner] = useState<string | null>(null);

  const isPhone =
    viewportLock === "phone"
      ? true
      : viewportLock === "desktop"
        ? false
        : activeStage.defaultMobile;

  // Listen to real manual actions performed inside the embedded iframes so the pipeline
  // arrows and status bar reflect what the presenter just submitted, approved, or drafted.
  useEffect(() => {
    return subscribeDemoMessages((msg) => {
      if (msg.type === "RESET_DEMO") {
        setFlowPhase("baseline");
        setLiveBanner(null);
        return;
      }
      if (msg.type !== "SYNC_STATE") return;

      const demoEntry = msg.fieldEntries.find((e) => e.id === DEMO_AUKI_ENTRY_ID);
      const hasApprovedDraft = msg.donorUpdates.some((d) => d.status === "approved");

      if (hasApprovedDraft) {
        setFlowPhase("crm-drafted");
        setLiveBanner("Donor update approved");
      } else if (demoEntry?.reviewStatus === "approved") {
        setFlowPhase("approved");
        setLiveBanner("Report approved · live on Public Site");
      } else if (demoEntry?.reviewStatus === "pending") {
        setFlowPhase("field-sent");
        setLiveBanner("New field report sent to Field Review");
      }
    });
  }, []);

  const handleFullReset = useCallback(() => {
    publishDemoMessage({ type: "RESET_DEMO" });
    setFlowPhase("baseline");
    setLiveBanner(null);
    setReloadNonces((prev) => ({
      home: prev.home + 1,
      field: prev.field + 1,
      review: prev.review + 1,
      crm: prev.crm + 1
    }));
    onSetStep(0);
  }, [onSetStep]);

  const connectorActive = (arrowIdx: number): boolean => {
    // 0: Home -> Field, 1: Field -> Review, 2: Review -> CRM, 3: CRM -> Live Home
    if (arrowIdx === 0) return stageIdx >= 1;
    if (arrowIdx === 1) return flowPhase !== "baseline" || stageIdx >= 2;
    if (arrowIdx === 2) return flowPhase === "approved" || flowPhase === "crm-drafted" || stageIdx >= 3;
    if (arrowIdx === 3) return flowPhase === "crm-drafted" || stageIdx >= 4;
    return false;
  };

  const statusText = liveBanner ?? activeStage.defaultStatus;

  return (
    <div className="flex h-full w-full flex-col bg-[#FAFBFD] px-5 pt-18 pb-22 sm:px-10">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col gap-3">
        {/* Top Connected Pipeline Bar with Visible Arrows Between All Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-1 k-up">
          <div
            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
            aria-label="Connected live data flow steps"
          >
            {DEMO_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isSelected = stageIdx === idx;
              const isCompleted = idx < stageIdx;
              const activeColors =
                stage.surface === "field"
                  ? "bg-[#175C3E] ring-[#175C3E]/25"
                  : stage.id === "home-live"
                    ? "bg-[#175C3E] ring-[#175C3E]/25"
                    : "bg-[#0F4477] ring-[#0F4477]/25";
              const dotColor =
                stage.surface === "field" || stage.id === "home-live"
                  ? "bg-[#86EFAC]"
                  : "bg-[#E5B93C]";

              return (
                <div key={stage.id} className="inline-flex items-center gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSetStep(stage.jumpStep);
                    }}
                    aria-current={isSelected ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-full transition-all duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] cursor-pointer ${
                      isSelected
                        ? `${activeColors} px-4 py-2 text-sm font-bold text-white shadow-md ring-4 scale-[1.04]`
                        : isCompleted
                          ? "border border-[#175C3E]/40 bg-[#E8F4EE] px-3.5 py-2 text-xs font-bold text-[#175C3E] hover:bg-[#D8EDE3]"
                          : "border border-[#D2E0EE] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] hover:border-[#0F4477]/50 hover:text-[#0F4477]"
                    }`}
                  >
                    {isSelected ? (
                      <span className={`h-2 w-2 rounded-full ${dotColor}`} aria-hidden="true" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#175C3E]" aria-hidden="true" />
                    ) : (
                      <Icon className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                    )}
                    <span>{stage.label}</span>
                  </button>

                  {idx < DEMO_STAGES.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`inline-flex items-center justify-center rounded-full p-1 transition-all duration-500 ${
                        connectorActive(idx)
                          ? "bg-[#E8F4EE] text-[#175C3E] scale-110 shadow-2xs"
                          : "text-[#94A3B8]"
                      }`}
                    >
                      <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Right Controls: Sticky Desktop/Phone Toggle + Manual Reset + New Tab */}
          <div className="flex items-center gap-2">
            <div
              className="inline-flex rounded-full border border-[#D2E0EE] bg-white p-1"
              role="group"
              aria-label="Preview device size"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setViewportLock(activeStage.defaultMobile ? "desktop" : "auto");
                }}
                aria-label="Desktop preview"
                aria-pressed={!isPhone}
                title="Desktop view"
                className={`rounded-full p-2 transition-colors cursor-pointer ${
                  !isPhone
                    ? "bg-[#0F4477] text-white"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                <Monitor className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setViewportLock("phone");
                }}
                aria-label="Phone preview"
                aria-pressed={isPhone}
                title="Lock phone view across slides"
                className={`rounded-full p-2 transition-colors cursor-pointer ${
                  isPhone
                    ? "bg-[#175C3E] text-white"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                handleFullReset();
              }}
              aria-label="Reset live walkthrough"
              title="Reset walkthrough to baseline"
              className="rounded-full border border-[#D2E0EE] bg-white p-2 text-[#4E5D6C] hover:text-[#111820] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href={activeStage.cleanPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#175C3E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#11462F] transition-colors shadow-xs"
            >
              <span>New Tab</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Unified Morphing Stage (Single Preloaded Iframe Pool — 100% Manual Live Demo!) */}
        <div className="relative flex flex-1 min-h-0 items-center justify-center rounded-3xl border border-[#E2E8EE] bg-gradient-to-br from-[#EAF1F8] via-[#EDF2F7] to-[#E5EFEA] p-2.5 sm:p-3.5 overflow-hidden k-tilt k-d1">
          <div
            className={`relative flex h-full flex-col overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isPhone
                ? "w-[374px] max-w-full rounded-[40px] bg-[#121923] p-[8px] shadow-[0_28px_72px_rgba(23,92,62,0.32),0_0_0_4px_rgba(23,92,62,0.16)]"
                : "w-full rounded-2xl border border-[#CBD9E8] bg-white shadow-[0_18px_45px_rgba(7,28,51,0.14)]"
            }`}
          >
            <div
              className={`relative flex h-full w-full flex-col overflow-hidden bg-white isolate ${
                isPhone ? "rounded-[32px]" : ""
              }`}
              style={isPhone ? { clipPath: "inset(0 round 32px)" } : undefined}
            >
              {/* Device Top Bar (Seamless Phone Status Bar OR Desktop Browser Chrome) */}
              {isPhone ? (
                <div className="flex h-[28px] shrink-0 items-center justify-between bg-[#0E2A47] px-5 text-[10.5px] font-semibold text-white/90">
                  <span className="tabular-nums">9:41</span>
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-[#060B12] ring-1 ring-white/15"
                    aria-hidden="true"
                  />
                  <span className="text-[#86EFAC]">{activeStage.label}</span>
                </div>
              ) : (
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E2E8EE] bg-[#F7F9FB] px-4 py-2">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                  </div>
                  <div className="flex items-center gap-2 rounded-full border border-[#DCE5EE] bg-white px-4 py-1 text-xs font-medium text-[#334155]">
                    <span className="h-2 w-2 rounded-full bg-[#175C3E]" aria-hidden="true" />
                    <span className="truncate">
                      solomonriseandcare.com
                      {activeStage.cleanPath === "/" ? "" : activeStage.cleanPath}
                    </span>
                  </div>
                  <span className="truncate max-w-[340px] text-[11px] font-semibold text-[#0F4477]">
                    {statusText}
                  </span>
                </div>
              )}

              {/* Single Preloaded 4-Route Live Iframe Stack */}
              <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-white">
                {UNIQUE_IFRAME_ROUTES.map((route) => {
                  const isShown = activeStage.routeKey === route.key;
                  const nonce = reloadNonces[route.key];
                  return (
                    <div
                      key={route.key}
                      aria-hidden={!isShown}
                      style={{ visibility: isShown ? "visible" : "hidden" }}
                      className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${
                        isShown
                          ? "z-20 opacity-100 pointer-events-auto"
                          : "z-0 opacity-0 pointer-events-none"
                      }`}
                    >
                      <iframe
                        key={`${route.key}-${nonce}`}
                        src={route.path}
                        title={`Live SRCA ${route.label}`}
                        tabIndex={isActive && isShown ? 0 : -1}
                        className="h-full w-full border-0"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Seamless Android Gesture Chin in Phone Mode */}
              {isPhone && (
                <div
                  aria-hidden="true"
                  className="flex h-[16px] shrink-0 items-center justify-center bg-white"
                >
                  <span className="h-[4px] w-24 rounded-full bg-[#111820]/20" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
