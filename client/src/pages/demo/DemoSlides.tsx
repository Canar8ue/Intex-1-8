import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  Code2,
  Database,
  Download,
  ExternalLink,
  EyeOff,
  FileSpreadsheet,
  Globe,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  MessageCircle,
  Mic,
  Monitor,
  RefreshCw,
  RotateCcw,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Volume2,
  WifiOff,
  X
} from "lucide-react";
import { SrcaLogo } from "../../components/brand/SrcaLogo";
import { usePrototype } from "../../context/PrototypeContext";
import { DIGITAL_GAP_SERIES, NATIONAL_CONTEXT, ORCHARD_CHARITIES_990PF } from "../../data/solomonStatsData";
import { SRCA_BUSINESSES } from "../../data/mockSrcaData";
import { SlideLogoCraft } from "./DemoLogoShowcase";
import {
  AnimatedStatNumber,
  ArchipelagoStageMap,
  BambooBreathVisual,
  BeforeAfterSlider
} from "./DemoVisuals";
import { type DemoAudioMood, type PipeNoteEvent, solomonAudio } from "./solomonAudio";

export type DemoTransitionEffect = "ripples" | "waves" | "crest" | "hairline" | "spatial";

export const DEMO_ALL_IMAGE_URLS: string[] = [
  "/images/demo/wantok-cover.webp",
  "/images/demo/bamboo-panpipes.webp",
  "/images/demo/islands-dusk.webp",
  "/images/demo/sunrise-finale.webp",
  "/images/demo/qr-srca.svg",
  "/images/hero-solomon-community.webp",
  "/images/real-honiara-team.webp",
  "/images/team-corey-janis.webp",
  "/images/team-honiara-officers.webp",
  "/images/real-construction-crew.webp",
  "/images/real-home-repair-before.webp",
  "/images/real-home-repair-after.webp",
  "/images/pillar-education.webp",
  "/images/real-wash-station.webp",
  "/images/real-womens-cafe-team.webp",
  "/images/real-small-business-classes.webp",
  "/images/island-auki-malaita.webp",
  "/images/island-ulawa-makira.webp"
];

export interface DemoSlideMeta {
  id: string;
  chapter: string;
  title: string;
  darkSurface: boolean;
  mood: DemoAudioMood;
  transition: DemoTransitionEffect;
  maxStep: number;
  thumbnail: string;
}

export const DEMO_SLIDES: DemoSlideMeta[] = [
  {
    id: "wantok",
    chapter: "Wantok",
    title: "Wantok",
    darkSurface: true,
    mood: "hook",
    transition: "ripples",
    maxStep: 1,
    thumbnail: "/images/demo/wantok-cover.webp"
  },
  {
    id: "shared-breath",
    chapter: "Wantok",
    title: "Shared breath",
    darkSurface: false,
    mood: "hook",
    transition: "ripples",
    maxStep: 2,
    thumbnail: "/images/demo/bamboo-panpipes.webp"
  },
  {
    id: "the-barriers",
    chapter: "The Challenge",
    title: "The challenges of Wantok",
    darkSurface: false,
    mood: "tension",
    transition: "hairline",
    maxStep: 1,
    thumbnail: "/images/hero-solomon-community.webp"
  },
  {
    id: "the-distance",
    chapter: "The Challenge",
    title: "900 islands with almost no web presence",
    darkSurface: true,
    mood: "tension",
    transition: "waves",
    maxStep: 1,
    thumbnail: "/images/demo/islands-dusk.webp"
  },
  {
    id: "meet-srca",
    chapter: "Rising Together",
    title: "Solomon Rise & Care",
    darkSurface: false,
    mood: "rising",
    transition: "crest",
    maxStep: 0,
    thumbnail: "/images/real-honiara-team.webp"
  },
  {
    id: "before-after",
    chapter: "Rising Together",
    title: "Dignity you can see",
    darkSurface: false,
    mood: "rising",
    transition: "hairline",
    maxStep: 4,
    thumbnail: "/images/real-home-repair-after.webp"
  },
  {
    id: "jobs-first",
    chapter: "Rising Together",
    title: "Jobs first, then business",
    darkSurface: false,
    mood: "rising",
    transition: "hairline",
    maxStep: 2,
    thumbnail: "/images/real-womens-cafe-team.webp"
  },
  {
    id: "brand-logo",
    chapter: "Identity",
    title: "A mark built to belong",
    darkSurface: false,
    mood: "rising",
    transition: "crest",
    maxStep: 3,
    thumbnail: "/images/team-honiara-officers.webp"
  },
  {
    id: "three-surfaces",
    chapter: "The Platform",
    title: "One shared system",
    darkSurface: false,
    mood: "rising",
    transition: "spatial",
    maxStep: 2,
    thumbnail: "/images/real-construction-crew.webp"
  },
  {
    id: "field-pwa",
    chapter: "The Platform",
    title: "Built for the islands",
    darkSurface: false,
    mood: "rising",
    transition: "spatial",
    maxStep: 3,
    thumbnail: "/images/real-small-business-classes.webp"
  },
  {
    id: "live-demo",
    chapter: "Live Demo",
    title: "Live in production",
    darkSurface: false,
    mood: "demo",
    transition: "waves",
    maxStep: 5,
    thumbnail: "/images/pillar-education.webp"
  },
  {
    id: "trust-and-ai",
    chapter: "Handoff",
    title: "Human verification",
    darkSurface: false,
    mood: "rising",
    transition: "hairline",
    maxStep: 2,
    thumbnail: "/images/real-construction-crew.webp"
  },
  {
    id: "handing-over",
    chapter: "Handoff",
    title: "Handing the product over",
    darkSurface: false,
    mood: "rising",
    transition: "crest",
    maxStep: 3,
    thumbnail: "/images/real-honiara-team.webp"
  },
  {
    id: "running-costs",
    chapter: "Handoff",
    title: "What it costs to run",
    darkSurface: false,
    mood: "rising",
    transition: "hairline",
    maxStep: 2,
    thumbnail: "/images/hero-solomon-community.webp"
  },
  {
    id: "wantok-finale",
    chapter: "Wantok",
    title: "Wantok · Rising Together",
    darkSurface: true,
    mood: "hook",
    transition: "ripples",
    maxStep: 0,
    thumbnail: "/images/demo/sunrise-finale.webp"
  }
];

interface SlideProps {
  isActive: boolean;
  step: number;
  onSetStep: (nextStep: number) => void;
  onNext: () => void;
  onStartWithAudio: () => void;
  isAudioPlaying: boolean;
  lastNote: PipeNoteEvent | null;
}

/* ============================================================================
 * Slide 1 — Cover Hook: "Wantok"
 * Step 0: Calm stillness -> Click 1: Starts Solomon bamboo sound & reveals subtitle
 * ============================================================================ */
