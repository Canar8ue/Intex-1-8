import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Globe,
  Mail,
  Monitor,
  Play,
  RotateCcw,
  Smartphone,
  Sparkles
} from "lucide-react";
import {
  DEMO_AUKI_ENTRY_ID,
  publishDemoMessage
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
    jumpStep: 0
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
    jumpStep: 1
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
    jumpStep: 3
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
    jumpStep: 4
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
    jumpStep: 5
  }
];

const UNIQUE_IFRAME_ROUTES: { key: RouteKey; path: string; label: string }[] = [
  { key: "home", path: "/?demoWalkthrough=1", label: "Public Site" },
  { key: "field", path: "/field?demoWalkthrough=1", label: "Field App" },
  { key: "review", path: "/admin/field-review?demoWalkthrough=1", label: "Field Review" },
  { key: "crm", path: "/admin/crm?demoWalkthrough=1", label: "AI Mail & CRM" }
];

function stageIndexForStep(step: number): number {
  if (step <= 0) return 0; // Public Site baseline
  if (step === 1 || step === 2) return 1; // Field App open (1) & animated submit (2)
  if (step === 3) return 2; // Field Review approve
  if (step === 4) return 3; // AI Mail & CRM donor update
  return 4; // Public Site updated live
}

interface CursorState {
  visible: boolean;
  x: number;
  y: number;
  clicking: boolean;
  rippleSeq: number;
  caption: string;
}

function setReactControlledValue(
  el: HTMLInputElement | HTMLTextAreaElement,
  value: string
): void {
  const win = el.ownerDocument.defaultView;
  if (!win) {
    el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return;
  }
  const proto =
    el.tagName === "TEXTAREA"
      ? win.HTMLTextAreaElement.prototype
      : win.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
  if (setter) {
    setter.call(el, value);
  } else {
    el.value = value;
  }
  el.dispatchEvent(new win.Event("input", { bubbles: true }));
  el.dispatchEvent(new win.Event("change", { bubbles: true }));
}

