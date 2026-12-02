import { useCallback, useEffect, useRef, useState } from "react";
import {
  Captions,
  CaptionsOff,
  FastForward,
  MousePointerClick,
  Music,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  X
} from "lucide-react";
import { DEMO_SLIDES } from "./DemoSlides";
import { solomonAudio } from "./solomonAudio";

export interface PreviewSpeakerSegment {
  speaker: "tanner" | "austin" | "jarin";
  speakerLabel: string;
  role: string;
  avatar: string;
  startSec: number;
  endSec: number;
  text: string;
}

export interface PreviewCue {
  id: string;
  slideIndex: number;
  step: number;
  speaker: "tanner" | "austin" | "jarin" | "team" | "music";
  speakerLabel: string;
  leadRole?: string;
  avatar: string | null;
  displayText: string;
  audioUrl: string | null;
  durationSec: number;
  preDelayMs: number;
  postDelayMs: number;
  nextAction: "click" | "hold" | "end";
  clickLabel: string | null;
  musicMode?: "duck" | "swell" | "silent";
  speakerSegments?: PreviewSpeakerSegment[];
  timelineStartSec: number;
  timelineDurationSec: number;
}

export interface PreviewManifest {
  version: number;
  generatedAt: string;
  modelId: string;
  totalDurationSec: number;
  cues: PreviewCue[];
}

export interface DemoPreviewState {
  available: boolean;
  active: boolean;
  playing: boolean;
  finished: boolean;
  speed: number;
  showScript: boolean;
  cueIndex: number;
  activeCue: PreviewCue | null;
  activeSpeakerLabel: string;
  activeSpeakerRole: string;
  activeAvatar: string | null;
  activeLine: string;
  elapsedSec: number;
  totalSec: number;
  clickFlashLabel: string | null;
  error: string | null;
}

const SPEED_OPTIONS = [1, 1.25, 1.5] as const;

export function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * Presenter Preview Mode engine:
 * Loads the private local ElevenLabs manifest from /__demo-preview/manifest.json
 * (served only during local dev/preview) and drives audio, auto-ducked bamboo music,
 * speaker switching, and clicker timing identically to a live stage run.
 */
