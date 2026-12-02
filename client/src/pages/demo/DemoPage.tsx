import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Play,
  Volume2,
  VolumeX,
  X
} from "lucide-react";
import { SrcaLogo } from "../../components/brand/SrcaLogo";
import { DemoPreviewHud, useDemoPreview } from "./DemoPreviewController";
import {
  ActiveDemoSlide,
  DEMO_ALL_IMAGE_URLS,
  DEMO_SLIDES,
  type DemoTransitionEffect
} from "./DemoSlides";
import { DemoTransitionFx } from "./DemoTransitionFx";
import { MiniBambooEqualizer } from "./DemoVisuals";
import { type PipeNoteEvent, solomonAudio } from "./solomonAudio";

const SLIDE_TRANSITION_MS = 960;

function readSlideIndexFromHash(): number {
  if (typeof window === "undefined") return 0;
  const raw = window.location.hash.replace("#", "").trim();
  const parsed = Number.parseInt(raw, 10);
  if (Number.isFinite(parsed) && parsed >= 1 && parsed <= DEMO_SLIDES.length) {
    return parsed - 1;
  }
  return 0;
}

export function DemoPage() {
  const [slideIdx, setSlideIdx] = useState<number>(readSlideIndexFromHash);
  const [step, setStep] = useState<number>(0);
  const [leavingIdx, setLeavingIdx] = useState<number | null>(null);
  const [leavingStep, setLeavingStep] = useState<number>(0);
  const [transitionEffect, setTransitionEffect] = useState<DemoTransitionEffect>("ripples");
  const [transitionSeq, setTransitionSeq] = useState<number>(0);
  const [navDirection, setNavDirection] = useState<"forward" | "backward">("forward");
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [isAudioAudible, setIsAudioAudible] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.42);
  const [lastNote, setLastNote] = useState<PipeNoteEvent | null>(null);
  const [cinemaMode, setCinemaMode] = useState<boolean>(false);
  const [gridOpen, setGridOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const slideIdxRef = useRef<number>(slideIdx);
  const stepRef = useRef<number>(step);

  useEffect(() => {
    slideIdxRef.current = slideIdx;
  }, [slideIdx]);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  const totalSlides = DEMO_SLIDES.length;
  const currentMeta = DEMO_SLIDES[slideIdx];
  const isDark = currentMeta.darkSurface;

  const transitionToSlide = useCallback(
    (nextIndex: number, initialStep = 0) => {
      const currIdx = slideIdxRef.current;
      const clamped = Math.max(0, Math.min(totalSlides - 1, nextIndex));
      const maxS = DEMO_SLIDES[clamped].maxStep;
      const clampedStep = Math.max(0, Math.min(maxS, initialStep));

      setGridOpen(false);

      if (clamped === currIdx) {
        setStep(clampedStep);
        return;
      }

      const dir: "forward" | "backward" = clamped < currIdx ? "backward" : "forward";
      const effect: DemoTransitionEffect =
        dir === "forward" ? DEMO_SLIDES[clamped].transition : DEMO_SLIDES[currIdx].transition;

      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }

      setLeavingIdx(currIdx);
      setLeavingStep(stepRef.current);
      setNavDirection(dir);
      setTransitionEffect(effect);
      setTransitionSeq((n) => n + 1);
      setSlideIdx(clamped);
      setStep(clampedStep);

      if (typeof window !== "undefined") {
        transitionTimerRef.current = window.setTimeout(() => {
          setLeavingIdx(null);
          transitionTimerRef.current = null;
        }, SLIDE_TRANSITION_MS);
      }
    },
    [totalSlides]
  );

  const goToSlide = useCallback(
    (nextIndex: number, initialStep = 0) => {
      transitionToSlide(nextIndex, initialStep);
    },
    [transitionToSlide]
  );

  /**
   * Clicker-first Forward action:
   * Steps through each interactive cue on the active slide before advancing to the next slide.
   */
  const advance = useCallback(() => {
    const meta = DEMO_SLIDES[slideIdx];
    if (meta.id === "wantok" && step === 0) {
      if (!solomonAudio.getIsPlaying()) {
        solomonAudio.start(meta.mood, meta.audioCue);
        setIsAudioPlaying(true);
      }
      setStep(1);
      return;
    }

    if (step < meta.maxStep) {
      setStep((s) => s + 1);
      return;
    }

    if (slideIdx < totalSlides - 1) {
      transitionToSlide(slideIdx + 1, 0);
    }
  }, [slideIdx, step, totalSlides, transitionToSlide]);

  /**
   * Clicker-first Back action:
   * Steps backward through interactive cues on the active slide, then returns to the previous slide's final cue.
   */
  const retreat = useCallback(() => {
    if (step > 0) {
      setStep((s) => s - 1);
      return;
    }
    if (slideIdx > 0) {
      const prevIdx = slideIdx - 1;
      transitionToSlide(prevIdx, DEMO_SLIDES[prevIdx].maxStep);
    }
  }, [slideIdx, step, transitionToSlide]);

  const handleToggleAudio = useCallback(() => {
    const meta = DEMO_SLIDES[slideIdx];
    const playing = solomonAudio.toggle(meta.mood, meta.audioCue);
    setIsAudioPlaying(playing);
  }, [slideIdx]);

  const wantokSlideIdx = DEMO_SLIDES.findIndex((s) => s.id === "wantok");

  const handleStartWithAudio = useCallback(() => {
    const wantokIdx = wantokSlideIdx >= 0 ? wantokSlideIdx : 0;
    const wantokMeta = DEMO_SLIDES[wantokIdx];
    if (!solomonAudio.getIsPlaying()) {
      solomonAudio.start(wantokMeta.mood, wantokMeta.audioCue);
      setIsAudioPlaying(true);
    }
    transitionToSlide(wantokIdx + 1, 0);
  }, [transitionToSlide, wantokSlideIdx]);

  const handleContinueSilently = useCallback(() => {
    const wantokIdx = wantokSlideIdx >= 0 ? wantokSlideIdx : 0;
    transitionToSlide(wantokIdx + 1, 0);
  }, [transitionToSlide, wantokSlideIdx]);

  const handleToggleFullscreen = useCallback(() => {
    if (typeof document === "undefined") return;
    if (!document.fullscreenElement) {
      stageRef.current?.requestFullscreen?.().catch(() => {
        // Ignore blocked fullscreen request
      });
    } else {
      document.exitFullscreen?.().catch(() => {
        // Ignore exit errors
      });
    }
  }, []);

  const preview = useDemoPreview({
    slideIdx,
    step,
    goToSlide,
    advance,
    onAudioArmedChange: setIsAudioPlaying
  });

  const handleUserGoToSlide = useCallback(
    (nextIndex: number, initialStep = 0) => {
      if (preview.state.active) {
        preview.jumpToSlideInPreview(nextIndex, initialStep);
      } else {
        goToSlide(nextIndex, initialStep);
      }
    },
    [goToSlide, preview]
  );

  const handleUserAdvance = useCallback(() => {
    if (preview.state.active) {
      preview.jumpToCue(preview.state.cueIndex + 1);
    } else {
      advance();
    }
  }, [advance, preview]);

  const handleUserRetreat = useCallback(() => {
    if (preview.state.active) {
      preview.jumpToCue(preview.state.cueIndex - 1);
    } else {
      retreat();
    }
  }, [preview, retreat]);

  // Sync URL hash and update page title cleanly
  useEffect(() => {
    if (typeof window === "undefined") return;
    const targetHash = `#${slideIdx + 1}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, "", targetHash);
    }
    document.title = `${currentMeta.title} · Solomon Rise & Care`;
  }, [slideIdx, currentMeta.title]);

  // Respond to manual URL hash edits (e.g. typing #8 directly)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const onHashChange = () => {
      const nextIdx = readSlideIndexFromHash();
      transitionToSlide(nextIdx, 0);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [transitionToSlide]);

  // Clean up slide transition timer on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Drive slide-aware fade-in / slow fade-out / solution beat-change swell cues cleanly
  useEffect(() => {
    solomonAudio.applySlideCue(currentMeta.mood, currentMeta.audioCue);
  }, [slideIdx, currentMeta.mood, currentMeta.audioCue]);

  // Subscribe to live bamboo pipe events and audio audible state
  useEffect(() => {
    const unsubscribeNotes = solomonAudio.subscribe((evt) => {
      setLastNote(evt);
    });
    const unsubscribeState = solomonAudio.subscribeState(({ armed, audible }) => {
      setIsAudioPlaying(armed);
      setIsAudioAudible(audible);
    });
    return () => {
      unsubscribeNotes();
      unsubscribeState();
      solomonAudio.stop();
    };
  }, []);

  // Frontload & decode EVERY image in the entire presentation at mount to eliminate lag
  useEffect(() => {
    if (typeof Image === "undefined") return;
    const preloaded: HTMLImageElement[] = [];
    for (const url of DEMO_ALL_IMAGE_URLS) {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      img.decode?.().catch(() => {
        // Ignore decode rejection in environments without full image decoding
      });
      preloaded.push(img);
    }
    return () => {
      preloaded.length = 0;
    };
  }, []);

  // Track native fullscreen changes
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Full keyboard & wireless presentation clicker navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Escape") {
        if (gridOpen) setGridOpen(false);
        else if (cinemaMode) setCinemaMode(false);
        else if (preview.state.active) preview.stopPreview();
        return;
      }

      if (gridOpen) return;

      switch (e.key) {
        case "p":
        case "P":
          if (preview.state.available) {
            e.preventDefault();
            preview.togglePlayPause();
          }
          break;
        case "ArrowRight":
        case "PageDown":
        case " ":
          e.preventDefault();
          if (e.shiftKey) {
            handleUserGoToSlide(slideIdx + 1, 0);
          } else {
            handleUserAdvance();
          }
          break;
        case "Enter":
          if (!target || (target.tagName !== "BUTTON" && target.tagName !== "A")) {
            e.preventDefault();
            handleUserAdvance();
          }
          break;
        case "ArrowLeft":
        case "PageUp":
          e.preventDefault();
          if (e.shiftKey) {
            handleUserGoToSlide(slideIdx - 1, 0);
          } else {
            handleUserRetreat();
          }
          break;
        case "Home":
          e.preventDefault();
          handleUserGoToSlide(0, 0);
          break;
        case "End":
          e.preventDefault();
          handleUserGoToSlide(totalSlides - 1, 0);
          break;
        case "m":
        case "M":
          e.preventDefault();
          handleToggleAudio();
          break;
        case "f":
        case "F":
          e.preventDefault();
          setCinemaMode((v) => !v);
          break;
        case "g":
        case "G":
          e.preventDefault();
          setGridOpen((v) => !v);
          break;
        default:
          break;
      }
    };

    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin || gridOpen) return;
      const data = ev.data as { type?: string; key?: string; shiftKey?: boolean } | null;
      if (!data || data.type !== "SRCA_DEMO_KEY" || typeof data.key !== "string") return;
      if (data.key === "ArrowRight" || data.key === "PageDown" || data.key === " ") {
        if (data.shiftKey) handleUserGoToSlide(slideIdx + 1, 0);
        else handleUserAdvance();
      } else if (data.key === "ArrowLeft" || data.key === "PageUp") {
        if (data.shiftKey) handleUserGoToSlide(slideIdx - 1, 0);
        else handleUserRetreat();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("message", onMessage);
    };
  }, [
    cinemaMode,
    gridOpen,
    handleToggleAudio,
    handleUserAdvance,
    handleUserGoToSlide,
    handleUserRetreat,
    preview,
    slideIdx,
    totalSlides
  ]);

  const progressPct = ((slideIdx + 1) / totalSlides) * 100;
  const atStart = slideIdx === 0 && step === 0;
  const atEnd = slideIdx === totalSlides - 1 && step >= currentMeta.maxStep;

  return (
    <div
      ref={stageRef}
      className={`relative h-screen w-screen overflow-hidden text-[#111820] select-none transition-colors duration-700 ${
        isDark ? "bg-[#071C33]" : "bg-[#FAFBFD]"
      }`}
    >
      {/* Top Minimal Brand & Control Header */}
      {!cinemaMode && (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-4 sm:px-8">
          <div className="pointer-events-auto flex items-center gap-4">
            <Link
              to="/"
              aria-label="Return to Solomon Rise and Care website"
              className="inline-flex items-center transition-opacity hover:opacity-85"
            >
              <SrcaLogo variant="icon" tone={isDark ? "white" : "color"} className="h-8 w-8" />
            </Link>
            <span
              className={`hidden sm:inline-block h-4 w-px ${
                isDark ? "bg-white/25" : "bg-[#CBD5E1]"
              }`}
              aria-hidden="true"
            />
            <span
              className={`hidden sm:inline-block text-xs font-semibold tracking-wide ${
                isDark ? "text-[#E2ECF5]" : "text-[#4E5D6C]"
              }`}
            >
              {currentMeta.chapter}
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {/* Local Presenter Preview Mode Trigger (Auto-hidden in production) */}
            {preview.state.available && !preview.state.active && (
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  preview.startFromCurrent();
                }}
                aria-label="Start narrated presenter preview"
                title="Run presenter preview with audio & synced clicks (P)"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors cursor-pointer ${
                  isDark
                    ? "border-[#E5B93C]/50 bg-[#E5B93C] text-[#071C33] hover:bg-[#F0C95A]"
                    : "border-[#0F4477] bg-[#0F4477] text-white shadow-xs hover:bg-[#0B335A]"
                }`}
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Preview</span>
              </button>
            )}

            {/* Solomon Bamboo Panpipe Sound Toggle + Inline Volume Control */}
            <div
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 backdrop-blur-md transition-colors ${
                isDark
                  ? "border-white/20 bg-[#071C33]/65 text-white"
                  : "border-[#E2E8EE] bg-white/90 text-[#111820] shadow-xs"
              }`}
            >
              <button
                type="button"
                onClick={handleToggleAudio}
                aria-label={isAudioPlaying ? "Pause Solomon bamboo music" : "Play Solomon bamboo music"}
                title="Toggle Solomon music (M)"
                className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer"
              >
                {isAudioPlaying ? (
                  <Volume2
                    className={`h-3.5 w-3.5 ${isDark ? "text-[#E5B93C]" : "text-[#0F4477]"}`}
                    aria-hidden="true"
                  />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                )}
                <MiniBambooEqualizer active={isAudioAudible} darkSurface={isDark} />
                <span className="hidden md:inline">
                  {isAudioPlaying
                    ? isAudioAudible
                      ? "Solomon Sound"
                      : "Sound · Auto"
                    : "Sound"}
                </span>
              </button>

              {isAudioPlaying && (
                <input
                  type="range"
                  min={0.1}
                  max={0.85}
                  step={0.05}
                  value={volume}
                  aria-label="Music volume"
                  onChange={(e) => {
                    const next = Number.parseFloat(e.target.value);
                    setVolume(next);
                    solomonAudio.setVolume(next);
                  }}
                  className="hidden sm:block w-14 accent-[#D49A22] cursor-pointer"
                />
              )}
            </div>

            {/* Cinema Mode (Hide UI) */}
            <button
              type="button"
              onClick={() => setCinemaMode(true)}
              aria-label="Hide presentation controls"
              title="Hide UI (F)"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors cursor-pointer ${
                isDark
                  ? "border-white/20 bg-[#071C33]/65 text-white hover:bg-white/15"
                  : "border-[#E2E8EE] bg-white/90 text-[#111820] shadow-xs hover:bg-[#F7F9FB]"
              }`}
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Hide UI</span>
            </button>

            {/* Native Fullscreen Toggle */}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
              title="Fullscreen"
              className={`inline-flex items-center justify-center rounded-full border p-2 backdrop-blur-md transition-colors cursor-pointer ${
                isDark
                  ? "border-white/20 bg-[#071C33]/65 text-white hover:bg-white/15"
                  : "border-[#E2E8EE] bg-white/90 text-[#111820] shadow-xs hover:bg-[#F7F9FB]"
              }`}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>
      )}

      {/* Local Presenter Preview Mode Floating Bar & Teleprompter */}
      {!cinemaMode && (
        <DemoPreviewHud
          state={preview.state}
          totalCues={preview.manifest?.cues.length ?? 0}
          isDark={isDark}
          onTogglePlayPause={preview.togglePlayPause}
          onRestart={preview.restartFromBeginning}
          onPrevCue={() => preview.jumpToCue(preview.state.cueIndex - 1)}
          onNextCue={() => preview.jumpToCue(preview.state.cueIndex + 1)}
          onCycleSpeed={preview.cycleSpeed}
          onToggleScript={preview.toggleScript}
          onStop={preview.stopPreview}
        />
      )}

      {/* Subtle Cinema Mode Recovery Button */}
      {cinemaMode && (
        <button
          type="button"
          onClick={() => setCinemaMode(false)}
          aria-label="Show presentation controls"
          className="fixed top-4 right-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#071C33]/70 px-3.5 py-1.5 text-xs font-semibold text-white opacity-35 hover:opacity-100 backdrop-blur-md transition-opacity cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Show UI</span>
        </button>
      )}

      {/* Frontloaded Persistent Slide Stage with Element-Level Web Choreography */}
      <main
        data-nav-dir={navDirection}
        aria-label={`Slide ${slideIdx + 1} of ${totalSlides}: ${currentMeta.title}`}
        className="relative h-full w-full overflow-hidden"
      >
        {DEMO_SLIDES.map((meta, idx) => {
          const isActive = idx === slideIdx;
          const isLeaving = idx === leavingIdx;
          const isVisible = isActive || isLeaving;
          const dirShort = navDirection === "backward" ? "bwd" : "fwd";
          const slideState = isActive ? "active" : isLeaving ? "leaving" : "idle";
          const isCurtainFx =
            transitionEffect === "waves" ||
            transitionEffect === "louvers" ||
            transitionEffect === "dawn-curtain";
          const isWaveWake =
            isActive &&
            leavingIdx !== null &&
            (isCurtainFx || transitionEffect === "sunrise");

          let zClass = "z-0 pointer-events-none";
          let stageAnimClass = "";

          if (isActive && leavingIdx !== null) {
            zClass = "z-20";
            if (transitionEffect === "split-wipe") {
              stageAnimClass = `demo-stage-split-in-${dirShort}`;
            } else if (transitionEffect === "portal-unfold") {
              stageAnimClass = `demo-stage-portal-in-${dirShort}`;
            } else if (isCurtainFx) {
              stageAnimClass = "demo-stage-wave-in";
            } else {
              stageAnimClass = "demo-stage-fade-in";
            }
          } else if (isActive) {
            zClass = "z-20";
          } else if (isLeaving) {
            zClass = "z-10 pointer-events-none";
            if (transitionEffect === "split-wipe") {
              stageAnimClass = "demo-stage-hold-out";
            } else if (transitionEffect === "portal-unfold") {
              stageAnimClass = `demo-stage-portal-out-${dirShort}`;
            } else if (isCurtainFx) {
              stageAnimClass = "demo-stage-wave-out";
            } else {
              stageAnimClass = "demo-stage-fade-out";
            }
          }

          return (
            <section
              key={meta.id}
              data-slide-state={slideState}
              data-fx-wake={isWaveWake ? "true" : undefined}
              aria-label={`Slide ${idx + 1}: ${meta.title}`}
              aria-hidden={!isActive}
              style={{ visibility: isVisible ? "visible" : "hidden" }}
              className={`absolute inset-0 h-full w-full overflow-hidden ${zClass} ${stageAnimClass}`}
            >
              <ActiveDemoSlide
                index={idx}
                isActive={isActive}
                step={isActive ? step : isLeaving ? leavingStep : 0}
                onSetStep={setStep}
                onNext={handleContinueSilently}
                onStartWithAudio={handleStartWithAudio}
                isAudioPlaying={isAudioPlaying}
                lastNote={lastNote}
              />
            </section>
          );
        })}
      </main>

      {/* Bespoke Web-Native Solomon Interstitial FX Layer */}
      <DemoTransitionFx
        seq={transitionSeq}
        effect={transitionEffect}
        direction={navDirection}
      />

      {/* Sleek Floating Bottom Navigation Pill with Subtle Interactive Cue Pips */}
      {!cinemaMode && (
        <footer
          aria-label="Slide controls"
          className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4"
        >
          <div
            className={`pointer-events-auto flex w-full max-w-2xl items-center gap-3 rounded-full border px-3 py-2 backdrop-blur-md shadow-lg transition-colors ${
              isDark
                ? "border-white/20 bg-[#071C33]/80 text-white"
                : "border-[#D2E0EE] bg-white/95 text-[#111820]"
            }`}
          >
            <button
              type="button"
              onClick={handleUserRetreat}
              disabled={atStart && !preview.state.active}
              aria-label="Previous step or slide"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                isDark
                  ? "border-white/20 hover:bg-white/15 text-white"
                  : "border-[#E2E8EE] hover:bg-[#F7F9FB] text-[#111820]"
              }`}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Click-to-Seek Interactive Progress Track */}
            <div
              className="relative flex-1 py-2.5 cursor-pointer group"
              role="slider"
              aria-label="Jump to slide"
              aria-valuemin={1}
              aria-valuemax={totalSlides}
              aria-valuenow={slideIdx + 1}
              tabIndex={0}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(0.9999, (e.clientX - rect.left) / rect.width));
                handleUserGoToSlide(Math.floor(ratio * totalSlides), 0);
              }}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(0.9999, (e.clientX - rect.left) / rect.width));
                setHoverIdx(Math.floor(ratio * totalSlides));
              }}
              onMouseLeave={() => setHoverIdx(null)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.stopPropagation();
                  handleUserAdvance();
                } else if (e.key === "ArrowLeft") {
                  e.stopPropagation();
                  handleUserRetreat();
                }
              }}
            >
              {hoverIdx !== null && (
                <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#111820] px-3 py-1 text-[11px] font-medium text-white shadow-md">
                  {hoverIdx + 1} · {DEMO_SLIDES[hoverIdx].title}
                </div>
              )}

              <div
                className={`h-1.5 w-full overflow-hidden rounded-full ${
                  isDark ? "bg-white/20" : "bg-[#E2E8EE]"
                }`}
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isDark ? "bg-[#E5B93C]" : "bg-[#0F4477]"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <span
              className={`shrink-0 px-1 text-xs font-semibold tabular-nums ${
                isDark ? "text-[#E2ECF5]" : "text-[#4E5D6C]"
              }`}
            >
              {slideIdx + 1} of {totalSlides}
            </span>

            {/* Subtle Clicker Cue Pips for current slide */}
            {currentMeta.maxStep > 0 && (
              <div
                className="hidden sm:flex items-center gap-1 px-1"
                aria-label={`Slide interaction step ${step + 1} of ${currentMeta.maxStep + 1}`}
              >
                {Array.from({ length: currentMeta.maxStep + 1 }, (_, idx) => {
                  const active = idx === step;
                  const passed = idx < step;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setStep(idx)}
                      aria-label={`Go to interaction step ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        active
                          ? isDark
                            ? "w-4 bg-[#E5B93C]"
                            : "w-4 bg-[#0F4477]"
                          : passed
                            ? isDark
                              ? "w-1.5 bg-[#E5B93C]/55"
                              : "w-1.5 bg-[#0F4477]/45"
                            : isDark
                              ? "w-1.5 bg-white/25"
                              : "w-1.5 bg-[#CBD5E1]"
                      }`}
                    />
                  );
                })}
              </div>
            )}

            {/* Visual Slide Overview Grid Trigger (Q&A Quick Jump) */}
            <button
              type="button"
              onClick={() => setGridOpen(true)}
              aria-label="Open slide overview"
              title="All slides (G)"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                isDark
                  ? "border-white/20 hover:bg-white/15 text-white"
                  : "border-[#E2E8EE] hover:bg-[#F7F9FB] text-[#4E5D6C]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleUserAdvance}
              disabled={atEnd && !preview.state.active}
              aria-label="Next step or slide"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                isDark
                  ? "bg-white text-[#0F4477] hover:bg-[#EBF2F9]"
                  : "bg-[#0F4477] text-white hover:bg-[#0B335A]"
              }`}
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </footer>
      )}

      {/* Clean Visual Slide Overview Modal (G key) */}
      {gridOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Presentation slides overview"
          className="fixed inset-0 z-50 flex flex-col bg-[#071C33]/94 p-6 sm:p-10 backdrop-blur-md overflow-y-auto"
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between pb-6">
            <div className="flex items-center gap-3">
              <SrcaLogo variant="icon" tone="white" className="h-8 w-8" />
              <h2 className="font-serif-display text-2xl font-bold text-white">
                Wantok Presentation
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setGridOpen(false)}
              aria-label="Close slide overview"
              className="rounded-full border border-white/25 bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mx-auto grid w-full max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4 pb-8">
            {DEMO_SLIDES.map((s, idx) => {
              const active = idx === slideIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleUserGoToSlide(idx, 0)}
                  className={`group overflow-hidden rounded-2xl border-2 text-left transition-all cursor-pointer ${
                    active
                      ? "border-[#E5B93C] bg-white shadow-xl"
                      : "border-white/15 bg-white/95 hover:border-white"
                  }`}
                >
                  <div className="relative aspect-[16/9] overflow-hidden bg-[#0A2540]">
                    {s.id === "about-us" ? (
                      <div className="grid h-full w-full grid-cols-3 gap-0.5 bg-white">
                        <img
                          src="/images/demo/team-tanner.webp"
                          alt="Tanner Abbott"
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                        />
                        <img
                          src="/images/demo/team-austin.webp"
                          alt="Austin Pence"
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                        />
                        <img
                          src="/images/demo/team-jarin.webp"
                          alt="Jarin Canar"
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <img
                        src={s.thumbnail}
                        alt={s.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute top-2 left-2 rounded-full bg-[#071C33]/85 px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="text-[11px] font-semibold text-[#0F4477]">{s.chapter}</p>
                    <p className="mt-0.5 truncate font-serif-display text-sm font-bold text-[#111820]">
                      {s.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