export function SlideLiveDemo({
  isActive,
  step,
  onSetStep
}: {
  isActive: boolean;
  step: number;
  onSetStep: (nextStep: number) => void;
}) {
  const clampedStep = Math.max(0, Math.min(5, step));
  const stageIdx = stageIndexForStep(clampedStep);
  const activeStage = DEMO_STAGES[stageIdx];

  // Sticky manual viewport lock: once the presenter clicks Phone (or Desktop),
  // pressing Right Arrow / Enter keeps that selected mode!
  const [viewportLock, setViewportLock] = useState<"auto" | "desktop" | "phone">("auto");
  const [reloadNonces, setReloadNonces] = useState<Record<RouteKey, number>>({
    home: 0,
    field: 0,
    review: 0,
    crm: 0
  });
  const [flowPhase, setFlowPhase] = useState<
    "baseline" | "field-ready" | "field-sent" | "approved" | "crm-drafted" | "live-updated"
  >("baseline");
  const [statusLabel, setStatusLabel] = useState<string>("Baseline live metrics on Home");
  const [replayNonce, setReplayNonce] = useState<number>(0);

  const [cursor, setCursor] = useState<CursorState>({
    visible: false,
    x: 420,
    y: 260,
    clicking: false,
    rippleSeq: 0,
    caption: ""
  });

  const stageAreaRef = useRef<HTMLDivElement>(null);
  const iframeRefs = useRef<Record<RouteKey, HTMLIFrameElement | null>>({
    home: null,
    field: null,
    review: null,
    crm: null
  });
  const runIdRef = useRef<number>(0);

  const isPhone =
    viewportLock === "phone"
      ? true
      : viewportLock === "desktop"
        ? false
        : activeStage.defaultMobile;

  const sleep = useCallback(
    (ms: number, runId: number) =>
      new Promise<boolean>((resolve) => {
        window.setTimeout(() => {
          resolve(runIdRef.current === runId);
        }, ms);
      }),
    []
  );

  const waitForTarget = useCallback(
    async (
      routeKey: RouteKey,
      selector: string,
      runId: number,
      timeoutMs = 3600
    ): Promise<HTMLElement | null> => {
      const start = performance.now();
      while (performance.now() - start < timeoutMs) {
        if (runIdRef.current !== runId) return null;
        const iframe = iframeRefs.current[routeKey];
        const doc = iframe?.contentDocument;
        if (doc) {
          const found = doc.querySelector(selector) as HTMLElement | null;
          if (found) return found;
        }
        const ok = await sleep(100, runId);
        if (!ok) return null;
      }
      return null;
    },
    [sleep]
  );

  const moveCursorTo = useCallback(
    async (
      routeKey: RouteKey,
      selector: string,
      caption: string,
      runId: number,
      options?: { click?: boolean; pauseAfterMs?: number; scrollBlock?: ScrollLogicalPosition }
    ): Promise<HTMLElement | null> => {
      const el = await waitForTarget(routeKey, selector, runId);
      if (!el || runIdRef.current !== runId) return null;

      try {
        el.scrollIntoView({ behavior: "smooth", block: options?.scrollBlock ?? "center" });
      } catch {
        // Ignore scroll errors in minimal DOMs
      }

      if (!(await sleep(340, runId))) return null;

      const iframe = iframeRefs.current[routeKey];
      const stageEl = stageAreaRef.current;
      if (!iframe || !stageEl) return null;

      const stageRect = stageEl.getBoundingClientRect();
      const iframeRect = iframe.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();

      const targetX = Math.max(
        24,
        Math.min(
          stageRect.width - 28,
          iframeRect.left - stageRect.left + elRect.left + Math.min(elRect.width * 0.5, elRect.width - 14)
        )
      );
      const targetY = Math.max(
        24,
        Math.min(
          stageRect.height - 28,
          iframeRect.top - stageRect.top + elRect.top + elRect.height * 0.5
        )
      );

      setCursor((prev) => ({
        ...prev,
        visible: true,
        x: targetX,
        y: targetY,
        clicking: false,
        caption
      }));

      if (!(await sleep(420, runId))) return null;

      if (options?.click) {
        setCursor((prev) => ({
          ...prev,
          clicking: true,
          rippleSeq: prev.rippleSeq + 1
        }));
        el.click();
        if (typeof window !== "undefined") window.focus();
        if (!(await sleep(180, runId))) return null;
        setCursor((prev) => ({ ...prev, clicking: false }));
      }

      if (options?.pauseAfterMs) {
        if (!(await sleep(options.pauseAfterMs, runId))) return null;
      }

      return el;
    },
    [sleep, waitForTarget]
  );

  const typeIntoTarget = useCallback(
    async (
      routeKey: RouteKey,
      selector: string,
      text: string,
      caption: string,
      runId: number,
      charDelayMs = 14
    ): Promise<boolean> => {
      const el = await moveCursorTo(routeKey, selector, caption, runId, { click: true });
      if (!el || runIdRef.current !== runId) return false;

      const field = el as HTMLInputElement | HTMLTextAreaElement;
      setReactControlledValue(field, "");

      for (let i = 1; i <= text.length; i += 1) {
        if (runIdRef.current !== runId) return false;
        setReactControlledValue(field, text.slice(0, i));
        const ok = await sleep(charDelayMs, runId);
        if (!ok) return false;
      }
      field.blur();
      if (typeof window !== "undefined") window.focus();
      return true;
    },
    [moveCursorTo, sleep]
  );

  const resetFieldIframeToHome = useCallback(() => {
    setReloadNonces((prev) => ({ ...prev, field: prev.field + 1 }));
  }, []);

  const handleFullReset = useCallback(() => {
    runIdRef.current += 1;
    setCursor((prev) => ({ ...prev, visible: false, caption: "" }));
    publishDemoMessage({ type: "RESET_DEMO" });
    setFlowPhase("baseline");
    setStatusLabel("Baseline live metrics on Home");
    setReloadNonces((prev) => ({
      home: prev.home + 1,
      field: prev.field + 1,
      review: prev.review + 1,
      crm: prev.crm + 1
    }));
    onSetStep(0);
  }, [onSetStep]);

  // Orchestrate automated cursor choreography on each clicker step while Slide 11 is active
  useEffect(() => {
    if (!isActive) {
      runIdRef.current += 1;
      setCursor((prev) => ({ ...prev, visible: false }));
      return;
    }

    const runId = ++runIdRef.current;

    const run = async () => {
      // Wait for device frame / route transition to settle cleanly
      if (!(await sleep(460, runId))) return;

      // STEP 0: Public Site Baseline (show 1,602 total people helped & 450+ clean water)
      if (clampedStep === 0) {
        publishDemoMessage({ type: "RESET_DEMO" });
        setFlowPhase("baseline");
        setStatusLabel("Baseline: 1,602 helped · 450+ water");

        const homeDoc = iframeRefs.current.home?.contentDocument;
        homeDoc?.defaultView?.scrollTo({ top: 0, behavior: "auto" });

        await moveCursorTo(
          "home",
          '[data-demo-target="kpi-people-helped"]',
          "Baseline: 1,602 total people helped",
          runId,
          { pauseAfterMs: 650 }
        );
        if (runIdRef.current !== runId) return;
        await moveCursorTo(
          "home",
          '[data-demo-target="kpi-clean-water"]',
          "450+ with clean water",
          runId,
          { pauseAfterMs: 900 }
        );
        return;
      }

      // STEP 1: Field App opens on Android phone ready for entry
      if (clampedStep === 1) {
        setFlowPhase("field-ready");
        setStatusLabel("Field App ready · Click next to auto-fill & send Auki WASH visit");
        // Ensure field iframe is on Home screen if previously submitted
        const fieldDoc = iframeRefs.current.field?.contentDocument;
        const alreadyOnHome = Boolean(
          fieldDoc?.querySelector('[data-demo-target="field-cat-wash_build"]')
        );
        if (!alreadyOnHome) {
          resetFieldIframeToHome();
          if (!(await sleep(550, runId))) return;
        }
        await moveCursorTo(
          "field",
          '[data-demo-target="field-cat-wash_build"]',
          "Ready: Water & WASH",
          runId,
          { pauseAfterMs: 300 }
        );
        return;
      }

      // STEP 2: Full Animated Cursor Form Fill + Submit in Field App!
      // Paced cleanly (~18.4s) so judges read every step & narration aligns beat-for-beat
      if (clampedStep === 2) {
        setStatusLabel("Field App: logging Auki WASH build (+2 people helped)...");

        const fieldDoc = iframeRefs.current.field?.contentDocument;
        if (!fieldDoc?.querySelector('[data-demo-target="field-cat-wash_build"]')) {
          resetFieldIframeToHome();
          if (!(await sleep(650, runId))) return;
        }

        // 1. Tap Water & WASH category
        await moveCursorTo(
          "field",
          '[data-demo-target="field-cat-wash_build"]',
          "Tap Water & WASH",
          runId,
          { click: true, pauseAfterMs: 720 }
        );
        if (runIdRef.current !== runId) return;

        // 2. Select Auki (Malaita)
        await moveCursorTo("field", '[data-demo-target="island-Auki"]', "Select Auki (Malaita)", runId, {
          click: true,
          pauseAfterMs: 760
        });
        if (runIdRef.current !== runId) return;

        // 3. Increment people served: 1 -> 2
        await moveCursorTo("field", '[data-demo-target="people-plus"]', "Set 2 people helped", runId, {
          click: true,
          pauseAfterMs: 820
        });
        if (runIdRef.current !== runId) return;

        // 4. Advance to Step 2 (Photo & Note)
        await moveCursorTo("field", '[data-demo-target="step1-next"]', "Next: Note & Photo", runId, {
          click: true,
          pauseAfterMs: 920
        });
        if (runIdRef.current !== runId) return;

        // 5. Type visit note live
        const typedNote = await typeIntoTarget(
          "field",
          '[data-demo-target="field-note"]',
          "Installed rainwater tank & wash sink for 2 family members in Auki.",
          "Typing field note...",
          runId,
          24
        );
        if (!typedNote || runIdRef.current !== runId) return;

        // 6. Attach auto-compressed WebP sample photo
        await moveCursorTo(
          "field",
          '[data-demo-target="sample-photo"]',
          "Compress WebP photo (<150 KB)",
          runId,
          { click: true, pauseAfterMs: 780 }
        );
        if (runIdRef.current !== runId) return;

        // 7. Advance to Step 3 (Consent & Send)
        await moveCursorTo(
          "field",
          '[data-demo-target="step2-next"]',
          "Next: Consent & Send",
          runId,
          { click: true, pauseAfterMs: 660 }
        );
        if (runIdRef.current !== runId) return;

        // 8. Record affirmative adult photo consent
        await moveCursorTo(
          "field",
          '[data-demo-target="person-yes"]',
          "Person shown in photo",
          runId,
          { click: true, pauseAfterMs: 360 }
        );
        if (runIdRef.current !== runId) return;

        await moveCursorTo(
          "field",
          '[data-demo-target="consent-yes"]',
          "Consent confirmed",
          runId,
          { click: true, pauseAfterMs: 300 }
        );
        if (runIdRef.current !== runId) return;

        const typedConsent = await typeIntoTarget(
          "field",
          '[data-demo-target="consent-name"]',
          "Mary Talo",
          "Recording consent: Mary Talo",
          runId,
          42
        );
        if (!typedConsent || runIdRef.current !== runId) return;

        // 9. Send report to Honiara office!
        await moveCursorTo(
          "field",
          '[data-demo-target="field-submit"]',
          "Sending report to Field Review...",
          runId,
          { click: true, pauseAfterMs: 420 }
        );
        if (runIdRef.current !== runId) return;

        if (typeof window !== "undefined") window.focus();
        setFlowPhase("field-sent");
        setStatusLabel("Sent to Honiara Field Review (+2 awaiting approval)");
        setCursor((prev) => ({
          ...prev,
          caption: "Sent to Honiara office!"
        }));
        return;
      }

      // STEP 3: Admin Field Review — Cursor inspects incoming Auki report & clicks Approve & Publish!
      if (clampedStep === 3) {
        // Ensure pending Auki entry is present even if presenter jumped straight here
        publishDemoMessage({ type: "ENSURE_PENDING_DEMO_ENTRY" });
        setFlowPhase("field-sent");
        setStatusLabel("Field Review: Auki WASH report (+2) awaiting approval");

        // Ensure Pending tab is active first
        const reviewDoc = iframeRefs.current.review?.contentDocument;
        const pendingTab = reviewDoc?.querySelector(
          '[data-demo-target="review-tab-pending"]'
        ) as HTMLElement | null;
        pendingTab?.click();

        if (!(await sleep(500, runId))) return;

        await moveCursorTo(
          "review",
          '[data-demo-target="first-review-card"]',
          `Reviewing ${DEMO_AUKI_ENTRY_ID} · +2 people`,
          runId,
          { pauseAfterMs: 4800 }
        );
        if (runIdRef.current !== runId) return;

        await moveCursorTo(
          "review",
          '[data-demo-target="approve-field-entry"]',
          "Click Approve & Publish",
          runId,
          { click: true, pauseAfterMs: 1200 }
        );
        if (runIdRef.current !== runId) return;

        setFlowPhase("approved");
        setStatusLabel("Approved! Verified & synced to CRM and Home");

        await moveCursorTo(
          "review",
          '[data-demo-target="review-tab-approved"]',
          "Verified in Approved queue",
          runId,
          { click: true, pauseAfterMs: 450 }
        );
        return;
      }

      // STEP 4: Lite CRM — Open Donor Updates tab, Generate & Approve source-cited Donor Update!
      if (clampedStep === 4) {
        publishDemoMessage({ type: "ENSURE_APPROVED_DEMO_ENTRY" });
        setFlowPhase("approved");
        setStatusLabel("Lite CRM: drafting source-cited donor update...");

        if (!(await sleep(420, runId))) return;

        // If CrmPage has the Donor Updates tab, move cursor to click it first
        const crmDoc = iframeRefs.current.crm?.contentDocument;
        if (crmDoc?.querySelector('[data-demo-target="crm-tab-updates"]')) {
          await moveCursorTo(
            "crm",
            '[data-demo-target="crm-tab-updates"]',
            "Open Donor Updates",
            runId,
            { click: true, pauseAfterMs: 700 }
          );
          if (runIdRef.current !== runId) return;
        }

        await moveCursorTo(
          "crm",
          '[data-demo-target="crm-generate-donor"]',
          "Generate AI Donor Update",
          runId,
          { click: true, pauseAfterMs: 5600 }
        );
        if (runIdRef.current !== runId) return;

        await moveCursorTo(
          "crm",
          '[data-demo-target="crm-approve-draft"]',
          "Human approval before sending",
          runId,
          { click: true, pauseAfterMs: 650 }
        );
        if (runIdRef.current !== runId) return;

        setFlowPhase("crm-drafted");
        setStatusLabel("Donor update approved citing FE-DEMO-AUKI-01");
        return;
      }

      // STEP 5: Public Site Live Result — Watch 1,602 -> 1,604, 450+ -> 452+, 105 -> 106!
      if (clampedStep === 5) {
        publishDemoMessage({ type: "ENSURE_APPROVED_DEMO_ENTRY" });
        setFlowPhase("live-updated");
        setStatusLabel("Live Home: 1,604 helped · 452+ water · 106 WASH");

        if (!(await sleep(360, runId))) return;

        await moveCursorTo(
          "home",
          '[data-demo-target="kpi-people-helped"]',
          "Live update: 1,602 -> 1,604 (+2)",
          runId,
          { pauseAfterMs: 2800 }
        );
        if (runIdRef.current !== runId) return;

        await moveCursorTo(
          "home",
          '[data-demo-target="kpi-clean-water"]',
          "Clean water: 450+ -> 452+ (+2)",
          runId,
          { pauseAfterMs: 2400 }
        );
        if (runIdRef.current !== runId) return;

        await moveCursorTo(
          "home",
          '[data-demo-target="kpi-wash-stations"]',
          "WASH stations: 105 -> 106 (+1)",
          runId,
          { pauseAfterMs: 1400 }
        );
      }
    };

    run();

    return () => {
      runIdRef.current += 1;
    };
  }, [isActive, clampedStep, replayNonce, moveCursorTo, resetFieldIframeToHome, sleep, typeIntoTarget]);

  const connectorActive = (arrowIdx: number): boolean => {
    // 0: Home -> Field, 1: Field -> Review, 2: Review -> CRM, 3: CRM -> Live Home
    if (arrowIdx === 0) return stageIdx >= 1;
    if (arrowIdx === 1) return flowPhase === "field-sent" || stageIdx >= 2;
    if (arrowIdx === 2) return flowPhase === "approved" || stageIdx >= 3;
    if (arrowIdx === 3) return flowPhase === "crm-drafted" || stageIdx >= 4;
    return false;
  };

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

          {/* Right Controls: Sticky Desktop/Phone Toggle + Replay + Reset + New Tab */}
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
                setReplayNonce((n) => n + 1);
              }}
              aria-label="Replay step animation"
              title="Replay cursor animation"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D2E0EE] bg-white px-3 py-2 text-xs font-semibold text-[#0F4477] hover:bg-[#EBF2F9] cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">Replay</span>
            </button>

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

        {/* Unified Morphing Stage (Single Preloaded Iframe Pool — preserves state across Desktop <-> Phone!) */}
        <div
          ref={stageAreaRef}
          className="relative flex flex-1 min-h-0 items-center justify-center rounded-3xl border border-[#E2E8EE] bg-gradient-to-br from-[#EAF1F8] via-[#EDF2F7] to-[#E5EFEA] p-2.5 sm:p-3.5 overflow-hidden k-tilt k-d1"
        >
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
                    {statusLabel}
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
                        ref={(node) => {
                          iframeRefs.current[route.key] = node;
                        }}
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

              {/* Seamless Android Gesture Chin in Phone Mode — prevents curved bezel corners from cutting into the bottom nav */}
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

          {/* Animated Keynote Presentation Cursor Overlay */}
          {cursor.visible && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-40 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
              style={{
                transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`
              }}
            >
              {/* Expanding Click Ripple */}
              {cursor.rippleSeq > 0 && (
                <span
                  key={cursor.rippleSeq}
                  className="demo-cursor-ripple absolute -top-5 -left-5 h-10 w-10 rounded-full border-2 border-[#175C3E] bg-[#175C3E]/20"
                />
              )}

              {/* Crisp SVG Cursor Pointer */}
              <svg
                viewBox="0 0 28 28"
                className={`h-7 w-7 -translate-x-1 -translate-y-1 drop-shadow-[0_4px_10px_rgba(7,28,51,0.42)] transition-transform duration-150 ${
                  cursor.clicking ? "scale-90" : "scale-100"
                }`}
              >
                <path
                  d="M4 3 L4 23 L9.6 17.8 L13.4 25 L16.8 23.2 L13 16 L21 15.5 Z"
                  fill="#111820"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Floating Action Pill */}
              {cursor.caption && (
                <div className="ml-4 mt-7 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-[#071C33]/92 px-3 py-1 text-[11px] font-semibold text-white shadow-lg backdrop-blur-xs">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E5B93C]" />
                  <span>{cursor.caption}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