export function useDemoPreview({
  slideIdx,
  step,
  goToSlide,
  advance,
  onAudioArmedChange
}: {
  slideIdx: number;
  step: number;
  goToSlide: (nextSlideIdx: number, nextStep?: number) => void;
  advance: () => void;
  onAudioArmedChange: (armed: boolean) => void;
}) {
  const [manifest, setManifest] = useState<PreviewManifest | null>(null);
  const [active, setActive] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [showScript, setShowScript] = useState<boolean>(true);
  const [cueIndex, setCueIndex] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [activeSpeakerLabel, setActiveSpeakerLabel] = useState<string>("Team 1-08");
  const [activeSpeakerRole, setActiveSpeakerRole] = useState<string>("Presenter Preview");
  const [activeAvatar, setActiveAvatar] = useState<string | null>("/images/demo/team-tanner.webp");
  const [activeLine, setActiveLine] = useState<string>("");
  const [clickFlashLabel, setClickFlashLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadRef = useRef<HTMLAudioElement | null>(null);
  const runIdRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);
  const speedRef = useRef<number>(1);
  const clickFlashTimerRef = useRef<number | null>(null);
  const advanceRef = useRef(advance);
  const goToSlideRef = useRef(goToSlide);
  const onAudioArmedChangeRef = useRef(onAudioArmedChange);

  useEffect(() => {
    advanceRef.current = advance;
  }, [advance]);

  useEffect(() => {
    goToSlideRef.current = goToSlide;
  }, [goToSlide]);

  useEffect(() => {
    onAudioArmedChangeRef.current = onAudioArmedChange;
  }, [onAudioArmedChange]);

  useEffect(() => {
    speedRef.current = speed;
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  // Probe dev-only /__demo-preview/manifest.json on mount (gracefully hidden in production)
  useEffect(() => {
    let cancelled = false;
    fetch("/__demo-preview/manifest.json", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<PreviewManifest>) : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.cues) && data.cues.length > 0) {
          setManifest(data);
        }
      })
      .catch(() => {
        // Production or preview audio not generated locally — hide button silently
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const ensureAudioElement = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const el = new Audio();
      el.preload = "auto";
      audioRef.current = el;
    }
    if (!preloadRef.current) {
      const pre = new Audio();
      pre.preload = "auto";
      preloadRef.current = pre;
    }
    return audioRef.current;
  }, []);

  const stopAudioNow = useCallback(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.removeAttribute("src");
      try {
        el.load();
      } catch {
        // Ignore media reset errors
      }
    }
  }, []);

  const triggerClickFlash = useCallback((label: string | null) => {
    if (clickFlashTimerRef.current !== null) {
      window.clearTimeout(clickFlashTimerRef.current);
      clickFlashTimerRef.current = null;
    }
    if (!label) {
      setClickFlashLabel(null);
      return;
    }
    setClickFlashLabel(label);
    clickFlashTimerRef.current = window.setTimeout(() => {
      setClickFlashLabel(null);
      clickFlashTimerRef.current = null;
    }, 1150);
  }, []);

  const waitPausable = useCallback(
    (durationMs: number, runId: number, onProgress?: (elapsedMs: number) => void) =>
      new Promise<boolean>((resolve) => {
        if (durationMs <= 0) {
          resolve(runIdRef.current === runId);
          return;
        }
        let elapsed = 0;
        let last = performance.now();
        const tick = (now: number) => {
          if (runIdRef.current !== runId) {
            resolve(false);
            return;
          }
          const dt = Math.min(120, Math.max(0, now - last));
          last = now;
          if (!pausedRef.current) {
            elapsed += dt * speedRef.current;
            onProgress?.(elapsed);
          }
          if (elapsed >= durationMs) {
            resolve(true);
            return;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    []
  );

  const playAudioCue = useCallback(
    (cue: PreviewCue, runId: number) =>
      new Promise<boolean>((resolve) => {
        if (!cue.audioUrl) {
          resolve(runIdRef.current === runId);
          return;
        }
        const el = ensureAudioElement();
        let settled = false;
        let rafId = 0;

        const cleanup = () => {
          if (rafId) cancelAnimationFrame(rafId);
          el.removeEventListener("ended", onEnded);
          el.removeEventListener("error", onError);
        };

        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve(ok);
        };

        const onEnded = () => finish(runIdRef.current === runId);
        const onError = () => {
          setError(`Could not load audio clip (${cue.id})`);
          finish(false);
        };

        const syncFrame = () => {
          if (runIdRef.current !== runId) {
            el.pause();
            finish(false);
            return;
          }
          const t = Number.isFinite(el.currentTime) ? el.currentTime : 0;
          setElapsedSec(cue.timelineStartSec + cue.preDelayMs / 1000 + t);

          if (cue.speakerSegments && cue.speakerSegments.length > 0) {
            const seg =
              cue.speakerSegments.find((s) => t >= s.startSec - 0.06 && t < s.endSec) ??
              cue.speakerSegments[cue.speakerSegments.length - 1];
            if (seg) {
              setActiveSpeakerLabel(seg.speakerLabel);
              setActiveSpeakerRole(seg.role);
              setActiveAvatar(seg.avatar);
              setActiveLine(seg.text);
            }
          }

          if (!settled) {
            rafId = requestAnimationFrame(syncFrame);
          }
        };

        el.addEventListener("ended", onEnded);
        el.addEventListener("error", onError);
        el.src = cue.audioUrl;
        el.currentTime = 0;
        el.playbackRate = speedRef.current;

        const playPromise = el.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              if (runIdRef.current !== runId) {
                el.pause();
                finish(false);
                return;
              }
              if (pausedRef.current) {
                el.pause();
              }
              rafId = requestAnimationFrame(syncFrame);
            })
            .catch(() => {
              setError("Browser blocked audio playback — click Play to resume.");
              pausedRef.current = true;
              setPlaying(false);
              rafId = requestAnimationFrame(syncFrame);
            });
        } else {
          rafId = requestAnimationFrame(syncFrame);
        }
      }),
    [ensureAudioElement]
  );

  const runFromCueIndex = useCallback(
    async (startIdx: number, syncInitialSlide: boolean) => {
      if (!manifest || manifest.cues.length === 0) return;

      const clampedStart = Math.max(0, Math.min(manifest.cues.length - 1, startIdx));
      const runId = ++runIdRef.current;
      pausedRef.current = false;
      setActive(true);
      setPlaying(true);
      setFinished(false);
      setError(null);

      // Sync initial deck position cleanly
      const firstCue = manifest.cues[clampedStart];
      if (syncInitialSlide) {
        goToSlideRef.current(firstCue.slideIndex, firstCue.step);
      }

      // If starting right on a music slide (Slide 2 step 1, Slide 3, or Slide 16), arm bamboo audio cleanly
      const startMeta = DEMO_SLIDES[firstCue.slideIndex];
      if (firstCue.slideIndex === 0 || (firstCue.slideIndex === 1 && firstCue.step === 0)) {
        solomonAudio.stop();
        solomonAudio.setDuckLevel(1.0);
        onAudioArmedChangeRef.current(false);
      } else if (firstCue.musicMode === "swell" || firstCue.musicMode === "duck") {
        if (!solomonAudio.getIsPlaying()) {
          solomonAudio.start(startMeta.mood, startMeta.audioCue);
          onAudioArmedChangeRef.current(true);
        }
      }

      for (let i = clampedStart; i < manifest.cues.length; i += 1) {
        if (runIdRef.current !== runId) return;
        const cue = manifest.cues[i];
        setCueIndex(i);
        setElapsedSec(cue.timelineStartSec);

        // Update speaker metadata immediately for this cue
        if (cue.speakerSegments && cue.speakerSegments.length > 0) {
          const seg0 = cue.speakerSegments[0];
          setActiveSpeakerLabel(seg0.speakerLabel);
          setActiveSpeakerRole(seg0.role);
          setActiveAvatar(seg0.avatar);
          setActiveLine(seg0.text);
        } else {
          setActiveSpeakerLabel(cue.speakerLabel);
          setActiveSpeakerRole(cue.leadRole ?? "Presenter");
          setActiveAvatar(cue.avatar);
          setActiveLine(cue.displayText);
        }

        // Preload next cue's MP3 cleanly so transitions have zero gap
        const nextCue = manifest.cues[i + 1];
        if (nextCue?.audioUrl && preloadRef.current) {
          preloadRef.current.src = nextCue.audioUrl;
        }

        // Apply bamboo music ducking / swell for this cue
        if (cue.musicMode === "swell") {
          const meta = DEMO_SLIDES[cue.slideIndex];
          if (!solomonAudio.getIsPlaying()) {
            solomonAudio.start(meta.mood, meta.audioCue);
            onAudioArmedChangeRef.current(true);
          }
          solomonAudio.setDuckLevel(1.0);
        } else if (cue.musicMode === "duck") {
          const meta = DEMO_SLIDES[cue.slideIndex];
          if (!solomonAudio.getIsPlaying()) {
            solomonAudio.start(meta.mood, meta.audioCue);
            onAudioArmedChangeRef.current(true);
          }
          // Let sunrise/panpipe entrance breathe at full volume during preDelay, then duck cleanly for speech
          solomonAudio.setDuckLevel(cue.preDelayMs >= 1000 ? 0.85 : 0.24);
        } else {
          solomonAudio.setDuckLevel(1.0);
        }

        // 1. Pre-speech breathing room (lets slide transition / slider wipe / cursor settle)
        if (cue.preDelayMs > 0) {
          const ok = await waitPausable(cue.preDelayMs, runId, (ms) => {
            setElapsedSec(cue.timelineStartSec + ms / 1000);
          });
          if (!ok) return;
        }

        // Duck bamboo audio cleanly right as voice begins
        if (cue.musicMode === "duck") {
          solomonAudio.setDuckLevel(0.24);
        }

        // 2. Play ElevenLabs v4 voice track OR run music/visual beat timer
        if (cue.audioUrl) {
          const ok = await playAudioCue(cue, runId);
          if (!ok) return;
        } else {
          const ok = await waitPausable(cue.durationSec * 1000, runId, (ms) => {
            setElapsedSec(cue.timelineStartSec + cue.preDelayMs / 1000 + ms / 1000);
          });
          if (!ok) return;
        }

        // On Slide 16 closing breath, gently swell the bamboo panpipes back up!
        if (cue.nextAction === "end" && cue.musicMode === "duck") {
          solomonAudio.setDuckLevel(0.95);
        }

        // 3. Post-speech natural pause before pressing clicker
        if (cue.postDelayMs > 0) {
          const ok = await waitPausable(cue.postDelayMs, runId, (ms) => {
            setElapsedSec(
              cue.timelineStartSec + cue.preDelayMs / 1000 + cue.durationSec + ms / 1000
            );
          });
          if (!ok) return;
        }

        if (runIdRef.current !== runId) return;

        // 4. Execute clicker action
        if (cue.nextAction === "click") {
          triggerClickFlash(cue.clickLabel ?? "Next cue");
          advanceRef.current();
          // Keep target slide/step exact in case user manually tapped earlier
          if (nextCue) {
            // Brief micro-yield so advance()'s React transition commits cleanly
            const ok = await waitPausable(60, runId);
            if (!ok) return;
          }
        } else if (cue.nextAction === "end") {
          setPlaying(false);
          setFinished(true);
          setElapsedSec(manifest.totalDurationSec);
          return;
        }
      }
    },
    [manifest, playAudioCue, triggerClickFlash, waitPausable]
  );

  const findCueIndexForPosition = useCallback(
    (targetSlideIdx: number, targetStep: number): number => {
      if (!manifest) return 0;
      const exact = manifest.cues.findIndex(
        (c) => c.slideIndex === targetSlideIdx && c.step === targetStep
      );
      if (exact >= 0) return exact;
      const bySlide = manifest.cues.findIndex((c) => c.slideIndex === targetSlideIdx);
      return bySlide >= 0 ? bySlide : 0;
    },
    [manifest]
  );

  const startFromCurrent = useCallback(() => {
    if (!manifest) return;
    ensureAudioElement();
    const idx = findCueIndexForPosition(slideIdx, step);
    runFromCueIndex(idx, true);
  }, [ensureAudioElement, findCueIndexForPosition, manifest, runFromCueIndex, slideIdx, step]);

  const restartFromBeginning = useCallback(() => {
    if (!manifest) return;
    ensureAudioElement();
    stopAudioNow();
    runFromCueIndex(0, true);
  }, [ensureAudioElement, manifest, runFromCueIndex, stopAudioNow]);

  const togglePlayPause = useCallback(() => {
    if (!active) {
      startFromCurrent();
      return;
    }
    if (finished) {
      restartFromBeginning();
      return;
    }
    const nextPaused = !pausedRef.current;
    pausedRef.current = nextPaused;
    setPlaying(!nextPaused);
    setError(null);
    const el = audioRef.current;
    if (el && el.src) {
      if (nextPaused) {
        el.pause();
      } else {
        el.playbackRate = speedRef.current;
        el.play().catch(() => {
          setError("Click Play again to resume audio.");
        });
      }
    }
  }, [active, finished, restartFromBeginning, startFromCurrent]);

  const stopPreview = useCallback(() => {
    runIdRef.current += 1;
    pausedRef.current = false;
    stopAudioNow();
    triggerClickFlash(null);
    solomonAudio.setDuckLevel(1.0);
    setActive(false);
    setPlaying(false);
    setFinished(false);
    setError(null);
  }, [stopAudioNow, triggerClickFlash]);

  const jumpToCue = useCallback(
    (nextCueIdx: number) => {
      if (!manifest) return;
      stopAudioNow();
      const clamped = Math.max(0, Math.min(manifest.cues.length - 1, nextCueIdx));
      runFromCueIndex(clamped, true);
    },
    [manifest, runFromCueIndex, stopAudioNow]
  );

  const jumpToSlideInPreview = useCallback(
    (targetSlideIdx: number, targetStep = 0) => {
      if (!manifest) return;
      stopAudioNow();
      const idx = findCueIndexForPosition(targetSlideIdx, targetStep);
      runFromCueIndex(idx, true);
    },
    [findCueIndexForPosition, manifest, runFromCueIndex, stopAudioNow]
  );

  const cycleSpeed = useCallback(() => {
    setSpeed((curr) => {
      const idx = SPEED_OPTIONS.indexOf(curr as (typeof SPEED_OPTIONS)[number]);
      return SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    });
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      if (clickFlashTimerRef.current !== null) {
        window.clearTimeout(clickFlashTimerRef.current);
      }
      stopAudioNow();
      solomonAudio.setDuckLevel(1.0);
    };
  }, [stopAudioNow]);

  const state: DemoPreviewState = {
    available: Boolean(manifest),
    active,
    playing,
    finished,
    speed,
    showScript,
    cueIndex,
    activeCue: manifest?.cues[cueIndex] ?? null,
    activeSpeakerLabel,
    activeSpeakerRole,
    activeAvatar,
    activeLine,
    elapsedSec,
    totalSec: manifest?.totalDurationSec ?? 0,
    clickFlashLabel,
    error
  };

  return {
    state,
    manifest,
    startFromCurrent,
    restartFromBeginning,
    togglePlayPause,
    stopPreview,
    jumpToCue,
    jumpToSlideInPreview,
    cycleSpeed,
    toggleScript: () => setShowScript((v) => !v)
  };
}