function SlideWantokCover({ step, onNext, onStartWithAudio, isAudioPlaying }: SlideProps) {
  const revealed = step >= 1 || isAudioPlaying;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#071C33]">
      <img
        src="/images/demo/wantok-cover.webp"
        alt="Solomon Islands outrigger canoes crossing a calm lagoon at golden dawn"
        className="absolute inset-0 h-full w-full object-cover object-center demo-ken-burns"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#06182C]/92 via-[#071C33]/48 to-[#071C33]/35"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-8 pb-28 pt-24 sm:px-12 lg:px-16">
        <div className="max-w-3xl">
          <h1 className="font-serif-display text-6xl font-bold tracking-tight text-white sm:text-8xl lg:text-[6.75rem] leading-[0.95] k-mask">
            <span className="k-mask-text">Wantok</span>
          </h1>
          <div className="k-up k-d1">
            <p
              className={`mt-5 text-xl font-normal tracking-wide text-[#E2ECF5] sm:text-2xl lg:text-[1.75rem] transition-opacity duration-500 ${
                revealed ? "opacity-100" : "opacity-85"
              }`}
            >
              One talk. One people. One shared responsibility.
            </p>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-4 k-pop k-d2">
            <button
              type="button"
              onClick={onStartWithAudio}
              className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#0F4477] shadow-lg hover:bg-[#EBF2F9] transition-colors cursor-pointer"
            >
              <Volume2 className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
              <span>{isAudioPlaying ? "Continue" : "Listen & Begin"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            {!isAudioPlaying && (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-[#071C33]/45 px-6 py-3.5 text-sm font-medium text-white backdrop-blur-xs hover:bg-white/15 transition-colors cursor-pointer"
              >
                <span>Continue silently</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5 text-xs text-[#D6E2EE] k-up k-d3">
          <span>Solomon Rise &amp; Care Association</span>
          <span>Section 1 · Team 8 · Tanner Abbott · Austin Pence · Jarin Canar</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 2 — The Heart of Wantok (Bamboo 'Au Panpipes & Interlocking Breath)
 * Step 0: Overview -> Click 1: Sounds Voice A (D4) -> Click 2: Sounds Voice B (A4)
 * ============================================================================ */
function SlideSharedBreath({ isActive, step, lastNote, isAudioPlaying }: SlideProps) {
  const prevStepRef = useRef(step);

  // Clicking forward on Slide 2 plays alternating Voice A then Voice B live
  useEffect(() => {
    if (!isActive) {
      prevStepRef.current = step;
      return;
    }
    if (step !== prevStepRef.current) {
      if (step === 1) {
        solomonAudio.playSinglePipe(0, "A", 1.15, 0.88);
      } else if (step === 2) {
        solomonAudio.playSinglePipe(3, "B", 1.25, 0.9);
      }
      prevStepRef.current = step;
    }
  }, [isActive, step]);

  return (
    <div className="flex h-full w-full items-center bg-[#FAFBFD] px-6 pt-16 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="relative overflow-hidden rounded-3xl border border-[#E2E8EE] bg-white shadow-xl aspect-[4/3] k-photo">
          <img
            src="/images/demo/bamboo-panpipes.webp"
            alt="Traditional Solomon Islands golden bamboo panpipes bound with woven fiber"
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A2540]/85 via-[#0A2540]/25 to-transparent px-6 pb-5 pt-16"
            aria-hidden="true"
          >
            <p className="text-xs font-medium tracking-wide text-[#E2ECF5]">
              Malaita &rsquo;Au Bamboo Panpipes
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <h2 className="font-serif-display text-5xl font-bold tracking-tight text-[#111820] sm:text-6xl leading-[1.04] k-mask">
            <span className="k-mask-text k-d1">Shared breath.</span>
          </h2>

          <div className="mt-8 rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-xs k-pop k-d2">
            <BambooBreathVisual lastNote={lastNote} isPlaying={isAudioPlaying} />
          </div>

          <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[#E2E8EE] pt-6 k-up k-d3">
            <div className={`transition-opacity duration-300 ${step === 0 || step >= 1 ? "opacity-100" : "opacity-45"}`}>
              <p className="font-serif-display text-xl font-bold text-[#0F4477]">Kinship</p>
            </div>
            <div className={`transition-opacity duration-300 ${step === 0 || step >= 2 ? "opacity-100" : "opacity-45"}`}>
              <p className="font-serif-display text-xl font-bold text-[#175C3E]">Reciprocity</p>
            </div>
            <div className={`transition-opacity duration-300 ${step === 0 || step >= 2 ? "opacity-100" : "opacity-45"}`}>
              <p className="font-serif-display text-xl font-bold text-[#946208]">Resilience</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 3 — The Barriers (Real World Bank / ILOSTAT & ITU Interactive Visuals)
 * Step 0: Livelihoods -> Click 1: Grid & Internet
 * ============================================================================ */
function SlideBarriers({ isActive, step, onSetStep }: SlideProps) {
  const view: "livelihoods" | "digital" = step >= 1 ? "digital" : "livelihoods";
  const figures = Array.from({ length: 10 }, (_, idx) => idx);
  const barColors = [
    "bg-[#8EB2D6]",
    "bg-[#4E84BA]",
    "bg-[#24609B]",
    "bg-[#1A5188]",
    "bg-[#134B80]",
    "bg-[#0F4477]"
  ];

  return (
    <div className="flex h-full w-full items-center bg-white px-6 pt-16 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-5 pb-6 border-b border-[#E2E8EE]">
          <div>
            <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.25rem] leading-[1.05] k-mask">
              <span className="k-mask-text">The challenges of Wantok</span>
            </h2>
            <p className="mt-2 text-xs text-[#4E5D6C] k-up k-d1">
              World Bank Country Diagnostic · ILOSTAT · ITU (2024–2026)
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Solomon Islands national indicators"
            className="inline-flex rounded-full border border-[#E2E8EE] bg-[#F7F9FB] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === "livelihoods"}
              onClick={() => onSetStep(0)}
              className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                view === "livelihoods"
                  ? "bg-[#0F4477] text-white"
                  : "text-[#4E5D6C] hover:text-[#111820]"
              }`}
            >
              Livelihoods
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "digital"}
              onClick={() => onSetStep(1)}
              className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                view === "digital"
                  ? "bg-[#0F4477] text-white"
                  : "text-[#4E5D6C] hover:text-[#111820]"
              }`}
            >
              Grid &amp; Internet
            </button>
          </div>
        </div>

        {view === "livelihoods" ? (
          <div key="livelihoods" className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-7 sm:p-8 k-left k-d1">
              <svg
                viewBox="0 0 320 152"
                className="w-full max-h-[220px] h-auto"
                role="img"
                aria-label="Seven in ten workers hold informal or subsistence livelihoods"
              >
                {figures.map((idx) => {
                  const col = idx % 5;
                  const row = Math.floor(idx / 5);
                  const x = 32 + col * 64;
                  const y = 16 + row * 70;
                  const active = idx < 7;
                  const fill = active ? "#0F4477" : "#D6DEE6";
                  return (
                    <g key={idx} transform={`translate(${x}, ${y})`}>
                      <circle cx="0" cy="0" r="8.5" fill={fill} />
                      <path
                        d="M -11 16 C -11 11.5, -6 10, 0 10 C 6 10, 11 11.5, 11 16 L 13 33 L 8 33 L 7 49 L -7 49 L -8 33 L -13 33 Z"
                        fill={fill}
                      />
                    </g>
                  );
                })}
              </svg>
              <div className="mt-5 flex items-baseline justify-between border-t border-[#E2E8EE] pt-4">
                <span className="font-serif-display text-4xl font-bold text-[#0F4477]">
                  <AnimatedStatNumber active={isActive} target={NATIONAL_CONTEXT.vulnerableEmploymentPct} decimals={1} suffix="%" />
                </span>
                <span className="text-sm font-medium text-[#4E5D6C]">Informal livelihoods</span>
              </div>
            </div>

            <div className="grid gap-5">
              <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-2xs k-pop k-d2">
                <p className="font-serif-display text-5xl font-bold text-[#111820] sm:text-6xl">
                  <AnimatedStatNumber active={isActive} target={NATIONAL_CONTEXT.belowPovertyLinePct} suffix="%" />
                </p>
                <p className="mt-2 text-sm font-medium text-[#4E5D6C]">
                  Living under $3.65 per day
                </p>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-2xs k-pop k-d3">
                  <p className="font-serif-display text-4xl font-bold text-[#0F4477] sm:text-5xl">
                    <AnimatedStatNumber active={isActive} target={NATIONAL_CONTEXT.annualYouthEnteringJobMarket} />
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#4E5D6C]">
                    Youth entering workforce yearly
                  </p>
                </div>
                <div className="rounded-3xl border border-[#E2E8EE] bg-[#FBF5E6] p-6 k-pop k-d4">
                  <p className="font-serif-display text-4xl font-bold text-[#946208] sm:text-5xl">
                    <AnimatedStatNumber active={isActive} target={NATIONAL_CONTEXT.annualFormalJobsCreated} />
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#946208]">
                    Formal jobs created yearly
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div key="digital" className="mt-8 grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-7 demo-scale-in">
              <div className="grid grid-cols-6 items-end gap-3 sm:gap-5 h-52 pt-4">
                {DIGITAL_GAP_SERIES.map((pt, idx) => (
                  <div key={pt.year} className="flex flex-col items-center justify-end h-full">
                    <span className="mb-2 text-xs font-semibold tabular-nums text-[#0F4477]">
                      {pt.gapPts.toFixed(0)} pts
                    </span>
                    <div
                      className={`w-full max-w-[52px] rounded-t-xl demo-bar-rise ${barColors[idx]}`}
                      style={{
                        height: `${Math.round((pt.gapPts / 50) * 100)}%`,
                        animationDelay: `${idx * 75}ms`
                      }}
                    />
                    <span className="mt-2.5 text-xs font-medium tabular-nums text-[#4E5D6C]">
                      {pt.year}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#E2E8EE] pt-4 text-xs font-semibold text-[#0F4477]">
                <span>Gap behind global internet average</span>
                <span className="tabular-nums">{NATIONAL_CONTEXT.gapIncreasePts} pts since 2019</span>
              </div>
            </div>

            <div className="grid gap-5">
              <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-2xs demo-fade-up demo-stagger-1">
                <p className="font-serif-display text-5xl font-bold text-[#0F4477] sm:text-6xl">
                  <AnimatedStatNumber active={isActive} target={NATIONAL_CONTEXT.offlinePct2024} suffix="%" />
                </p>
                <p className="mt-2 text-sm font-medium text-[#4E5D6C]">
                  Offline nationwide ({NATIONAL_CONTEXT.offlineCount2024Label} residents)
                </p>
              </div>
              <div className="rounded-3xl border border-[#E2E8EE] bg-[#E8F4EE] p-6 demo-fade-up demo-stagger-2">
                <p className="font-serif-display text-5xl font-bold text-[#175C3E] sm:text-6xl">
                  <AnimatedStatNumber active={isActive} target={NATIONAL_CONTEXT.gridConnectedPct} suffix="%" />
                </p>
                <p className="mt-2 text-sm font-medium text-[#175C3E]">
                  Connected to national power grid
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 4 — The Distance (Archipelago Dusk + Coastline Vector)
 * Step 0: Honiara HQ only -> Click 1: Illuminates all outer-island routes
 * ============================================================================ */
function SlideDistance({ step }: SlideProps) {
  const showRoutes = step >= 1;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#071C33]">
      <img
        src="/images/demo/islands-dusk.webp"
        alt="Quiet coastal village across misty Solomon Islands waters at twilight"
        className="absolute inset-0 h-full w-full object-cover object-center demo-ken-burns"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#06172A]/95 via-[#071C33]/80 to-[#071C33]/55"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid h-full max-w-7xl items-center gap-10 px-8 py-24 sm:px-12 lg:grid-cols-[0.95fr_1.05fr] lg:px-16">
        <div>
          <h2 className="font-serif-display text-5xl font-bold tracking-tight text-white sm:text-6xl leading-[1.04] k-mask">
            <span className="k-mask-text">
              900 islands
              <br />
              with almost no web presence.
            </span>
          </h2>

          <div className="mt-10 space-y-4">
            <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/8 px-5 py-4 backdrop-blur-xs k-left k-d1">
              <Smartphone className="h-5 w-5 shrink-0 text-[#E5B93C]" aria-hidden="true" />
              <span className="text-base font-medium text-white">Low-cost Android devices</span>
            </div>
            <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/8 px-5 py-4 backdrop-blur-xs k-left k-d2">
              <WifiOff className="h-5 w-5 shrink-0 text-[#E5B93C]" aria-hidden="true" />
              <span className="text-base font-medium text-white">Slow, costly, or absent signal</span>
            </div>
            <div className="k-left k-d3">
              <div
                className={`flex items-center gap-4 rounded-2xl border px-5 py-4 backdrop-blur-xs transition-all duration-500 ${
                  showRoutes
                    ? "border-[#E5B93C]/70 bg-[#E5B93C]/15"
                    : "border-white/15 bg-white/8"
                }`}
              >
                <Globe className="h-5 w-5 shrink-0 text-[#E5B93C]" aria-hidden="true" />
                <span className="text-base font-medium text-white">Invisible to US donors &amp; partners</span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-[#071C33]/65 p-5 backdrop-blur-sm k-right k-d2">
          <ArchipelagoStageMap selectedSite="Honiara" darkMode highlightAll={showRoutes} />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 5 — Meet Solomon Rise & Care (Real SRCA People Mosaic + Live Metrics)
 * ============================================================================ */
function SlideMeetSrca({ isActive }: { isActive: boolean }) {
  const { metrics } = usePrototype();

  return (
    <div className="flex h-full w-full items-center bg-white px-6 pt-16 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14">
        <div>
          <div className="k-up">
            <SrcaLogo variant="full" tone="color" className="h-11 w-auto" />
          </div>

          <h2 className="mt-7 font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl leading-[1.06] k-mask">
            <span className="k-mask-text k-d1">
              Rising Together,
              <br />
              Caring Forever.
            </span>
          </h2>

          <div className="mt-9 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-5 k-pop k-d2">
              <p className="font-serif-display text-4xl font-bold text-[#111820]">
                <AnimatedStatNumber active={isActive} target={metrics.childrenInSchool} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#4E5D6C]">Students in school</p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-5 k-pop k-d3">
              <p className="font-serif-display text-4xl font-bold text-[#175C3E]">
                <AnimatedStatNumber active={isActive} target={metrics.washStationsBuilt} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#4E5D6C]">WASH stations built</p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-5 k-pop k-d4">
              <p className="font-serif-display text-4xl font-bold text-[#0F4477]">
                <AnimatedStatNumber active={isActive} target={metrics.localEmployees} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#4E5D6C]">Local Honiara staff</p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#FBF5E6] p-5 k-pop k-d5">
              <p className="font-serif-display text-4xl font-bold text-[#946208]">
                <AnimatedStatNumber active={isActive} target={metrics.widowsAndMothersFed} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#946208]">Widows &amp; mothers fed</p>
            </div>
          </div>
        </div>

        {/* Real SRCA Editorial Photo Mosaic */}
        <div className="grid grid-cols-12 grid-rows-6 gap-3.5 h-[430px] sm:h-[500px]">
          <div className="col-span-8 row-span-4 overflow-hidden rounded-3xl border border-[#E2E8EE] k-photo k-d1">
            <img
              src="/images/real-honiara-team.webp"
              alt="Solomon Rise and Care Honiara local staff team"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="col-span-4 row-span-3 overflow-hidden rounded-3xl border border-[#E2E8EE] k-photo k-d2">
            <img
              src="/images/team-corey-janis.webp"
              alt="SRCA founders Corey and Janis Lindley"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="col-span-4 row-span-3 overflow-hidden rounded-3xl border border-[#E2E8EE] k-photo k-d3">
            <img
              src="/images/team-honiara-officers.webp"
              alt="Local Honiara field officers in SRCA uniforms"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="col-span-8 row-span-2 overflow-hidden rounded-3xl border border-[#E2E8EE] k-photo k-d4">
            <img
              src="/images/real-construction-crew.webp"
              alt="Local construction team in front of completed rainwater tank and WASH station"
              className="h-full w-full object-cover object-[50%_30%]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 6 — Dignity You Can See (Clicker-Swept Before/After + 3 Pillars)
 * Step 0: Home (86% Before) -> Click 1: Smooth sweep to 12% After ->
 * Click 2: Education -> Click 3: Clean Water -> Click 4: Local Enterprise
 * ============================================================================ */
type PillarGalleryId = "home" | "education" | "water" | "enterprise";

const PILLAR_GALLERY: {
  id: PillarGalleryId;
  stepIdx: number;
  label: string;
  metric: string;
  caption: string;
  src?: string;
  alt?: string;
}[] = [
  {
    id: "home",
    stepIdx: 0,
    label: "Cyclone-Safe Shelter",
    metric: "Before & After",
    caption: "Honiara home rebuild"
  },
  {
    id: "education",
    stepIdx: 2,
    label: "Education",
    metric: "977 students",
    caption: "Church P-13 scholarships & uniforms",
    src: "/images/pillar-education.webp",
    alt: "Uniformed Solomon Islands students with local teachers and SRCA founders"
  },
  {
    id: "water",
    stepIdx: 3,
    label: "Clean Water",
    metric: "105 stations",
    caption: "450+ neighbors with home WASH access",
    src: "/images/real-wash-station.webp",
    alt: "Two Solomon Islands women beside a newly installed rainwater tank and wash sink"
  },
  {
    id: "enterprise",
    stepIdx: 4,
    label: "Local Enterprise",
    metric: "110 local jobs",
    caption: "Women-led Honiara café pilot team",
    src: "/images/real-womens-cafe-team.webp",
    alt: "SRCA women's enterprise team reviewing café plans"
  }
];

function SlideBeforeAfter({ isActive, step, onSetStep }: SlideProps) {
  const selected: PillarGalleryId =
    step <= 1 ? "home" : step === 2 ? "education" : step === 3 ? "water" : "enterprise";
  const activeItem = PILLAR_GALLERY.find((g) => g.id === selected) ?? PILLAR_GALLERY[0];
  const sliderTargetPct = isActive ? (step === 0 ? 86 : 12) : 86;

  return (
    <div className="flex h-full w-full items-center bg-[#FAFBFD] px-6 pt-16 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-[1.45fr_0.55fr] lg:gap-12">
        <div className="h-[420px] sm:h-[500px] lg:h-[540px] k-photo">
          {selected === "home" ? (
            <BeforeAfterSlider
              beforeSrc="/images/real-home-repair-before.webp"
              afterSrc="/images/real-home-repair-after.webp"
              beforeAlt="Damaged corrugated metal home before SRCA repair"
              afterAlt="Elevated cyclone-safe blue home with rainwater tank after SRCA rebuild"
              targetPct={sliderTargetPct}
            />
          ) : (
            <div
              key={activeItem.id}
              className="relative h-full w-full overflow-hidden rounded-3xl border border-[#E2E8EE] bg-[#0A2540] shadow-xl demo-scale-in"
            >
              <img
                src={activeItem.src}
                alt={activeItem.alt}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071C33]/90 via-[#071C33]/35 to-transparent px-7 pb-6 pt-20">
                <p className="font-serif-display text-3xl font-bold text-white">
                  {activeItem.metric}
                </p>
                <p className="mt-1 text-sm text-[#E2ECF5]">{activeItem.caption}</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl leading-[1.06] k-mask">
            <span className="k-mask-text k-d1">Dignity you can see.</span>
          </h2>

          <div className="mt-8 space-y-2.5 k-right k-d2">
            {PILLAR_GALLERY.map((item) => {
              const isActive = item.id === selected;
              const badgeText =
                item.id === "home"
                  ? step === 0
                    ? "Before"
                    : step === 1
                      ? "After"
                      : item.metric
                  : item.metric;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === "home") {
                      onSetStep(step === 0 ? 1 : 0);
                    } else {
                      onSetStep(item.stepIdx);
                    }
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left transition-all cursor-pointer ${
                    isActive
                      ? "border-[#0F4477] bg-[#0F4477] text-white shadow-sm"
                      : "border-[#E2E8EE] bg-white text-[#111820] hover:border-[#0F4477]/40 hover:bg-[#F7F9FB]"
                  }`}
                >
                  <span className="text-sm font-semibold">{item.label}</span>
                  <span
                    className={`text-xs font-medium tabular-nums ${
                      isActive ? "text-[#E2ECF5]" : "text-[#4E5D6C]"
                    }`}
                  >
                    {badgeText}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 7 — Jobs First, Then Business (Real SRCA Pivot & 3 Pilots)
 * Step 0: 600+ Microloans -> Click 1: 110 Local Jobs -> Click 2: 3 Active Pilots
 * ============================================================================ */
function SlideJobsFirst({ step, onSetStep }: SlideProps) {
  return (
    <div className="flex h-full w-full items-center bg-white px-6 pt-16 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.25rem] leading-[1.06] k-mask">
            <span className="k-mask-text">Jobs first, then business.</span>
          </h2>

          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold k-right k-d1">
            <button
              type="button"
              onClick={() => onSetStep(0)}
              className={`rounded-full border px-4 py-2 transition-all cursor-pointer ${
                step === 0
                  ? "border-[#946208] bg-[#FBF5E6] text-[#946208] shadow-xs"
                  : "border-[#E2E8EE] bg-[#F7F9FB] text-[#4E5D6C]"
              }`}
            >
              600+ Microloans
            </button>
            <ArrowRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onSetStep(1)}
              className={`rounded-full px-4 py-2 transition-all cursor-pointer ${
                step === 1
                  ? "bg-[#0F4477] text-white shadow-sm scale-[1.03]"
                  : step > 1
                    ? "bg-[#EBF2F9] text-[#0F4477]"
                    : "border border-[#E2E8EE] bg-white text-[#4E5D6C]"
              }`}
            >
              110 Local Jobs
            </button>
            <ArrowRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onSetStep(2)}
              className={`rounded-full px-4 py-2 transition-all cursor-pointer ${
                step >= 2
                  ? "bg-[#175C3E] text-white shadow-sm scale-[1.03]"
                  : "border border-[#E2E8EE] bg-white text-[#4E5D6C]"
              }`}
            >
              3 Active Pilots
            </button>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {SRCA_BUSINESSES.map((biz, idx) => (
            <div
              key={biz.id}
              className={`k-pop ${idx === 0 ? "k-d1" : idx === 1 ? "k-d2" : "k-d3"}`}
            >
              <div
                className={`group h-full overflow-hidden rounded-3xl border transition-all duration-500 ${
                  step >= 2
                    ? "border-[#175C3E]/45 bg-[#F7F9FB] shadow-md -translate-y-1 opacity-100"
                    : step === 1
                      ? "border-[#E2E8EE] bg-[#F7F9FB] shadow-xs opacity-90"
                      : "border-[#E2E8EE] bg-[#F7F9FB] opacity-60"
                }`}
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#0A2540]">
                  <img
                    src={biz.photoUrl}
                    alt={biz.photoAlt ?? biz.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 bg-white">
                  <p className="text-xs font-semibold text-[#175C3E]">{biz.province}</p>
                  <h3 className="mt-1 font-serif-display text-xl font-bold text-[#111820]">
                    {biz.name}
                  </h3>
                  <p className="mt-1.5 text-xs font-medium text-[#4E5D6C]">
                    {biz.pilotStage}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 9 — One Shared System (Clicker-Stepped 3-Surface Triptych)
 * Step 0: Field App -> Click 1: Staff Portal -> Click 2: Public Site
 * ============================================================================ */
type SurfaceId = "field" | "admin" | "public";

const SURFACES: {
  id: SurfaceId;
  name: string;
  audience: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  highlights: string[];
}[] = [
  {
    id: "field",
    name: "Field App",
    audience: "Solomon Islands crews",
    accentBg: "bg-[#E8F4EE]",
    accentText: "text-[#175C3E]",
    accentBorder: "border-[#175C3E]",
    highlights: ["Offline IndexedDB", "Under 1 MB first load", "English & Pijin voice", "Consent capture"]
  },
  {
    id: "admin",
    name: "Staff Portal",
    audience: "Honiara & US board",
    accentBg: "bg-[#EBF2F9]",
    accentText: "text-[#0F4477]",
    accentBorder: "border-[#0F4477]",
    highlights: ["MFA & 3-role RBAC", "Conflict resolution", "Consent registry", "Lite CRM & AI gate"]
  },
  {
    id: "public",
    name: "Public Site",
    audience: "Donors, funders & universities",
    accentBg: "bg-[#FBF5E6]",
    accentText: "text-[#946208]",
    accentBorder: "border-[#C88A19]",
    highlights: ["Live verified KPIs", "Interactive impact map", "990-PF transparency", "University board"]
  }
];

function SlideThreeSurfaces({ step, onSetStep }: SlideProps) {
  const focused = SURFACES[Math.max(0, Math.min(SURFACES.length - 1, step))].id;

  return (
    <div className="flex h-full w-full items-center bg-[#FAFBFD] px-6 pt-16 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <div className="max-w-2xl">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-6xl leading-[1.05] k-mask">
            <span className="k-mask-text">One shared system.</span>
          </h2>
          <p className="mt-3 text-base font-medium text-[#4E5D6C] sm:text-lg k-up k-d1">
            Field truth flows upward. Nothing publishes without consent.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {SURFACES.map((surface, idx) => {
            const isSelected = focused === surface.id;
            return (
              <div
                key={surface.id}
                className={`h-full k-pop ${idx === 0 ? "k-d1" : idx === 1 ? "k-d2" : "k-d3"}`}
              >
                <button
                  type="button"
                  onClick={() => onSetStep(idx)}
                  className={`h-full w-full rounded-3xl border-2 p-7 text-left transition-all duration-300 cursor-pointer ${
                    isSelected
                      ? `${surface.accentBorder} bg-white shadow-lg -translate-y-1`
                      : "border-[#E2E8EE] bg-white/75 opacity-80 hover:opacity-100 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex rounded-full px-3.5 py-1 text-xs font-semibold ${surface.accentBg} ${surface.accentText}`}
                    >
                      {surface.audience}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif-display text-3xl font-bold text-[#111820]">
                    {surface.name}
                  </h3>

                  <ul className="mt-6 space-y-2.5 border-t border-[#E2E8EE] pt-5">
                    {surface.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2.5 text-sm text-[#111820]">
                        <Check
                          className={`h-4 w-4 shrink-0 ${surface.accentText}`}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8EE] bg-white px-6 py-4 text-sm font-semibold text-[#111820] k-up k-d4">
          <span className={focused === "field" ? "text-[#175C3E]" : "text-[#4E5D6C]"}>
            Capture Offline
          </span>
          <ArrowRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
          <span className={focused === "admin" ? "text-[#0F4477]" : "text-[#4E5D6C]"}>
            Verify &amp; Consent
          </span>
          <ArrowRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
          <span className={focused === "public" ? "text-[#946208]" : "text-[#4E5D6C]"}>
            Publish Verified Results
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 10 — Built for the Islands (Clicker-Driven Live Android Phone Frame)
 * Step 0: /field Home (< 1 MB) -> Click 1: WASH wizard (150 KB photos) ->
 * Click 2: Voice dictation (Pijin & English) -> Click 3: Offline Queue (10 · 0)
 * ============================================================================ */
const FIELD_PHONE_ROUTES = [
  "/field",
  "/field/new?template=wash_build",
  "/field/new?voice=1"
] as const;

const FIELD_PHONE_STEPS = [
  { path: "/field", metric: "< 1 MB", label: "First load on slow 3G", accent: "ocean" },
  {
    path: "/field/new?template=wash_build",
    metric: "150 KB",
    label: "Auto-compressed WebP photos",
    accent: "gold"
  },
  {
    path: "/field/new?voice=1",
    metric: "Pijin & English",
    label: "Hands-free voice capture",
    accent: "voice"
  },
  {
    path: "/field",
    metric: "10 · 0",
    label: "Offline entries · zero duplicates",
    accent: "emerald"
  }
] as const;

function SlideFieldPwa({ isActive, step, onSetStep }: SlideProps) {
  const [reloadNonces, setReloadNonces] = useState<Record<string, number>>({});
  const activeStep = Math.max(0, Math.min(FIELD_PHONE_STEPS.length - 1, step));
  const activePhonePath = FIELD_PHONE_STEPS[activeStep].path;
  const activeRouteIdx = FIELD_PHONE_ROUTES.indexOf(activePhonePath);

  const handleResetActive = () => {
    setReloadNonces((prev) => ({
      ...prev,
      [activePhonePath]: (prev[activePhonePath] ?? 0) + 1
    }));
  };

  return (
    <div className="flex h-full w-full items-center bg-white px-6 pt-16 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        {/* Realistic Budget Android Phone Frame with all 3 live routes frontloaded */}
        <div className="flex flex-col items-center k-left k-d1">
          <div className="relative w-[300px] sm:w-[324px] rounded-[2.6rem] border-[10px] border-[#111820] bg-[#111820] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-center bg-[#111820] py-2">
              <span className="h-1.5 w-16 rounded-full bg-white/25" aria-hidden="true" />
            </div>
            <div className="relative h-[490px] sm:h-[520px] w-full bg-[#F7F9FB] overflow-hidden rounded-[1.8rem]">
              {FIELD_PHONE_ROUTES.map((routePath, rIdx) => {
                const isShown = routePath === activePhonePath;
                const offsetPct = (rIdx - activeRouteIdx) * 100;
                const nonce = reloadNonces[routePath] ?? 0;
                return (
                  <div
                    key={routePath}
                    aria-hidden={!isShown}
                    className={`absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isShown ? "z-10 opacity-100" : "z-0 opacity-0 pointer-events-none"
                    }`}
                    style={{
                      transform: `translateX(${offsetPct}%) scale(${isShown ? 1 : 0.96})`
                    }}
                  >
                    <iframe
                      key={`${routePath}-${nonce}`}
                      src={routePath}
                      title={`Live SRCA Offline Field App (${routePath})`}
                      tabIndex={isActive && isShown ? 0 : -1}
                      className="h-full w-full border-0"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={handleResetActive}
              className="inline-flex items-center gap-1.5 font-medium text-[#4E5D6C] hover:text-[#111820] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset phone view</span>
            </button>
            <a
              href={activePhonePath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#0F4477] hover:underline"
            >
              <span>Open full Field App</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Visual Engineering Proof Cards synced to clicker step */}
        <div>
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-6xl leading-[1.05] k-mask">
            <span className="k-mask-text">Built for the islands.</span>
          </h2>

          <div className="mt-9 grid grid-cols-2 gap-5">
            {FIELD_PHONE_STEPS.map((card, idx) => {
              const isSelected = activeStep === idx;
              const baseCard =
                card.accent === "emerald"
                  ? "bg-[#E8F4EE] text-[#175C3E]"
                  : card.accent === "gold"
                    ? "bg-[#FBF5E6] text-[#946208]"
                    : card.accent === "voice"
                      ? "bg-white text-[#111820]"
                      : "bg-[#F7F9FB] text-[#0F4477]";
              const delayClass = ["k-d1", "k-d2", "k-d3", "k-d4"][idx] ?? "k-d1";

              return (
                <div key={card.label} className={`h-full k-pop ${delayClass}`}>
                  <button
                    type="button"
                    onClick={() => onSetStep(idx)}
                    className={`h-full w-full rounded-3xl border-2 p-6 text-left transition-all duration-300 cursor-pointer ${baseCard} ${
                      isSelected
                        ? "border-[#0F4477] shadow-lg -translate-y-1"
                        : "border-[#E2E8EE] opacity-80 hover:opacity-100"
                    }`}
                  >
                    {card.accent === "voice" ? (
                      <div className="flex items-center gap-2 text-[#0F4477]">
                        <Mic className="h-6 w-6 shrink-0" aria-hidden="true" />
                        <span className="font-serif-display text-2xl font-bold text-[#111820]">
                          {card.metric}
                        </span>
                      </div>
                    ) : (
                      <p className="font-serif-display text-4xl font-bold tabular-nums">
                        {card.metric}
                      </p>
                    )}
                    <p className="mt-2 text-sm font-medium opacity-85">{card.label}</p>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 11 — Live Product Demo (Frontloaded 6-Route Deck + 3D Glide & Device Morph)
 * 0: Public Site -> 1: Accountability -> 2: University Board ->
 * 3: Field App (Phone!) -> 4: Field Review (Desktop!) -> 5: AI Mail & CRM
 * ============================================================================ */
const DEMO_DESTINATIONS = [
  {
    id: "home",
    label: "Public Site",
    path: "/",
    defaultMobile: false,
    surface: "public" as const,
    icon: Globe
  },
  {
    id: "accountability",
    label: "Accountability",
    path: "/accountability",
    defaultMobile: false,
    surface: "public" as const,
    icon: ShieldCheck
  },
  {
    id: "university",
    label: "University Board",
    path: "/university-board",
    defaultMobile: false,
    surface: "public" as const,
    icon: GraduationCap
  },
  {
    id: "field",
    label: "Field App",
    path: "/field",
    defaultMobile: true,
    surface: "field" as const,
    icon: Smartphone
  },
  {
    id: "review",
    label: "Field Review",
    path: "/admin/field-review",
    defaultMobile: false,
    surface: "admin" as const,
    icon: ClipboardCheck
  },
  {
    id: "mail",
    label: "AI Mail & CRM",
    path: "/admin/mail",
    defaultMobile: false,
    surface: "admin" as const,
    icon: Mail
  }
] as const;

function SlideLiveDemo({ isActive, step, onSetStep }: SlideProps) {
  const destIdx = Math.max(0, Math.min(DEMO_DESTINATIONS.length - 1, step));
  const activeDest = DEMO_DESTINATIONS[destIdx];
  const [viewportOverride, setViewportOverride] = useState<"desktop" | "phone" | null>(null);
  const [reloadNonces, setReloadNonces] = useState<Record<string, number>>({});
  const [leavingDestIdx, setLeavingDestIdx] = useState<number | null>(null);
  const [destDir, setDestDir] = useState<"forward" | "backward">("forward");
  const [bounceSeq, setBounceSeq] = useState<number>(0);
  const prevDestRef = useRef<number>(destIdx);
  const destTimerRef = useRef<number | null>(null);

  // Animate 3D Stage-Manager glide + spring chassis recoil whenever destination index changes
  useEffect(() => {
    setViewportOverride(null);
    if (destIdx === prevDestRef.current) return;

    const prev = prevDestRef.current;
    setDestDir(destIdx < prev ? "backward" : "forward");
    setLeavingDestIdx(prev);
    setBounceSeq((n) => n + 1);
    prevDestRef.current = destIdx;

    if (destTimerRef.current !== null) {
      window.clearTimeout(destTimerRef.current);
    }
    destTimerRef.current = window.setTimeout(() => {
      setLeavingDestIdx(null);
      destTimerRef.current = null;
    }, 560);
  }, [destIdx]);

  useEffect(() => {
    return () => {
      if (destTimerRef.current !== null) {
        window.clearTimeout(destTimerRef.current);
      }
    };
  }, []);

  const viewportMode = viewportOverride ?? (activeDest.defaultMobile ? "phone" : "desktop");
  const isPhone = viewportMode === "phone";
  const chassisBounceClass =
    bounceSeq === 0
      ? ""
      : bounceSeq % 2 === 1
        ? "demo-chassis-bounce-a"
        : "demo-chassis-bounce-b";

  const handleReloadActive = () => {
    setReloadNonces((prev) => ({
      ...prev,
      [activeDest.id]: (prev[activeDest.id] ?? 0) + 1
    }));
  };

  return (
    <div className="flex h-full w-full flex-col bg-[#FAFBFD] px-5 pt-18 pb-22 sm:px-10">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3 py-1 k-up">
          <div className="flex flex-wrap items-center gap-2.5">
            {DEMO_DESTINATIONS.map((dest, idx) => {
              const Icon = dest.icon;
              const isSelected = destIdx === idx;
              const activeColors =
                dest.surface === "field"
                  ? "bg-[#175C3E] ring-[#175C3E]/25"
                  : dest.surface === "admin"
                    ? "bg-[#0F4477] ring-[#0F4477]/25"
                    : "bg-[#0F4477] ring-[#0F4477]/25";
              const dotColor =
                dest.surface === "field"
                  ? "bg-[#86EFAC]"
                  : dest.surface === "admin"
                    ? "bg-[#E5B93C]"
                    : "bg-[#E5B93C]";

              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => onSetStep(idx)}
                  aria-current={isSelected ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-full transition-all duration-300 ease-[cubic-bezier(0.34,1.4,0.64,1)] cursor-pointer ${
                    isSelected
                      ? `${activeColors} px-6 py-3 text-base font-bold text-white shadow-lg ring-4 scale-[1.07] -translate-y-0.5`
                      : "border border-[#D2E0EE] bg-white px-4 py-2.5 text-sm font-semibold text-[#334155] hover:border-[#0F4477]/50 hover:text-[#0F4477] hover:-translate-y-0.5"
                  }`}
                >
                  {isSelected ? (
                    <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} aria-hidden="true" />
                  ) : (
                    <Icon className="h-4 w-4 opacity-70" aria-hidden="true" />
                  )}
                  <span>{dest.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-full border border-[#D2E0EE] bg-white p-1">
              <button
                type="button"
                onClick={() => setViewportOverride("desktop")}
                aria-label="Desktop preview"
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
                onClick={() => setViewportOverride("phone")}
                aria-label="Phone preview"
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
              onClick={handleReloadActive}
              aria-label="Reload preview"
              className="rounded-full border border-[#D2E0EE] bg-white p-2.5 text-[#4E5D6C] hover:text-[#111820] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href={activeDest.path}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#175C3E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#11462F] transition-colors shadow-xs"
            >
              <span>New Tab</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Morphing Device Stage hosting all 6 frontloaded live iframes */}
        <div className="flex flex-1 min-h-0 items-center justify-center rounded-3xl border border-[#E2E8EE] bg-gradient-to-br from-[#EAF1F8] via-[#EDF2F7] to-[#E5EFEA] p-2.5 sm:p-3.5 overflow-hidden k-pop k-d1">
          <div
            className={`flex h-full flex-col overflow-hidden bg-white transition-[width,border-radius,border-width,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.34,1.25,0.64,1)] ${chassisBounceClass} ${
              isPhone
                ? "w-[372px] max-w-full rounded-[2.5rem] border-[10px] border-[#111820] shadow-[0_30px_80px_rgba(23,92,62,0.38),0_0_0_4px_rgba(23,92,62,0.18)]"
                : "w-full rounded-2xl border border-[#CBD9E8] shadow-[0_18px_45px_rgba(7,28,51,0.14)]"
            }`}
          >
            {/* Dynamic Top Chrome: Android Speaker Pill <-> Sleek Browser URL Bar */}
            {isPhone ? (
              <div className="flex shrink-0 items-center justify-center bg-[#111820] py-2">
                <span className="h-1.5 w-16 rounded-full bg-white/30" aria-hidden="true" />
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
                    solomonriseandcare.com{activeDest.path === "/" ? "" : activeDest.path}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-[#0F4477]">
                  {activeDest.label}
                </span>
              </div>
            )}

            {/* Preloaded 6-Iframe Deck with 3D Perspective Card Glides */}
            <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-white">
              {DEMO_DESTINATIONS.map((dest, idx) => {
                const isShown = idx === destIdx;
                const isLeaving = idx === leavingDestIdx;
                const isVisible = isShown || isLeaving;
                const dirShort = destDir === "backward" ? "bwd" : "fwd";
                const nonce = reloadNonces[dest.id] ?? 0;

                let animClass = "";
                if (isShown && leavingDestIdx !== null) {
                  animClass = `demo-iframe-enter-${dirShort}`;
                } else if (isLeaving) {
                  animClass = `demo-iframe-exit-${dirShort}`;
                }

                return (
                  <div
                    key={dest.id}
                    aria-hidden={!isShown}
                    style={{ visibility: isVisible ? "visible" : "hidden" }}
                    className={`absolute inset-0 h-full w-full ${
                      isShown
                        ? "z-20"
                        : isLeaving
                          ? "z-10 pointer-events-none"
                          : "z-0 pointer-events-none"
                    } ${animClass}`}
                  >
                    <iframe
                      key={`${dest.path}-${nonce}`}
                      src={dest.path}
                      title={`Live SRCA ${dest.label}`}
                      tabIndex={isActive && isShown ? 0 : -1}
                      className="h-full w-full border-0"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 13 — Human Verification
 * Step 0: Active consent -> Click 1: Instant Consent Withdrawal! -> Click 2: Restored + 990-PF focus
 * ============================================================================ */
function SlideTrustAndAi({ step, onSetStep }: SlideProps) {
  const consentWithdrawn = step === 1;
  const highlightGrant = step >= 2;
  const directPct = ORCHARD_CHARITIES_990PF.threeYearSummary.directGrantPct;

  return (
    <div className="flex h-full w-full items-center bg-white px-6 pt-16 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-6xl leading-[1.05] k-mask">
            <span className="k-mask-text">Human verification</span>
          </h2>
          <div className="flex flex-wrap gap-2 text-xs font-semibold k-pop k-d1">
            <span className="rounded-full bg-[#EBF2F9] px-3.5 py-1.5 text-[#0F4477]">
              Zero PII to AI
            </span>
            <span className="rounded-full bg-[#E8F4EE] px-3.5 py-1.5 text-[#175C3E]">
              Human Approval Gate
            </span>
          </div>
        </div>

        {/* Clean 2-Lane Guardrail Visual */}
        <div className="grid items-center gap-4 rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <div className="space-y-3 k-left k-d1">
            <div className="rounded-2xl border border-[#E2E8EE] bg-white px-5 py-3.5">
              <p className="text-xs font-semibold text-[#0F4477]">DeepSeek Flash</p>
              <p className="mt-0.5 text-sm font-medium text-[#111820]">
                Inquiry triage &amp; cited donor drafts
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-white px-5 py-3.5">
              <p className="text-xs font-semibold text-[#175C3E]">Z.ai Speech ASR</p>
              <p className="mt-0.5 text-sm font-medium text-[#111820]">
                English &amp; Pijin voice to form
              </p>
            </div>
          </div>

          <ArrowRight className="hidden lg:block h-5 w-5 text-[#94A3B8] k-up k-d2" aria-hidden="true" />

          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#175C3E] px-6 py-7 text-center text-white shadow-md k-pop k-d2">
            <ShieldCheck className="h-8 w-8 text-[#E5B93C]" aria-hidden="true" />
            <p className="mt-2 font-serif-display text-2xl font-bold">Human Gate</p>
            <p className="mt-1 text-xs text-[#D6EEE2]">Every email, figure &amp; photo</p>
          </div>

          <ArrowRight className="hidden lg:block h-5 w-5 text-[#94A3B8] k-up k-d2" aria-hidden="true" />

          <div className="space-y-3 k-right k-d3">
            <div className="rounded-2xl border border-[#E2E8EE] bg-white px-5 py-3.5">
              <p className="text-xs font-semibold text-[#0F4477]">Amazon SES</p>
              <p className="mt-0.5 text-sm font-medium text-[#111820]">
                SPF · DKIM · DMARC verified
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-white px-5 py-3.5">
              <p className="text-xs font-semibold text-[#946208]">Audit Log</p>
              <p className="mt-0.5 text-sm font-medium text-[#111820]">
                Every edit &amp; override recorded
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Proof Row: Clicker-Triggered Consent Withdrawal + 990-PF Ring */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="k-up k-d3">
            <div
              className={`flex h-full items-center gap-5 rounded-3xl border-2 bg-white p-5 transition-all duration-300 ${
                consentWithdrawn ? "border-[#B42318] shadow-md" : "border-[#E2E8EE] shadow-2xs"
              }`}
            >
              <div className="relative h-28 w-36 shrink-0 overflow-hidden rounded-2xl border border-[#E2E8EE] bg-[#111820]">
                {consentWithdrawn ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#FEF3F2] px-2 text-center text-[#B42318] demo-scale-in">
                    <EyeOff className="h-5 w-5" aria-hidden="true" />
                    <span className="mt-1 text-[11px] font-semibold">Removed</span>
                  </div>
                ) : (
                  <img
                    src="/images/real-wash-station.webp"
                    alt="Consented SRCA field photo"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#175C3E]">Consent Registry</p>
                <h3 className="mt-0.5 font-serif-display text-2xl font-bold text-[#111820]">
                  {consentWithdrawn ? "Pulled from public site" : "Guardian & adult verified"}
                </h3>
                <button
                  type="button"
                  onClick={() => onSetStep(consentWithdrawn ? 2 : 1)}
                  className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    consentWithdrawn
                      ? "bg-[#175C3E] text-white hover:bg-[#11462F]"
                      : "border border-[#B42318]/35 bg-[#FEF3F2] text-[#B42318] hover:bg-[#FEE4E2]"
                  }`}
                >
                  {consentWithdrawn ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Restore consent</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Test instant withdrawal</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="k-up k-d4">
            <div
              className={`flex h-full items-center gap-6 rounded-3xl border-2 bg-[#F7F9FB] p-5 transition-all duration-300 ${
                highlightGrant ? "border-[#0F4477] shadow-md" : "border-[#E2E8EE]"
              }`}
            >
              <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0" role="img" aria-label="97.7 percent direct grants">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#DCE5EE" strokeWidth="10" />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#0F4477"
                  strokeWidth="10"
                  strokeDasharray={`${(directPct / 100) * 251.3} 251.3`}
                  strokeLinecap="round"
                  transform="rotate(-90 50 50)"
                />
                <text
                  x="50"
                  y="54"
                  textAnchor="middle"
                  fontSize="18"
                  fontWeight="700"
                  fill="#111820"
                  fontFamily="var(--font-serif)"
                >
                  {directPct}%
                </text>
              </svg>
              <div>
                <p className="text-xs font-semibold text-[#0F4477]">
                  Orchard Charities · IRS 990-PF
                </p>
                <h3 className="mt-0.5 font-serif-display text-2xl font-bold text-[#111820]">
                  $1.66M direct grants
                </h3>
                <p className="mt-1 text-xs font-medium text-[#4E5D6C] tabular-nums">
                  FY2022–2024 verified IRS 990-PF filings
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 13 — Handing the Product Over (Visual-First Switchover, Ops, Architecture, Launch)
 * 0: Drop & Switch -> 1: No-Code Ops -> 2: Architecture -> 3: Launch Ready
 * ============================================================================ */
const HANDOFF_TABS = [
  { id: "switch", label: "Drop & Switch" },
  { id: "ops", label: "No-Code Ops" },
  { id: "arch", label: "Architecture" },
  { id: "status", label: "Launch Ready" }
] as const;

const BEFORE_TOOLS = [
  { label: "WhatsApp Photos", icon: MessageCircle },
  { label: "Spreadsheets", icon: FileSpreadsheet },
  { label: "Shared Gmail", icon: Mail },
  { label: "No Website", icon: Globe }
] as const;

const DAY_ONE_TOOLS = [
  { label: "Live Domain", sub: "solomonriseandcare.com", icon: Globe, accent: "bg-[#EBF2F9] text-[#0F4477]" },
  { label: "4-Digit PIN PWA", sub: "Zero App Store", icon: Smartphone, accent: "bg-[#E8F4EE] text-[#175C3E]" },
  { label: "MFA Staff Portal", sub: "3-Role RBAC", icon: ShieldCheck, accent: "bg-[#EBF2F9] text-[#0F4477]" },
  { label: "Pre-Seeded Data", sub: "Nov 2026 Live", icon: Database, accent: "bg-[#FBF5E6] text-[#946208]" }
] as const;

const INFRA_ARCH_NODES: {
  id: string;
  label: string;
  chipA: string;
  chipB: string;
  icon: typeof Cloud;
  tone: string;
}[] = [
  {
    id: "edge",
    label: "Cloudflare Edge",
    chipA: "Strict TLS",
    chipB: "SPF · DKIM",
    icon: Cloud,
    tone: "bg-[#EBF2F9] text-[#0F4477]"
  },
  {
    id: "compute",
    label: "Multi-AZ Beanstalk",
    chipA: "us-east-2a & 2b",
    chipB: "VPC 10.42.0.0/16",
    icon: Server,
    tone: "bg-[#E8F4EE] text-[#175C3E]"
  },
  {
    id: "data",
    label: "Private RDS",
    chipA: "22 Tables · 3NF",
    chipB: "7-Day Backups",
    icon: Database,
    tone: "bg-[#FBF5E6] text-[#946208]"
  },
  {
    id: "repo",
    label: "Clean Repo",
    chipA: "React + Express",
    chipB: "Full Runbook",
    icon: Code2,
    tone: "bg-[#EBF2F9] text-[#0F4477]"
  }
];

function SlideHandingOver({ step, onSetStep }: SlideProps) {
  const tabIdx = Math.max(0, Math.min(HANDOFF_TABS.length - 1, step));

  return (
    <div className="flex h-full w-full items-center bg-[#FAFBFD] px-6 pt-16 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8EE] pb-5">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.25rem] leading-[1.05] k-mask">
            <span className="k-mask-text">Handing the product over</span>
          </h2>

          <div
            role="tablist"
            aria-label="Product handoff views"
            className="inline-flex flex-wrap rounded-full border border-[#E2E8EE] bg-white p-1 k-right k-d1"
          >
            {HANDOFF_TABS.map((tab, idx) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tabIdx === idx}
                onClick={() => onSetStep(idx)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300 cursor-pointer ${
                  tabIdx === idx
                    ? "bg-[#0F4477] text-white shadow-xs"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 0: Pure Visual Drop & Switch Transformation */}
        {tabIdx === 0 && (
          <div
            key="handoff-switch"
            className="grid items-center gap-6 lg:grid-cols-[0.95fr_auto_1.15fr]"
          >
            <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6 k-left k-d1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#946208]">Today</p>
              <div className="mt-4 grid grid-cols-2 gap-3.5">
                {BEFORE_TOOLS.map((tool, idx) => {
                  const Icon = tool.icon;
                  return (
                    <div
                      key={tool.label}
                      className={`relative flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F7F9FB] px-4 py-6 text-center opacity-80 demo-scale-in ${
                        idx === 1
                          ? "demo-stagger-1"
                          : idx === 2
                            ? "demo-stagger-2"
                            : idx === 3
                              ? "demo-stagger-3"
                              : ""
                      }`}
                    >
                      <span className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#FEF3F2] text-[#B42318]">
                        <X className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <Icon className="h-7 w-7 text-[#64748B]" aria-hidden="true" />
                      <p className="mt-3 text-sm font-semibold text-[#4E5D6C] line-through decoration-[#B42318]/60">
                        {tool.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-2 py-2 k-pop k-d2">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#0F4477] to-[#175C3E] text-white shadow-lg">
                <ArrowRight className="h-7 w-7" aria-hidden="true" />
              </div>
              <span className="rounded-full bg-[#E8F4EE] px-4 py-1.5 text-xs font-bold text-[#175C3E]">
                1-Day Switch
              </span>
              <span className="text-[11px] font-semibold text-[#4E5D6C]">0 Migrations</span>
            </div>

            <div className="rounded-3xl border-2 border-[#175C3E] bg-white p-6 shadow-md k-right k-d3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#175C3E]">
                  Day 1 with SRCA
                </p>
                <SrcaLogo variant="icon" tone="color" className="h-6 w-6" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3.5">
                {DAY_ONE_TOOLS.map((tool, idx) => {
                  const Icon = tool.icon;
                  return (
                    <div
                      key={tool.label}
                      className={`relative flex flex-col items-start rounded-2xl border border-[#E2E8EE] bg-[#FAFBFD] p-5 demo-scale-in ${
                        idx === 1
                          ? "demo-stagger-1"
                          : idx === 2
                            ? "demo-stagger-2"
                            : idx === 3
                              ? "demo-stagger-3"
                              : ""
                      }`}
                    >
                      <span className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-[#E8F4EE] text-[#175C3E]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${tool.accent}`}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="mt-3.5 font-serif-display text-lg font-bold text-[#111820]">
                        {tool.label}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#4E5D6C]">{tool.sub}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 1: 4 Visual Mini-UI Widget Cards (Zero Paragraphs!) */}
        {tabIdx === 1 && (
          <div key="handoff-ops" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 demo-fade-up">
            {/* Site CMS Mini Widget */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-xs demo-scale-in">
              <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#FBF5E6] px-2.5 py-0.5 text-[11px] font-bold text-[#946208]">
                    v4 Draft
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                  <span className="rounded-full bg-[#175C3E] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    v5 Live
                  </span>
                </div>
                <div className="h-2.5 w-3/4 rounded-full bg-[#CBD5E1]" />
                <div className="h-2 w-1/2 rounded-full bg-[#E2E8EE]" />
              </div>
              <div className="mt-5">
                <h3 className="font-serif-display text-2xl font-bold text-[#111820]">Site CMS</h3>
                <p className="mt-1 text-xs font-semibold text-[#0F4477]">1-Click Publish &amp; Rollback</p>
              </div>
            </div>

            {/* Field Review Mini Widget */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-xs demo-scale-in demo-stagger-1">
              <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="rounded-xl border border-[#D2E0EE] bg-white py-2 text-xs font-bold text-[#4E5D6C]">
                    Ver A
                  </div>
                  <div className="rounded-xl border-2 border-[#175C3E] bg-[#E8F4EE] py-2 text-xs font-bold text-[#175C3E]">
                    Ver B
                  </div>
                </div>
                <div className="flex items-center justify-center rounded-xl bg-[#175C3E] py-1.5 text-[11px] font-bold text-white">
                  Approve to Map
                </div>
              </div>
              <div className="mt-5">
                <h3 className="font-serif-display text-2xl font-bold text-[#111820]">Field Review</h3>
                <p className="mt-1 text-xs font-semibold text-[#175C3E]">Auto-Updates Public KPIs</p>
              </div>
            </div>

            {/* Consent Lock Mini Widget */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-xs demo-scale-in demo-stagger-2">
              <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 flex items-center justify-between gap-3">
                <div className="flex h-14 w-16 items-center justify-center rounded-xl bg-[#FEF3F2] text-[#B42318]">
                  <EyeOff className="h-6 w-6" aria-hidden="true" />
                </div>
                <div className="space-y-1.5 text-right">
                  <span className="inline-block rounded-full bg-[#B42318] px-3 py-1 text-[11px] font-bold text-white">
                    Withdraw
                  </span>
                  <p className="text-[11px] font-semibold text-[#4E5D6C]">Removed Live</p>
                </div>
              </div>
              <div className="mt-5">
                <h3 className="font-serif-display text-2xl font-bold text-[#111820]">Consent Lock</h3>
                <p className="mt-1 text-xs font-semibold text-[#B42318]">Instant Photo Takedown</p>
              </div>
            </div>

            {/* Lite CRM Mini Widget */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-xs demo-scale-in demo-stagger-3">
              <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#FBF5E6] px-2.5 py-0.5 text-[11px] font-bold text-[#946208]">
                    5-Day SLA
                  </span>
                  <Sparkles className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
                </div>
                <div className="flex items-center justify-center gap-1.5 rounded-xl bg-[#0F4477] py-1.5 text-[11px] font-bold text-white">
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export CSV</span>
                </div>
              </div>
              <div className="mt-5">
                <h3 className="font-serif-display text-2xl font-bold text-[#111820]">Lite CRM</h3>
                <p className="mt-1 text-xs font-semibold text-[#0F4477]">Zero Developer Needed</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Clean Visual Connected Architecture Flow */}
        {tabIdx === 2 && (
          <div key="handoff-arch" className="grid items-center gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] demo-fade-up">
            {INFRA_ARCH_NODES.map((node, idx) => {
              const Icon = node.icon;
              return (
                <div key={node.id} className="contents">
                  <div
                    className={`flex flex-col items-center rounded-3xl border border-[#E2E8EE] bg-white p-7 text-center shadow-xs demo-scale-in ${
                      idx === 1
                        ? "demo-stagger-1"
                        : idx === 2
                          ? "demo-stagger-2"
                          : idx === 3
                            ? "demo-stagger-3"
                            : ""
                    }`}
                  >
                    <span className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl ${node.tone}`}>
                      <Icon className="h-8 w-8" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-serif-display text-xl font-bold text-[#111820]">
                      {node.label}
                    </h3>
                    <div className="mt-4 flex flex-col gap-1.5 w-full">
                      <span className="rounded-xl bg-[#F7F9FB] px-3 py-1.5 text-xs font-semibold text-[#0F4477]">
                        {node.chipA}
                      </span>
                      <span className="rounded-xl bg-[#F7F9FB] px-3 py-1.5 text-xs font-semibold text-[#4E5D6C]">
                        {node.chipB}
                      </span>
                    </div>
                  </div>
                  {idx < INFRA_ARCH_NODES.length - 1 && (
                    <div className="hidden lg:flex items-center justify-center">
                      <ArrowRight className="h-6 w-6 text-[#94A3B8]" aria-hidden="true" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Step 3: Visual 90% Live Gauge + Final 3-Step Handoff Ladder */}
        {tabIdx === 3 && (
          <div key="handoff-status" className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr] demo-fade-up">
            <div className="flex flex-col items-center justify-between rounded-3xl border-2 border-[#175C3E] bg-white p-8 shadow-md sm:flex-row gap-6">
              <svg viewBox="0 0 120 120" className="h-44 w-44 shrink-0" role="img" aria-label="90 percent live in production">
                <circle cx="60" cy="60" r="48" fill="none" stroke="#E2E8EE" strokeWidth="12" />
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="#175C3E"
                  strokeWidth="12"
                  strokeDasharray={`${0.9 * 301.6} 301.6`}
                  strokeLinecap="round"
                  transform="rotate(-90 60 60)"
                />
                <text
                  x="60"
                  y="58"
                  textAnchor="middle"
                  fontSize="26"
                  fontWeight="700"
                  fill="#111820"
                  fontFamily="var(--font-serif)"
                >
                  Live
                </text>
                <text
                  x="60"
                  y="76"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#175C3E"
                >
                  us-east-2
                </text>
              </svg>

              <div className="grid grid-cols-2 gap-3 w-full">
                {["Custom VPC", "Private RDS", "Live HTTPS", "PWA & Admin"].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 rounded-2xl bg-[#E8F4EE] px-4 py-3.5 text-sm font-bold text-[#175C3E]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#D2E0EE] bg-white p-7 demo-scale-in demo-stagger-1">
              <div className="flex items-center justify-between">
                <p className="font-serif-display text-2xl font-bold text-[#111820]">
                  Final Handoff
                </p>
                <span className="rounded-full bg-[#FBF5E6] px-3.5 py-1 text-xs font-bold text-[#946208]">
                  ~2–3 hrs
                </span>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  { label: "SES Production Exit", icon: Mail, tone: "bg-[#EBF2F9] text-[#0F4477]" },
                  { label: "AWS & Domain Billing", icon: KeyRound, tone: "bg-[#FBF5E6] text-[#946208]" },
                  { label: "1-Hr Honiara Training", icon: Users, tone: "bg-[#E8F4EE] text-[#175C3E]" }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-4 rounded-2xl border border-[#E2E8EE] bg-[#FAFBFD] px-5 py-3.5"
                    >
                      <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${item.tone}`}>
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-serif-display text-lg font-bold text-[#111820]">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 14 — What It Costs to Run (Visual-First Billboard, Donut & Savings Chart)
 * 0: Monthly Cost -> 1: Build vs. Buy -> 2: 100% Owned
 * ============================================================================ */
const COST_TABS = [
  { id: "breakdown", label: "Monthly Cost" },
  { id: "build-buy", label: "Build vs. Buy" },
  { id: "ownership", label: "100% Owned" }
] as const;

const COST_LINE_ITEMS = [
  {
    service: "Elastic Beanstalk",
    costLabel: "$25–$40",
    pct: 58,
    hex: "#0F4477",
    barColor: "bg-[#0F4477]",
    icon: Server
  },
  {
    service: "RDS PostgreSQL",
    costLabel: "$14–$18",
    pct: 28,
    hex: "#175C3E",
    barColor: "bg-[#175C3E]",
    icon: Database
  },
  {
    service: "DeepSeek + Z.ai AI",
    costLabel: "$2–$6",
    pct: 12,
    hex: "#D49A22",
    barColor: "bg-[#D49A22]",
    icon: Sparkles
  },
  {
    service: "S3 · Secrets · SES",
    costLabel: "$1–$3",
    pct: 7,
    hex: "#4E84BA",
    barColor: "bg-[#4E84BA]",
    icon: ShieldCheck
  },
  {
    service: "Cloudflare Domain",
    costLabel: "~$1",
    pct: 4,
    hex: "#5F8A76",
    barColor: "bg-[#5F8A76]",
    icon: Globe
  }
] as const;

function SlideRunningCosts({ step, onSetStep }: SlideProps) {
  const tabIdx = Math.max(0, Math.min(COST_TABS.length - 1, step));

  // Precomputed SVG donut segments for the 5 monthly cost shares (circumference = 251.3)
  const donutSegments = [
    { share: 0.56, offset: 0, color: "#0F4477" },
    { share: 0.28, offset: 0.56, color: "#175C3E" },
    { share: 0.08, offset: 0.84, color: "#D49A22" },
    { share: 0.05, offset: 0.92, color: "#4E84BA" },
    { share: 0.03, offset: 0.97, color: "#5F8A76" }
  ];

  return (
    <div className="flex h-full w-full items-center bg-white px-6 pt-16 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8EE] pb-5">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.25rem] leading-[1.05] k-mask">
            <span className="k-mask-text">What it costs to run</span>
          </h2>

          <div
            role="tablist"
            aria-label="Running cost views"
            className="inline-flex flex-wrap rounded-full border border-[#E2E8EE] bg-[#F7F9FB] p-1 k-right k-d1"
          >
            {COST_TABS.map((tab, idx) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={tabIdx === idx}
                onClick={() => onSetStep(idx)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300 cursor-pointer ${
                  tabIdx === idx
                    ? "bg-[#0F4477] text-white shadow-xs"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 0: Giant Cost Billboard + SVG Donut + 5 Visual Bar Rows */}
        {tabIdx === 0 && (
          <div key="cost-breakdown" className="grid items-stretch gap-7 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="flex flex-col justify-between rounded-3xl bg-[#0F4477] p-8 text-white shadow-lg k-pop k-d1">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#E5B93C]">
                    Monthly Total
                  </p>
                  <p className="mt-3 font-serif-display text-6xl font-bold tracking-tight sm:text-7xl tabular-nums">
                    $43–$68
                  </p>
                  <p className="mt-1 text-base font-medium text-[#DCE8F5]">per month</p>
                </div>

                <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0" role="img" aria-label="Monthly AWS and AI cost shares">
                  {donutSegments.map((seg, idx) => (
                    <circle
                      key={idx}
                      cx="50"
                      cy="50"
                      r="38"
                      fill="none"
                      stroke={seg.color === "#0F4477" ? "#93C5FD" : seg.color}
                      strokeWidth="14"
                      strokeDasharray={`${seg.share * 238.8} 238.8`}
                      strokeDashoffset={-seg.offset * 238.8}
                      transform="rotate(-90 50 50)"
                    />
                  ))}
                </svg>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-3 border-t border-white/20 pt-5">
                <div className="rounded-2xl bg-white/10 px-4 py-3">
                  <p className="font-serif-display text-2xl font-bold text-[#E5B93C] tabular-nums">$0</p>
                  <p className="text-xs text-[#DCE8F5]">Per-Seat Fees</p>
                </div>
                <div className="rounded-2xl bg-white/10 px-4 py-3">
                  <p className="font-serif-display text-2xl font-bold text-white tabular-nums">~$650</p>
                  <p className="text-xs text-[#DCE8F5]">Per Year Est.</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 space-y-3 k-right k-d2">
              {COST_LINE_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                const barDelay = ["k-d2", "k-d3", "k-d4", "k-d5", "k-d6"][idx] ?? "k-d2";
                return (
                  <div
                    key={item.service}
                    className="flex items-center gap-4 rounded-2xl border border-[#E2E8EE] bg-white px-5 py-3.5"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: item.hex }}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-bold text-[#111820]">{item.service}</span>
                        <span className="font-serif-display text-xl font-bold text-[#0F4477] tabular-nums">
                          {item.costLabel}
                        </span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF2F7]">
                        <div
                          className={`h-full rounded-full k-bar-x ${barDelay} ${item.barColor}`}
                          style={{
                            width: `${item.pct}%`
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 1: Dramatic Build vs. Buy Visual Bar Chart Comparison */}
        {tabIdx === 1 && (
          <div key="cost-build-buy" className="grid items-stretch gap-7 lg:grid-cols-[1.15fr_0.85fr] demo-fade-up">
            <div className="rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-7">
              <div className="grid grid-cols-2 items-end gap-8 h-64 pt-4 px-4 sm:px-10">
                {/* SaaS Stack Tall Stacked Bar */}
                <div className="flex flex-col items-center justify-end h-full">
                  <span className="mb-2 font-serif-display text-2xl font-bold text-[#64748B] tabular-nums">
                    $250–$600+
                  </span>
                  <div className="flex w-full max-w-[150px] flex-col gap-1 h-[82%] demo-bar-rise">
                    <div className="flex-[1.5] flex items-center justify-center rounded-t-2xl bg-[#CBD5E1] text-xs font-bold text-[#334155]">
                      CRM Seats
                    </div>
                    <div className="flex-1 flex items-center justify-center bg-[#D6DEE6] text-xs font-bold text-[#334155]">
                      Field Forms
                    </div>
                    <div className="flex-1 flex items-center justify-center bg-[#E2E8EE] text-xs font-bold text-[#334155]">
                      Site CMS
                    </div>
                    <div className="flex-[0.7] flex items-center justify-center rounded-b-lg bg-[#EDF2F7] text-[11px] font-bold text-[#4E5D6C]">
                      Email SaaS
                    </div>
                  </div>
                  <span className="mt-3 text-sm font-bold text-[#4E5D6C]">Typical SaaS</span>
                </div>

                {/* SRCA Unified Stack Compact Emerald Bar */}
                <div className="flex flex-col items-center justify-end h-full">
                  <span className="mb-2 rounded-full bg-[#FBF5E6] px-3 py-1 text-xs font-bold text-[#946208]">
                    ~85% Less
                  </span>
                  <span className="mb-2 font-serif-display text-3xl font-bold text-[#175C3E] tabular-nums">
                    $43–$68
                  </span>
                  <div
                    className="flex w-full max-w-[150px] items-center justify-center rounded-2xl bg-gradient-to-t from-[#0F4477] to-[#175C3E] text-xs font-bold text-white shadow-lg demo-bar-rise demo-stagger-1"
                    style={{ height: "22%" }}
                  >
                    All-in-One
                  </div>
                  <span className="mt-3 text-sm font-bold text-[#175C3E]">SRCA Platform</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4">
              {[
                { name: "Lite CRM", choice: "Custom Build", tone: "bg-[#EBF2F9] text-[#0F4477]" },
                { name: "Site CMS", choice: "Custom Build", tone: "bg-[#EBF2F9] text-[#0F4477]" },
                { name: "Email Delivery", choice: "Amazon SES", tone: "bg-[#E8F4EE] text-[#175C3E]" }
              ].map((row, idx) => (
                <div
                  key={row.name}
                  className={`flex flex-1 items-center justify-between rounded-3xl border border-[#E2E8EE] bg-white px-7 py-5 shadow-2xs demo-scale-in ${
                    idx === 1 ? "demo-stagger-1" : idx === 2 ? "demo-stagger-2" : ""
                  }`}
                >
                  <span className="font-serif-display text-2xl font-bold text-[#111820]">
                    {row.name}
                  </span>
                  <span className={`rounded-full px-4 py-1.5 text-xs font-bold ${row.tone}`}>
                    {row.choice}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: 2x2 Oversized Visual Ownership Tiles (Zero Sentences!) */}
        {tabIdx === 2 && (
          <div key="cost-ownership" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 demo-fade-up">
            {[
              { title: "AWS Project", sub: "us-east-2 · Spend Cap", icon: KeyRound, tone: "bg-[#EBF2F9] text-[#0F4477]" },
              { title: "Cloudflare DNS", sub: "solomonriseandcare.com", icon: Globe, tone: "bg-[#E8F4EE] text-[#175C3E]" },
              { title: "AI API Keys", sub: "Pay-As-You-Go · Pausable", icon: Sparkles, tone: "bg-[#FBF5E6] text-[#946208]" },
              { title: "Brand & Code", sub: "GitHub · SVG · PNG · PDF", icon: Lock, tone: "bg-[#EBF2F9] text-[#0F4477]" }
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className={`flex flex-col items-center rounded-3xl border border-[#E2E8EE] bg-[#FAFBFD] px-6 py-9 text-center shadow-xs demo-scale-in ${
                    idx === 1
                      ? "demo-stagger-1"
                      : idx === 2
                        ? "demo-stagger-2"
                        : idx === 3
                          ? "demo-stagger-3"
                          : ""
                  }`}
                >
                  <span className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl ${card.tone}`}>
                    <Icon className="h-8 w-8" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-serif-display text-2xl font-bold text-[#111820]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs font-semibold text-[#4E5D6C]">{card.sub}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 15 — Closing Finale: "Wantok" + Scannable QR Code
 * ============================================================================ */
function SlideWantokFinale() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#071C33]">
      <img
        src="/images/demo/sunrise-finale.webp"
        alt="Calm golden sunrise across layered Solomon Islands ridges and deep blue sea"
        className="absolute inset-0 h-full w-full object-cover object-center demo-ken-burns"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#06182C]/92 via-[#071C33]/52 to-[#071C33]/25"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-8 pb-28 pt-24 sm:px-12 lg:px-16">
        <div className="grid items-end gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <div className="k-up">
              <SrcaLogo variant="full" tone="white" className="h-11 w-auto" />
            </div>
            <h2 className="mt-7 font-serif-display text-6xl font-bold tracking-tight text-white sm:text-8xl leading-[0.95] k-mask">
              <span className="k-mask-text k-d1">Wantok</span>
            </h2>
            <p className="mt-4 text-xl font-normal text-[#E2ECF5] sm:text-2xl k-up k-d2">
              Rising Together, Caring Forever.
            </p>
            <p className="mt-6 text-xs font-medium tracking-wide text-[#D6E2EE] k-up k-d3">
              Section 1 · Team 8 · Tanner Abbott · Austin Pence · Jarin Canar
            </p>
          </div>

          <div className="flex lg:justify-end k-pop k-d3">
            <div className="flex flex-col items-center rounded-3xl bg-white p-6 shadow-2xl border border-white/50">
              <img
                src="/images/demo/qr-srca.svg"
                alt="QR code linking to https://solomonriseandcare.com"
                className="h-44 w-44 sm:h-48 sm:w-48"
              />
              <a
                href="https://solomonriseandcare.com"
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0F4477] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B335A] transition-colors"
              >
                <span>solomonriseandcare.com</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders the active slide by index (0..14) with clicker-driven sub-step state.
 */
export function ActiveDemoSlide({
  index,
  ...props
}: SlideProps & { index: number }) {
  switch (index) {
    case 0:
      return <SlideWantokCover {...props} />;
    case 1:
      return <SlideSharedBreath {...props} />;
    case 2:
      return <SlideBarriers {...props} />;
    case 3:
      return <SlideDistance {...props} />;
    case 4:
      return <SlideMeetSrca isActive={props.isActive} />;
    case 5:
      return <SlideBeforeAfter {...props} />;
    case 6:
      return <SlideJobsFirst {...props} />;
    case 7:
      return <SlideLogoCraft step={props.step} onSelectStep={props.onSetStep} />;
    case 8:
      return <SlideThreeSurfaces {...props} />;
    case 9:
      return <SlideFieldPwa {...props} />;
    case 10:
      return <SlideLiveDemo {...props} />;
    case 11:
      return <SlideTrustAndAi {...props} />;
    case 12:
      return <SlideHandingOver {...props} />;
    case 13:
      return <SlideRunningCosts {...props} />;
    case 14:
    default:
      return <SlideWantokFinale />;
  }
}