/**
 * Compact Keynote-style Presenter Preview Console docked cleanly at top-center
 * plus an optional toggleable presenter teleprompter strip above the bottom nav.
 */
export function DemoPreviewHud({
  state,
  totalCues,
  isDark,
  onTogglePlayPause,
  onRestart,
  onPrevCue,
  onNextCue,
  onCycleSpeed,
  onToggleScript,
  onStop
}: {
  state: DemoPreviewState;
  totalCues: number;
  isDark: boolean;
  onTogglePlayPause: () => void;
  onRestart: () => void;
  onPrevCue: () => void;
  onNextCue: () => void;
  onCycleSpeed: () => void;
  onToggleScript: () => void;
  onStop: () => void;
}) {
  if (!state.active) return null;

  const isMusicBeat = state.activeCue?.speaker === "music";

  return (
    <>
      {/* Top-Center Floating Presenter Control Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-3.5 z-40 flex flex-col items-center gap-2 px-4">
        <div
          role="region"
          aria-label="Presenter preview controls"
          className={`pointer-events-auto flex flex-wrap items-center gap-2 rounded-full border px-2.5 py-1.5 backdrop-blur-md shadow-lg transition-colors ${
            isDark
              ? "border-white/25 bg-[#071C33]/88 text-white"
              : "border-[#CBD9E8] bg-white/96 text-[#111820]"
          }`}
        >
          {/* Active Speaker Avatar & Name */}
          <div className="flex items-center gap-2 pl-0.5 pr-1">
            <div className="relative flex h-7 w-7 shrink-0 items-center justify-center">
              {state.activeAvatar ? (
                <img
                  src={state.activeAvatar}
                  alt={state.activeSpeakerLabel}
                  className={`h-7 w-7 rounded-full object-cover ring-2 ${
                    state.playing ? "ring-[#175C3E]" : "ring-[#94A3B8]"
                  }`}
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D49A22] text-[#071C33]">
                  <Music className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              )}
              {state.playing && (
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 ${
                    isDark ? "border-[#071C33]" : "border-white"
                  } ${isMusicBeat ? "bg-[#E5B93C]" : "bg-[#175C3E]"}`}
                />
              )}
            </div>
            <div className="hidden sm:block leading-tight">
              <p className="text-xs font-bold">{state.activeSpeakerLabel}</p>
              <p className={`text-[10px] font-medium ${isDark ? "text-[#CBD9E8]" : "text-[#4E5D6C]"}`}>
                {state.finished ? "Finished" : state.playing ? state.activeSpeakerRole : "Paused"}
              </p>
            </div>
          </div>

          <span
            className={`h-5 w-px ${isDark ? "bg-white/20" : "bg-[#E2E8EE]"}`}
            aria-hidden="true"
          />

          {/* Transport Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onPrevCue}
              disabled={state.cueIndex <= 0}
              aria-label="Previous narration cue"
              title="Previous cue"
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer disabled:opacity-35 ${
                isDark ? "hover:bg-white/15 text-white" : "hover:bg-[#EDF2F7] text-[#334155]"
              }`}
            >
              <SkipBack className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onTogglePlayPause}
              aria-label={state.playing ? "Pause preview" : "Resume preview"}
              title={state.playing ? "Pause (P)" : "Resume (P)"}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                isDark
                  ? "bg-[#E5B93C] text-[#071C33] hover:bg-[#F0C95A]"
                  : "bg-[#0F4477] text-white hover:bg-[#0B335A]"
              }`}
            >
              {state.playing ? (
                <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current ml-0.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onNextCue}
              disabled={state.cueIndex >= totalCues - 1}
              aria-label="Next narration cue"
              title="Next cue"
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer disabled:opacity-35 ${
                isDark ? "hover:bg-white/15 text-white" : "hover:bg-[#EDF2F7] text-[#334155]"
              }`}
            >
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onRestart}
              aria-label="Restart presentation preview from Slide 1"
              title="Start from Slide 1"
              className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
                isDark ? "hover:bg-white/15 text-white" : "hover:bg-[#EDF2F7] text-[#334155]"
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <span
            className={`hidden md:inline-block h-5 w-px ${isDark ? "bg-white/20" : "bg-[#E2E8EE]"}`}
            aria-hidden="true"
          />

          {/* Presentation Clock + Playback Speed + Teleprompter Toggle */}
          <span
            className={`hidden md:inline-block text-[11px] font-semibold tabular-nums px-1 ${
              isDark ? "text-[#E2ECF5]" : "text-[#4E5D6C]"
            }`}
          >
            {formatClock(state.elapsedSec)} / {formatClock(state.totalSec)}
          </span>

          <button
            type="button"
            onClick={onCycleSpeed}
            aria-label={`Playback speed ${state.speed}x`}
            title="Change playback speed"
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
              isDark
                ? "bg-white/12 text-white hover:bg-white/20"
                : "bg-[#F1F5F9] text-[#0F4477] hover:bg-[#E2ECF5]"
            }`}
          >
            <FastForward className="h-3 w-3" aria-hidden="true" />
            <span>{state.speed}×</span>
          </button>

          <button
            type="button"
            onClick={onToggleScript}
            aria-pressed={state.showScript}
            aria-label={state.showScript ? "Hide presenter script strip" : "Show presenter script strip"}
            title="Toggle presenter script"
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
              state.showScript
                ? isDark
                  ? "bg-white text-[#071C33]"
                  : "bg-[#175C3E] text-white"
                : isDark
                  ? "bg-white/12 text-white hover:bg-white/20"
                  : "bg-[#F1F5F9] text-[#4E5D6C] hover:bg-[#E2E8EE]"
            }`}
          >
            {state.showScript ? (
              <Captions className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <CaptionsOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">Script</span>
          </button>

          <button
            type="button"
            onClick={onStop}
            aria-label="Exit preview mode"
            title="Exit Preview (Esc)"
            className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer ${
              isDark ? "hover:bg-white/15 text-white/85" : "hover:bg-[#FEF3F2] text-[#4E5D6C] hover:text-[#B42318]"
            }`}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Tactile Clicker Cue Flash Indicator */}
        {state.clickFlashLabel && (
          <div className="pointer-events-none inline-flex items-center gap-1.5 rounded-full bg-[#D49A22] px-3.5 py-1 text-xs font-bold text-[#071C33] shadow-md demo-pop-in">
            <MousePointerClick className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Click · {state.clickFlashLabel}</span>
          </div>
        )}

        {state.error && (
          <div className="pointer-events-auto rounded-full bg-[#B42318] px-3.5 py-1 text-xs font-semibold text-white shadow-md">
            {state.error}
          </div>
        )}
      </div>

      {/* Optional Presenter Teleprompter Strip (toggleable via Script button) */}
      {state.showScript && state.activeLine && (
        <aside
          aria-label="Live presenter script"
          className="pointer-events-none fixed inset-x-0 bottom-20 z-30 flex justify-center px-4"
        >
          <div className="pointer-events-auto flex w-full max-w-3xl items-center justify-between gap-4 rounded-2xl border border-white/15 bg-[#071C33]/86 px-5 py-3 text-white shadow-xl backdrop-blur-md">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[11px] font-semibold text-[#E5B93C]">
                <span>{state.activeSpeakerLabel}</span>
                {state.activeCue?.clickLabel && state.activeCue.nextAction === "click" && (
                  <>
                    <span className="text-white/35">·</span>
                    <span className="text-[#CBD9E8] truncate">
                      Next click: {state.activeCue.clickLabel}
                    </span>
                  </>
                )}
              </div>
              <p className="mt-0.5 line-clamp-2 text-xs sm:text-sm leading-relaxed text-white/95">
                {state.activeLine}
              </p>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
