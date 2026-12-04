import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  Code2,
  Compass,
  Database,
  ExternalLink,
  EyeOff,
  FileSpreadsheet,
  Gauge,
  Globe,
  KeyRound,
  Lock,
  Mail,
  MessageCircle,
  Mic,
  Quote,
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
import { SlideLiveDemo } from "./DemoLiveWalkthrough";
import { SlideLogoCraft } from "./DemoLogoShowcase";
import {
  AnimatedStatNumber,
  ArchipelagoStageMap,
  BambooBreathVisual,
  BeforeAfterSlider
} from "./DemoVisuals";
import { type DemoAudioCue, type DemoAudioMood, type PipeNoteEvent } from "./solomonAudio";

export type DemoTransitionEffect =
  | "ripples"
  | "louvers"
  | "waves"
  | "sunrise"
  | "split-wipe"
  | "handover-bridge"
  | "portal-unfold"
  | "dawn-curtain";

export const DEMO_ALL_IMAGE_URLS: string[] = [
  "/images/demo/team-tanner.webp",
  "/images/demo/team-austin.webp",
  "/images/demo/team-jarin.webp",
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
  audioCue: DemoAudioCue;
  transition: DemoTransitionEffect;
  maxStep: number;
  thumbnail: string;
}

export const DEMO_SLIDES: DemoSlideMeta[] = [
  {
    id: "about-us",
    chapter: "Presenters",
    title: "Team 1-08",
    darkSurface: false,
    mood: "hook",
    audioCue: "silent",
    transition: "ripples",
    maxStep: 0,
    thumbnail: "/images/demo/team-tanner.webp"
  },
  {
    id: "wantok",
    chapter: "Wantok",
    title: "Wantok",
    darkSurface: true,
    mood: "hook",
    audioCue: "full",
    transition: "sunrise",
    maxStep: 1,
    thumbnail: "/images/demo/wantok-cover.webp"
  },
  {
    id: "shared-breath",
    chapter: "Wantok",
    title: "One community",
    darkSurface: false,
    mood: "hook",
    audioCue: "full",
    transition: "ripples",
    maxStep: 0,
    thumbnail: "/images/demo/bamboo-panpipes.webp"
  },
  {
    id: "the-barriers",
    chapter: "The Challenge",
    title: "The challenges of Wantok",
    darkSurface: false,
    mood: "hook",
    audioCue: "fade-out",
    transition: "louvers",
    maxStep: 1,
    thumbnail: "/images/hero-solomon-community.webp"
  },
  {
    id: "the-distance",
    chapter: "The Challenge",
    title: "900 islands with almost no web presence",
    darkSurface: true,
    mood: "tension",
    audioCue: "silent",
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
    audioCue: "silent",
    transition: "sunrise",
    maxStep: 0,
    thumbnail: "/images/real-honiara-team.webp"
  },
  {
    id: "before-after",
    chapter: "Rising Together",
    title: "Dignity you can see",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "split-wipe",
    maxStep: 4,
    thumbnail: "/images/real-home-repair-after.webp"
  },
  {
    id: "jobs-first",
    chapter: "Rising Together",
    title: "Jobs first, then business",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "handover-bridge",
    maxStep: 2,
    thumbnail: "/images/real-womens-cafe-team.webp"
  },
  {
    id: "three-surfaces",
    chapter: "The Platform",
    title: "One shared system",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "split-wipe",
    maxStep: 2,
    thumbnail: "/images/real-construction-crew.webp"
  },
  {
    id: "brand-logo",
    chapter: "Identity",
    title: "A mark built to belong",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "portal-unfold",
    maxStep: 3,
    thumbnail: "/images/team-honiara-officers.webp"
  },
  {
    id: "field-pwa",
    chapter: "The Platform",
    title: "Built for the islands",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "louvers",
    maxStep: 3,
    thumbnail: "/images/real-small-business-classes.webp"
  },
  {
    id: "public-site",
    chapter: "The Platform",
    title: "Public website",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "split-wipe",
    maxStep: 3,
    thumbnail: "/images/hero-solomon-community.webp"
  },
  {
    id: "admin-portal",
    chapter: "The Platform",
    title: "Staff admin & CRM",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "portal-unfold",
    maxStep: 3,
    thumbnail: "/images/real-honiara-team.webp"
  },
  {
    id: "live-demo",
    chapter: "Live Demo",
    title: "Live in production",
    darkSurface: false,
    mood: "demo",
    audioCue: "silent",
    transition: "waves",
    maxStep: 3,
    thumbnail: "/images/pillar-education.webp"
  },
  {
    id: "trust-and-ai",
    chapter: "Handoff",
    title: "Human verification",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "sunrise",
    maxStep: 2,
    thumbnail: "/images/real-construction-crew.webp"
  },
  {
    id: "running-costs",
    chapter: "Handoff",
    title: "What it costs to run",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "split-wipe",
    maxStep: 2,
    thumbnail: "/images/hero-solomon-community.webp"
  },
  {
    id: "handing-over",
    chapter: "Handoff",
    title: "Handing the product over",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "handover-bridge",
    maxStep: 2,
    thumbnail: "/images/real-honiara-team.webp"
  },
  {
    id: "justification",
    chapter: "Proof",
    title: "Why these choices work",
    darkSurface: false,
    mood: "rising",
    audioCue: "silent",
    transition: "portal-unfold",
    maxStep: 2,
    thumbnail: "/images/team-honiara-officers.webp"
  },
  {
    id: "wantok-finale",
    chapter: "Wantok",
    title: "Wantok · Rising Together",
    darkSurface: true,
    mood: "hook",
    audioCue: "full",
    transition: "dawn-curtain",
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
 * ============================================================================ */
function SlideSharedBreath({ lastNote, isAudioPlaying }: SlideProps) {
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
            <span className="k-mask-text k-d1">One community</span>
          </h2>

          <div className="mt-8 rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-xs k-pop k-d2">
            <BambooBreathVisual lastNote={lastNote} isPlaying={isAudioPlaying} />
          </div>

          <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[#E2E8EE] pt-6 k-up k-d3">
            <div>
              <p className="font-serif-display text-xl font-bold text-[#0F4477]">Kinship</p>
            </div>
            <div>
              <p className="font-serif-display text-xl font-bold text-[#175C3E]">Reciprocity</p>
            </div>
            <div>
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
    <div className="flex h-full w-full flex-col bg-white px-6 pt-20 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col">
        <div className="shrink-0 flex flex-wrap items-end justify-between gap-5 pb-6 border-b border-[#E2E8EE]">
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

        <div className="flex flex-1 items-center min-h-0">
        {view === "livelihoods" ? (
          <div key="livelihoods" className="w-full grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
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
          <div key="digital" className="w-full grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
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
              with almost no web presence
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
            <div className="rounded-2xl border border-[#D2E0EE] bg-[#EBF2F9] p-5 k-pop k-d2">
              <p className="font-serif-display text-4xl font-bold text-[#0F4477]">
                <AnimatedStatNumber active={isActive} target={metrics.peopleServed} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#0F4477]">Total people helped</p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-5 k-pop k-d3">
              <p className="font-serif-display text-4xl font-bold text-[#111820]">
                <AnimatedStatNumber active={isActive} target={metrics.childrenInSchool} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#4E5D6C]">Students in school</p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#E8F4EE] p-5 k-pop k-d4">
              <p className="font-serif-display text-4xl font-bold text-[#175C3E]">
                <AnimatedStatNumber active={isActive} target={metrics.washPeopleServed} suffix="+" />
              </p>
              <p className="mt-1 text-xs font-medium text-[#175C3E]">People with clean water</p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#FBF5E6] p-5 k-pop k-d5">
              <p className="font-serif-display text-4xl font-bold text-[#946208]">
                <AnimatedStatNumber active={isActive} target={metrics.localEmployees} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#946208]">Local Honiara staff</p>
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
              className={`k-tilt ${idx === 0 ? "k-d1" : idx === 1 ? "k-d2" : "k-d3"}`}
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
 * Step 0: Field App -> Click 1: Public Site -> Click 2: Staff Portal
 * ============================================================================ */
type SurfaceId = "field" | "public" | "admin";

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
    id: "public",
    name: "Public Site",
    audience: "Donors, funders & universities",
    accentBg: "bg-[#FBF5E6]",
    accentText: "text-[#946208]",
    accentBorder: "border-[#C88A19]",
    highlights: ["Live verified KPIs", "Interactive impact map", "990-PF transparency", "University board"]
  },
  {
    id: "admin",
    name: "Staff Portal",
    audience: "Honiara & US board",
    accentBg: "bg-[#EBF2F9]",
    accentText: "text-[#0F4477]",
    accentBorder: "border-[#0F4477]",
    highlights: ["MFA & 3-role RBAC", "Conflict resolution", "Consent registry", "Lite CRM & AI gate"]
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
                className={`h-full k-tilt ${idx === 0 ? "k-d1" : idx === 1 ? "k-d2" : "k-d3"}`}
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
          <span className="h-1.5 w-1.5 rounded-full bg-[#CBD5E1]" aria-hidden="true" />
          <span className={focused === "public" ? "text-[#946208]" : "text-[#4E5D6C]"}>
            Publish Verified Results
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#CBD5E1]" aria-hidden="true" />
          <span className={focused === "admin" ? "text-[#0F4477]" : "text-[#4E5D6C]"}>
            Verify, Consent &amp; Manage
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 11 — Built for the Islands (Clicker-Driven Live Android Phone Frame)
 * Each step in the vertical rail opens and showcases that exact live Field PWA screen:
 * 0: Tap-to-Report Home (/field) -> 1: Guided Visit & Photo Form (/field/new?template=wash_build) ->
 * 2: Pijin & English Voice (/field/new?voice=1&demoVoiceSample=1) ->
 * 3: Offline & Pijin Controls (/field/account?demoFocus=controls)
 * ============================================================================ */
const FIELD_PHONE_STEPS = [
  {
    path: "/field?demoPreview=1",
    cleanPath: "/field",
    screenTag: "Field Home",
    title: "Tap-to-Report Home",
    summary: "Picture-first work cards built for bright sun, with the offline queue right underneath.",
    chips: ["260 KB first load", "Large touch targets", "No App Store install"],
    accent: "ocean" as const,
    icon: Smartphone
  },
  {
    path: "/field/new?template=wash_build&demoPreview=1",
    cleanPath: "/field/new?template=wash_build",
    screenTag: "3-Step Form",
    title: "Guided Visit & Photo Form",
    summary: "Pick the island, count people helped, auto-pin GPS, shrink photos under 150 KB in WebP, and capture guardian consent.",
    chips: ["Auto GPS pin", "WebP under 150 KB", "Guardian consent"],
    accent: "gold" as const,
    icon: ClipboardCheck
  },
  {
    path: "/field/new?voice=1&demoVoiceSample=1&demoPreview=1",
    cleanPath: "/field/new?voice=1",
    screenTag: "Voice Capture",
    title: "Pijin & English Voice",
    summary: "Speak naturally in Solomon Pijin or English — even offline — and Z.ai turns voice notes into structured fields.",
    chips: ["Solomon Pijin & EN", "Offline audio queue", "One-tap auto-fill"],
    accent: "voice" as const,
    icon: Mic
  },
  {
    path: "/field/account?demoFocus=controls&demoPreview=1",
    cleanPath: "/field/account",
    screenTag: "Offline Controls",
    title: "Offline & Pijin Controls",
    summary: "Switch languages in one tap, hold photos for Wi-Fi credit savings, and sync 10+ offline reports with zero duplicates.",
    chips: ["1-tap Pijin mode", "Wi-Fi photo hold", "Zero-duplicate UUID"],
    accent: "emerald" as const,
    icon: WifiOff
  }
] as const;

function SlideFieldPwa({ isActive, step, onSetStep }: SlideProps) {
  const [reloadNonces, setReloadNonces] = useState<Record<string, number>>({});
  const screenSlotRef = useRef<HTMLDivElement>(null);
  const [slotSize, setSlotSize] = useState<{ width: number; height: number }>({
    width: 296,
    height: 530
  });

  const activeStep = Math.max(0, Math.min(FIELD_PHONE_STEPS.length - 1, step));
  const activeCard = FIELD_PHONE_STEPS[activeStep];

  useEffect(() => {
    const el = screenSlotRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 80 && rect.height > 120) {
        setSlotSize((prev) =>
          Math.abs(prev.width - rect.width) < 0.5 && Math.abs(prev.height - rect.height) < 0.5
            ? prev
            : { width: rect.width, height: rect.height }
        );
      }
    };

    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const logicalPhoneWidth = 390;
  const iframeScale = slotSize.width / logicalPhoneWidth;
  const logicalPhoneHeight = Math.ceil(slotSize.height / iframeScale);

  const handleResetActive = () => {
    setReloadNonces((prev) => ({
      ...prev,
      [activeCard.path]: (prev[activeCard.path] ?? 0) + 1
    }));
  };

  return (
    <div className="flex h-full w-full items-center bg-white px-6 pt-[68px] pb-[88px] sm:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-[0.76fr_1.24fr] lg:gap-12">
        {/* Precision Android Hardware Mockup — concentric 40px/32px radii, viewport-height responsive, zero corner clipping */}
        <div className="flex flex-col items-center justify-center k-left k-d1">
          <div
            className="relative shrink-0 rounded-[40px] bg-gradient-to-b from-[#253242] via-[#121923] to-[#0B111A] p-[8px] shadow-[0_28px_68px_-14px_rgba(7,28,51,0.34),0_8px_22px_-6px_rgba(7,28,51,0.2),inset_0_1px_0_rgba(255,255,255,0.22)] ring-1 ring-[#0B111A]/85"
            style={{
              height: "clamp(476px, calc(100vh - 210px), 664px)",
              aspectRatio: "312 / 590"
            }}
          >
            {/* Subtle Android side hardware keys */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-[3px] top-[20%] h-11 w-[3px] rounded-r-sm bg-[#273444]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-[3px] top-[34%] h-7 w-[3px] rounded-r-sm bg-[#273444]"
            />

            {/* Concentric Inner Screen Mask (40px outer - 8px bezel = exact 32px inner radius) */}
            <div
              className="relative flex h-full w-full flex-col overflow-hidden rounded-[32px] bg-[#F2F5F8] isolate"
              style={{ clipPath: "inset(0 round 32px)" }}
            >
              {/* Seamless Android Status Bar matched to FieldLayout's #0E2A47 header */}
              <div className="relative z-20 flex h-[26px] shrink-0 items-center justify-between bg-[#0E2A47] px-5 pt-0.5 text-[10px] font-semibold tracking-tight text-white/90">
                <span className="tabular-nums">9:41</span>
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full bg-[#060B12] ring-1 ring-white/15 shadow-inner"
                />
                <span className="inline-flex items-center gap-1.5 text-[9.5px] font-semibold text-[#86EFAC]">
                  <span>{activeCard.screenTag}</span>
                  <span className="inline-flex items-center" aria-hidden="true">
                    <span className="flex h-[9px] w-[15px] items-center rounded-[2.5px] border border-white/65 p-[1px]">
                      <span className="h-full w-[82%] rounded-[1px] bg-white/90" />
                    </span>
                    <span className="ml-[1px] h-[4px] w-[1.5px] rounded-r-[1px] bg-white/65" />
                  </span>
                </span>
              </div>

              {/* Scaled Live Field PWA Viewport */}
              <div
                ref={screenSlotRef}
                className="relative flex-1 min-h-0 w-full overflow-hidden bg-[#F2F5F8]"
              >
                {FIELD_PHONE_STEPS.map((card, rIdx) => {
                  const isShown = rIdx === activeStep;
                  const nonce = reloadNonces[card.path] ?? 0;
                  return (
                    <div
                      key={card.path}
                      aria-hidden={!isShown}
                      style={{ visibility: isShown ? "visible" : "hidden" }}
                      className={`absolute inset-0 overflow-hidden transition-opacity duration-300 ${
                        isShown ? "z-10 opacity-100" : "z-0 opacity-0 pointer-events-none"
                      }`}
                    >
                      <iframe
                        key={`${card.path}-${nonce}`}
                        src={card.path}
                        title={`Live SRCA Field App — ${card.title}`}
                        tabIndex={isActive && isShown ? 0 : -1}
                        style={{
                          width: `${logicalPhoneWidth}px`,
                          height: `${logicalPhoneHeight}px`,
                          transform: `scale(${iframeScale})`,
                          transformOrigin: "top left"
                        }}
                        className="border-0 block"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Seamless Android Gesture Navigation Chin — keeps bottom tab buttons cleanly above the 32px bottom curve */}
              <div
                aria-hidden="true"
                className="relative z-20 flex h-[18px] shrink-0 items-center justify-center bg-white"
              >
                <span className="h-[4px] w-24 rounded-full bg-[#111820]/20" />
              </div>

              {/* Crisp inner bezel ring overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 rounded-[32px] ring-1 ring-inset ring-black/15"
              />
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                handleResetActive();
              }}
              className="inline-flex items-center gap-1.5 font-medium text-[#4E5D6C] hover:text-[#111820] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset phone view</span>
            </button>
            <a
              href={activeCard.cleanPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#0F4477] hover:underline"
            >
              <span>Open full Field App</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Intuitive 4-Step Vertical Flow Rail synced 1-to-1 with the live Android screen */}
        <div className="flex flex-col justify-center">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.5rem] leading-[1.04] k-mask">
            <span className="k-mask-text">Built for the islands.</span>
          </h2>
          <p className="mt-2.5 text-sm font-semibold text-[#4E5D6C] sm:text-base k-up k-d1">
            Under 1 MB on slow 3G · Offline-first web app · Built for budget Android
          </p>

          <div className="mt-7 space-y-3" role="tablist" aria-label="Field app walkthrough screens">
            {FIELD_PHONE_STEPS.map((card, idx) => {
              const Icon = card.icon;
              const isSelected = activeStep === idx;
              const isPassed = idx < activeStep;

              const activeSurface =
                card.accent === "emerald"
                  ? "border-[#175C3E] bg-[#ECF6F1] shadow-md ring-4 ring-[#175C3E]/10"
                  : card.accent === "gold"
                    ? "border-[#C88A19] bg-[#FDF7EA] shadow-md ring-4 ring-[#C88A19]/12"
                    : "border-[#0F4477] bg-[#EDF4FA] shadow-md ring-4 ring-[#0F4477]/10";

              const iconBg =
                card.accent === "emerald"
                  ? isSelected
                    ? "bg-[#175C3E] text-white"
                    : "bg-[#E8F4EE] text-[#175C3E]"
                  : card.accent === "gold"
                    ? isSelected
                      ? "bg-[#C88A19] text-white"
                      : "bg-[#FBF5E6] text-[#946208]"
                    : isSelected
                      ? "bg-[#0F4477] text-white"
                      : "bg-[#EBF2F9] text-[#0F4477]";

              const chipTone =
                card.accent === "emerald"
                  ? "bg-white text-[#175C3E] border-[#B5DEC8]"
                  : card.accent === "gold"
                    ? "bg-white text-[#8A5A06] border-[#E7CE99]"
                    : "bg-white text-[#0F4477] border-[#C5D9EC]";

              const delayClass = ["k-d1", "k-d2", "k-d3", "k-d4"][idx] ?? "k-d1";

              return (
                <div key={card.title} className={`k-cascade ${delayClass}`}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSetStep(idx);
                    }}
                    className={`w-full rounded-2xl border-2 text-left transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? `${activeSurface} px-5 py-4`
                        : "border-[#E2E8EE] bg-white px-5 py-3.5 hover:border-[#CBD9E8] hover:bg-[#FAFBFD]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${iconBg}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3
                            className={`font-serif-display font-bold text-[#111820] transition-all ${
                              isSelected ? "text-2xl" : "text-xl text-[#334155]"
                            }`}
                          >
                            {card.title}
                          </h3>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                          isSelected
                            ? "bg-[#111820] text-white"
                            : isPassed
                              ? "bg-[#E8F4EE] text-[#175C3E]"
                              : "bg-[#F1F5F9] text-[#4E5D6C]"
                        }`}
                      >
                        {isPassed && <Check className="h-3 w-3" aria-hidden="true" />}
                        <span>{card.screenTag}</span>
                      </span>
                    </div>

                    {isSelected && (
                      <div className="mt-3 pl-[54px] demo-fade-up">
                        <p className="text-sm font-medium leading-relaxed text-[#243442]">
                          {card.summary}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {card.chips.map((chip) => (
                            <span
                              key={chip}
                              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${chipTone}`}
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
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
 * Slides 12 & 13 — Public Website + Staff Admin & CRM (Live Desktop Showcases)
 * Shared 4-step interactive desktop browser frame matching Slide 11's layout.
 * ============================================================================ */
interface DesktopShowcaseStep {
  path: string;
  cleanPath: string;
  screenTag: string;
  title: string;
  summary: string;
  chips: readonly string[];
  accent: "ocean" | "emerald" | "gold";
  icon: typeof Globe;
}

const PUBLIC_SITE_STEPS: readonly DesktopShowcaseStep[] = [
  {
    path: "/?demoPreview=1",
    cleanPath: "/",
    screenTag: "Home",
    title: "Mission & Live Metrics",
    summary: "Real Solomon Islands storytelling backed by live PostgreSQL totals — every headline figure updates automatically after staff approval.",
    chips: ["Live approved KPIs", "WCAG 2.2 AA", "3 pillar pages"],
    accent: "ocean",
    icon: Globe
  },
  {
    path: "/impact-map?demoPreview=1",
    cleanPath: "/impact-map",
    screenTag: "Impact Map",
    title: "Interactive Impact Map",
    summary: "Explore verified field visits and SRCA businesses across Guadalcanal, Malaita, and Makira with consented photos and dates.",
    chips: ["Province filter map", "Consented photos", "Field timestamps"],
    accent: "emerald",
    icon: Compass
  },
  {
    path: "/accountability?demoPreview=1",
    cleanPath: "/accountability",
    screenTag: "Governance",
    title: "990-PF Accountability",
    summary: "Show funders exactly where money goes with Orchard Charities 990-PF filings, governance records, and published privacy policies.",
    chips: ["96.2% direct grants", "Public 990-PF PDFs", "Privacy & ADA"],
    accent: "gold",
    icon: ShieldCheck
  },
  {
    path: "/university-board?demoPreview=1",
    cleanPath: "/university-board",
    screenTag: "Partners",
    title: "University Project Board",
    summary: "Invite university student teams to apply for scoped Solomon Islands engineering and business challenges with milestone funding.",
    chips: ["Scoped challenges", "Student team apply", "Milestone funding"],
    accent: "ocean",
    icon: BookOpen
  }
];

const ADMIN_PORTAL_STEPS: readonly DesktopShowcaseStep[] = [
  {
    path: "/admin/crm?demoPreview=1",
    cleanPath: "/admin/crm",
    screenTag: "Lite CRM",
    title: "Lite CRM & Inquiry Pipeline",
    summary: "Track donor, university, and business inquiries from New to Partner with owner assignment, 5-day SLA alerts, AI draft replies, and CSV export.",
    chips: ["5-day SLA alerts", "Repeat-contact match", "Admin CSV export"],
    accent: "gold",
    icon: Users
  },
  {
    path: "/admin/field-review?demoPreview=1",
    cleanPath: "/admin/field-review",
    screenTag: "Field Review",
    title: "Field Review & Conflicts",
    summary: "Approve or reject incoming island reports before public metrics update, and resolve offline edit conflicts side by side with zero silent overwrites.",
    chips: ["Approve to publish", "Side-by-side conflicts", "Worker hours log"],
    accent: "emerald",
    icon: ClipboardCheck
  },
  {
    path: "/admin?demoPreview=1",
    cleanPath: "/admin",
    screenTag: "Operations",
    title: "Operations & Business KPIs",
    summary: "Monitor active business revenue, staff hours, expenses, and people helped across all SRCA pilots from one real-time dashboard.",
    chips: ["Live ledger rollup", "Pilot revenue & hours", "Role-gated views"],
    accent: "ocean",
    icon: Gauge
  },
  {
    path: "/admin/cms?demoPreview=1",
    cleanPath: "/admin/cms",
    screenTag: "Site & Consent",
    title: "Site CMS & Photo Consent",
    summary: "Publish public website updates with version history, revoke photo permissions in one click, and inspect the complete staff audit trail.",
    chips: ["Draft & publish CMS", "Instant consent revoke", "Full audit log"],
    accent: "ocean",
    icon: Lock
  }
];

function DesktopShowcaseSlide({
  isActive,
  step,
  onSetStep,
  heading,
  subtitle,
  tablistLabel,
  iframePrefix,
  backgroundClass,
  steps
}: SlideProps & {
  heading: string;
  subtitle: string;
  tablistLabel: string;
  iframePrefix: string;
  backgroundClass: string;
  steps: readonly DesktopShowcaseStep[];
}) {
  const [reloadNonces, setReloadNonces] = useState<Record<string, number>>({});
  const screenSlotRef = useRef<HTMLDivElement>(null);
  const [slotSize, setSlotSize] = useState<{ width: number; height: number }>({
    width: 620,
    height: 410
  });

  const activeStep = Math.max(0, Math.min(steps.length - 1, step));
  const activeCard = steps[activeStep];

  useEffect(() => {
    const el = screenSlotRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 120 && rect.height > 120) {
        setSlotSize((prev) =>
          Math.abs(prev.width - rect.width) < 0.5 && Math.abs(prev.height - rect.height) < 0.5
            ? prev
            : { width: rect.width, height: rect.height }
        );
      }
    };

    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const logicalDesktopWidth = 1280;
  const iframeScale = slotSize.width / logicalDesktopWidth;
  const logicalDesktopHeight = Math.ceil(slotSize.height / iframeScale);

  const handleResetActive = () => {
    setReloadNonces((prev) => ({
      ...prev,
      [activeCard.path]: (prev[activeCard.path] ?? 0) + 1
    }));
  };

  return (
    <div className={`flex h-full w-full items-center ${backgroundClass} px-6 pt-[68px] pb-[88px] sm:px-12 lg:px-16`}>
      <div className="mx-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-11">
        {/* Live Desktop Browser Frame — scaled 1280px live view synced 1-to-1 with the 4-step rail */}
        <div className="flex flex-col items-center justify-center k-left k-d1">
          <div
            className="relative w-full rounded-[26px] bg-gradient-to-b from-[#253242] via-[#121923] to-[#0B111A] p-[8px] shadow-[0_28px_68px_-14px_rgba(7,28,51,0.32),0_8px_22px_-6px_rgba(7,28,51,0.18),inset_0_1px_0_rgba(255,255,255,0.2)] ring-1 ring-[#0B111A]/85"
            style={{
              height: "clamp(380px, calc(100vh - 235px), 560px)"
            }}
          >
            {/* Concentric Inner Screen Mask (26px outer - 8px bezel = 18px inner radius) */}
            <div
              className="relative flex h-full w-full flex-col overflow-hidden rounded-[18px] bg-white isolate"
              style={{ clipPath: "inset(0 round 18px)" }}
            >
              {/* Clean Desktop Browser Chrome */}
              <div className="relative z-20 flex h-[34px] shrink-0 items-center justify-between gap-3 border-b border-[#E2E8EE] bg-[#F4F7FA] px-3.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CBD5E1]" />
                </div>
                <div className="flex min-w-0 items-center gap-2 rounded-full border border-[#DCE5EE] bg-white px-3.5 py-0.5 text-[11px] font-medium text-[#334155]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#175C3E]" aria-hidden="true" />
                  <span className="truncate">
                    solomonriseandcare.com{activeCard.cleanPath === "/" ? "" : activeCard.cleanPath}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-[#EBF2F9] px-2.5 py-0.5 text-[10px] font-bold text-[#0F4477]">
                  {activeCard.screenTag}
                </span>
              </div>

              {/* Scaled Live Desktop Viewport */}
              <div
                ref={screenSlotRef}
                className="relative flex-1 min-h-0 w-full overflow-hidden bg-white"
              >
                {steps.map((card, rIdx) => {
                  const isShown = rIdx === activeStep;
                  const nonce = reloadNonces[card.path] ?? 0;
                  return (
                    <div
                      key={card.path}
                      aria-hidden={!isShown}
                      style={{ visibility: isShown ? "visible" : "hidden" }}
                      className={`absolute inset-0 overflow-hidden transition-opacity duration-300 ${
                        isShown ? "z-10 opacity-100" : "z-0 opacity-0 pointer-events-none"
                      }`}
                    >
                      <iframe
                        key={`${card.path}-${nonce}`}
                        src={card.path}
                        title={`${iframePrefix} — ${card.title}`}
                        tabIndex={isActive && isShown ? 0 : -1}
                        style={{
                          width: `${logicalDesktopWidth}px`,
                          height: `${logicalDesktopHeight}px`,
                          transform: `scale(${iframeScale})`,
                          transformOrigin: "top left"
                        }}
                        className="border-0 block"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Crisp inner bezel ring overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 rounded-[18px] ring-1 ring-inset ring-black/10"
              />
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                handleResetActive();
              }}
              className="inline-flex items-center gap-1.5 font-medium text-[#4E5D6C] hover:text-[#111820] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset preview</span>
            </button>
            <a
              href={activeCard.cleanPath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#0F4477] hover:underline"
            >
              <span>Open full page</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 4-Step Vertical Flow Rail synced 1-to-1 with the live Desktop Preview */}
        <div className="flex flex-col justify-center">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.35rem] leading-[1.04] k-mask">
            <span className="k-mask-text">{heading}</span>
          </h2>
          <p className="mt-2.5 text-sm font-semibold text-[#4E5D6C] sm:text-base k-up k-d1">
            {subtitle}
          </p>

          <div className="mt-6 space-y-3" role="tablist" aria-label={tablistLabel}>
            {steps.map((card, idx) => {
              const Icon = card.icon;
              const isSelected = activeStep === idx;
              const isPassed = idx < activeStep;

              const activeSurface =
                card.accent === "emerald"
                  ? "border-[#175C3E] bg-[#ECF6F1] shadow-md ring-4 ring-[#175C3E]/10"
                  : card.accent === "gold"
                    ? "border-[#C88A19] bg-[#FDF7EA] shadow-md ring-4 ring-[#C88A19]/12"
                    : "border-[#0F4477] bg-[#EDF4FA] shadow-md ring-4 ring-[#0F4477]/10";

              const iconBg =
                card.accent === "emerald"
                  ? isSelected
                    ? "bg-[#175C3E] text-white"
                    : "bg-[#E8F4EE] text-[#175C3E]"
                  : card.accent === "gold"
                    ? isSelected
                      ? "bg-[#C88A19] text-white"
                      : "bg-[#FBF5E6] text-[#946208]"
                    : isSelected
                      ? "bg-[#0F4477] text-white"
                      : "bg-[#EBF2F9] text-[#0F4477]";

              const chipTone =
                card.accent === "emerald"
                  ? "bg-white text-[#175C3E] border-[#B5DEC8]"
                  : card.accent === "gold"
                    ? "bg-white text-[#8A5A06] border-[#E7CE99]"
                    : "bg-white text-[#0F4477] border-[#C5D9EC]";

              const delayClass = ["k-d1", "k-d2", "k-d3", "k-d4"][idx] ?? "k-d1";

              return (
                <div key={card.title} className={`k-cascade ${delayClass}`}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onSetStep(idx);
                    }}
                    className={`w-full rounded-2xl border-2 text-left transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? `${activeSurface} px-5 py-4`
                        : "border-[#E2E8EE] bg-white px-5 py-3.5 hover:border-[#CBD9E8] hover:bg-[#FAFBFD]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${iconBg}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h3
                            className={`font-serif-display font-bold text-[#111820] transition-all ${
                              isSelected ? "text-2xl" : "text-xl text-[#334155]"
                            }`}
                          >
                            {card.title}
                          </h3>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                          isSelected
                            ? "bg-[#111820] text-white"
                            : isPassed
                              ? "bg-[#E8F4EE] text-[#175C3E]"
                              : "bg-[#F1F5F9] text-[#4E5D6C]"
                        }`}
                      >
                        {isPassed && <Check className="h-3 w-3" aria-hidden="true" />}
                        <span>{card.screenTag}</span>
                      </span>
                    </div>

                    {isSelected && (
                      <div className="mt-3 pl-[54px] demo-fade-up">
                        <p className="text-sm font-medium leading-relaxed text-[#243442]">
                          {card.summary}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {card.chips.map((chip) => (
                            <span
                              key={chip}
                              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${chipTone}`}
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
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

function SlidePublicWebsite(props: SlideProps) {
  return (
    <DesktopShowcaseSlide
      {...props}
      heading="Public website."
      subtitle="Donor storytelling, verified impact & transparent governance · Live database totals · WCAG 2.2 AA"
      tablistLabel="Public website walkthrough screens"
      iframePrefix="Live SRCA Public Website"
      backgroundClass="bg-[#FAFBFD]"
      steps={PUBLIC_SITE_STEPS}
    />
  );
}

function SlideAdminPortal(props: SlideProps) {
  return (
    <DesktopShowcaseSlide
      {...props}
      heading="Staff admin & CRM."
      subtitle="MFA & 3-role RBAC · Under 1 MB first load · Built for Honiara & US board operations"
      tablistLabel="Staff admin and CRM walkthrough screens"
      iframePrefix="Live SRCA Staff Admin"
      backgroundClass="bg-white"
      steps={ADMIN_PORTAL_STEPS}
    />
  );
}

/* ============================================================================
 * Slide 14 — Human Verification (Non-Overlapping Privacy, Consent & 990-PF Proof)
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
              Manual Offline Fallback
            </span>
          </div>
        </div>

        {/* Focused Privacy & Delivery Guardrail Strip (Zero Repeat of Slide 11 Demo) */}
        <div className="grid items-center gap-4 rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <div className="space-y-3 k-hinge-l k-d1">
            <div className="rounded-2xl border border-[#E2E8EE] bg-white px-5 py-3.5">
              <p className="text-xs font-semibold text-[#0F4477]">Data Boundary</p>
              <p className="mt-0.5 text-sm font-medium text-[#111820]">
                No beneficiary PII or unconsented photos sent to AI
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-white px-5 py-3.5">
              <p className="text-xs font-semibold text-[#175C3E]">Graceful Degradation</p>
              <p className="mt-0.5 text-sm font-medium text-[#111820]">
                Works manually whenever APIs or signal drop
              </p>
            </div>
          </div>

          <ArrowRight className="hidden lg:block h-5 w-5 text-[#94A3B8] k-up k-d2" aria-hidden="true" />

          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#175C3E] px-6 py-7 text-center text-white shadow-md k-spin-pop k-d2">
            <ShieldCheck className="h-8 w-8 text-[#E5B93C]" aria-hidden="true" />
            <p className="mt-2 font-serif-display text-2xl font-bold">Human Gate</p>
            <p className="mt-1 text-xs text-[#D6EEE2]">Every email, figure &amp; photo</p>
          </div>

          <ArrowRight className="hidden lg:block h-5 w-5 text-[#94A3B8] k-up k-d2" aria-hidden="true" />

          <div className="space-y-3 k-hinge-r k-d3">
            <div className="rounded-2xl border border-[#E2E8EE] bg-white px-5 py-3.5">
              <p className="text-xs font-semibold text-[#0F4477]">Amazon SES</p>
              <p className="mt-0.5 text-sm font-medium text-[#111820]">
                SPF · DKIM · DMARC verified
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-white px-5 py-3.5">
              <p className="text-xs font-semibold text-[#946208]">Audit Log</p>
              <p className="mt-0.5 text-sm font-medium text-[#111820]">
                Every edit, export &amp; override logged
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
                  className="k-ring"
                  style={{ ["--ring-circ" as string]: "251.3" }}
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
 * Slide 13 — Handing the Product Over (Visual-First Switchover, Architecture, Launch)
 * 0: Drop & Switch -> 1: Architecture -> 2: Launch Ready (No-Code Ops removed to avoid repeating Slide 11/12)
 * ============================================================================ */
const HANDOFF_TABS = [
  { id: "switch", label: "Drop & Switch" },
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
  { label: "Site CMS", sub: "1-Click Publish & Rollback", icon: Code2, accent: "bg-[#E8F4EE] text-[#175C3E]" },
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
    <div className="flex h-full w-full flex-col bg-[#FAFBFD] px-6 pt-20 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col">
        <div className="shrink-0 flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8EE] pb-5">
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

        <div className="flex flex-1 items-center min-h-0">
        {/* Step 0: Pure Visual Drop & Switch Transformation */}
        {tabIdx === 0 && (
          <div
            key="handoff-switch"
            className="w-full grid items-center gap-6 lg:grid-cols-[0.95fr_auto_1.15fr]"
          >
            <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6 k-hinge-l k-d1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#946208]">Today</p>
              <div className="mt-4 grid grid-cols-2 gap-3.5">
                {BEFORE_TOOLS.map((tool, idx) => {
                  const Icon = tool.icon;
                  return (
                    <div
                      key={tool.label}
                      className={`relative flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F7F9FB] px-4 py-6 text-center opacity-80 demo-pop-in ${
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

            <div className="flex flex-col items-center justify-center gap-2 py-2 k-spin-pop k-d2">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#0F4477] to-[#175C3E] text-white shadow-lg">
                <ArrowRight className="h-7 w-7" aria-hidden="true" />
              </div>
              <span className="rounded-full bg-[#E8F4EE] px-4 py-1.5 text-xs font-bold text-[#175C3E]">
                1-Day Switch
              </span>
              <span className="text-[11px] font-semibold text-[#4E5D6C]">0 Migrations</span>
            </div>

            <div className="rounded-3xl border-2 border-[#175C3E] bg-white p-6 shadow-md k-hinge-r k-d3">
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

        {/* Step 1: Clean Visual Connected Architecture Flow */}
        {tabIdx === 1 && (
          <div key="handoff-arch" className="w-full grid items-center gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]">
            {INFRA_ARCH_NODES.map((node, idx) => {
              const Icon = node.icon;
              return (
                <div key={node.id} className="contents">
                  <div
                    className={`flex flex-col items-center rounded-3xl border border-[#E2E8EE] bg-white p-7 text-center shadow-xs demo-pop-in ${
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

        {/* Step 2: Visual 90% Live Gauge + Final 3-Step Handoff Ladder */}
        {tabIdx === 2 && (
          <div key="handoff-status" className="w-full grid items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="flex flex-col items-center justify-between rounded-3xl border-2 border-[#175C3E] bg-white p-8 shadow-md sm:flex-row gap-6 demo-tilt-in">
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
                  className="demo-ring-draw"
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
    <div className="flex h-full w-full flex-col bg-white px-6 pt-20 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col">
        <div className="shrink-0 flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8EE] pb-5">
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

        <div className="flex flex-1 items-center min-h-0">
        {/* Step 0: Giant Cost Billboard + SVG Donut + 5 Visual Bar Rows */}
        {tabIdx === 0 && (
          <div key="cost-breakdown" className="w-full grid items-stretch gap-7 lg:grid-cols-[0.82fr_1.18fr]">
            <div className="flex flex-col justify-between rounded-3xl bg-[#0F4477] p-8 text-white shadow-lg k-tilt k-d1">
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

                <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0 k-spin-pop k-d2" role="img" aria-label="Monthly AWS and AI cost shares">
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

            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 space-y-3">
              {COST_LINE_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                const rowDelay = ["k-d1", "k-d2", "k-d3", "k-d4", "k-d5"][idx] ?? "k-d1";
                const barDelay = ["k-d2", "k-d3", "k-d4", "k-d5", "k-d6"][idx] ?? "k-d2";
                return (
                  <div
                    key={item.service}
                    className={`flex items-center gap-4 rounded-2xl border border-[#E2E8EE] bg-white px-5 py-3.5 k-cascade ${rowDelay}`}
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
          <div key="cost-build-buy" className="w-full grid items-stretch gap-7 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-7 demo-tilt-in">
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
                  <span className="mb-2 rounded-full bg-[#FBF5E6] px-3 py-1 text-xs font-bold text-[#946208] demo-pop-in demo-stagger-2">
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
                  className={`flex flex-1 items-center justify-between rounded-3xl border border-[#E2E8EE] bg-white px-7 py-5 shadow-2xs demo-tilt-in ${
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
          <div key="cost-ownership" className="w-full grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                  className={`flex flex-col items-center rounded-3xl border border-[#E2E8EE] bg-[#FAFBFD] px-6 py-9 text-center shadow-xs demo-tilt-in ${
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
    </div>
  );
}

/* ============================================================================
 * Slide 1 — About the Presenters: Team 1-08 (Minimal Portrait Showcase)
 * ============================================================================ */
const TEAM_MEMBERS = [
  {
    name: "Tanner Abbott",
    role: "Product Owner",
    initials: "TA",
    photo: "/images/demo/team-tanner.webp",
    accentBg: "bg-[#EBF2F9]",
    accentText: "text-[#0F4477]"
  },
  {
    name: "Austin Pence",
    role: "Scrum Master",
    initials: "AP",
    photo: "/images/demo/team-austin.webp",
    accentBg: "bg-[#E8F4EE]",
    accentText: "text-[#175C3E]"
  },
  {
    name: "Jarin Canar",
    role: "Developer",
    initials: "JC",
    photo: "/images/demo/team-jarin.webp",
    accentBg: "bg-[#FBF5E6]",
    accentText: "text-[#946208]"
  }
] as const;

function SlideAboutTeam() {
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});

  return (
    <div className="flex h-full w-full flex-col bg-[#FAFBFD] px-6 pt-20 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto flex h-full w-full max-w-6xl flex-col">
        <div className="shrink-0 flex flex-wrap items-baseline justify-between gap-4 border-b border-[#E2E8EE] pb-4">
          <h1 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.25rem] leading-[1.05] k-mask">
            <span className="k-mask-text">Team 1-08</span>
          </h1>
          <span className="text-sm font-medium text-[#4E5D6C] k-up k-d1">
            BYU Information Systems
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center min-h-0">
          <div className="w-full max-w-5xl grid gap-7 sm:grid-cols-3">
            {TEAM_MEMBERS.map((member, idx) => {
              const showFallback = Boolean(failedPhotos[member.name]);
              const delayClass = idx === 0 ? "k-d1" : idx === 1 ? "k-d2" : "k-d3";
              return (
                <article
                  key={member.name}
                  className={`flex flex-col overflow-hidden rounded-3xl border border-[#E2E8EE] bg-white shadow-sm k-tilt ${delayClass}`}
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-[#EBF2F9]">
                    {!showFallback ? (
                      <img
                        src={member.photo}
                        alt={member.name}
                        onError={() =>
                          setFailedPhotos((prev) => ({ ...prev, [member.name]: true }))
                        }
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F4477] to-[#175C3E] text-white">
                        <span className="font-serif-display text-5xl font-bold tracking-tight">
                          {member.initials}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-center px-5 py-5 text-center">
                    <h2 className="font-serif-display text-2xl font-bold text-[#111820]">
                      {member.name}
                    </h2>
                    <span
                      className={`mt-2 inline-flex rounded-full px-3.5 py-1 text-xs font-semibold ${member.accentBg} ${member.accentText}`}
                    >
                      {member.role}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 16 — Why These Choices Work (Local Insight, Empirical UX & Measured Proof)
 * 0: Local Insight (Elder Teibi) -> 1: UX & Donor Proof -> 2: Measured Results
 * ============================================================================ */
const JUSTIFICATION_TABS = [
  { id: "local", label: "Local Insight" },
  { id: "ux", label: "UX & Donor Proof" },
  { id: "measured", label: "Measured Results" }
] as const;

const LOCAL_INSIGHT_ROWS = [
  {
    reality: "English & Pijin open NGO and office paths",
    choice: "1-Tap Pijin toggle & Z.ai Pijin voice",
    icon: Mic,
    tone: "bg-[#E8F4EE] text-[#175C3E]"
  },
  {
    reality: "Practical skills & small stalls beat degrees alone",
    choice: "Jobs First & honest pre-launch pilots",
    icon: Compass,
    tone: "bg-[#FBF5E6] text-[#946208]"
  },
  {
    reality: "Wantok relationships, elders & church leaders first",
    choice: "Named contacts & 1-field callback",
    icon: Users,
    tone: "bg-[#EBF2F9] text-[#0F4477]"
  },
  {
    reality: "Village-based life across 900+ outer islands",
    choice: "260 KB isolated offline Field PWA",
    icon: Smartphone,
    tone: "bg-[#E8F4EE] text-[#175C3E]"
  }
] as const;

const UX_RESEARCH_CARDS = [
  {
    stat: "+80%",
    accentText: "text-[#0F4477]",
    accentBg: "bg-[#EBF2F9]",
    decision: "96.2% 990-PF Proof Card",
    detail: "Neutralizing overhead aversion lifts donation rates +80% and total dollars +75%.",
    citation: "Gneezy et al., Science (N = 40k)"
  },
  {
    stat: "~1%",
    accentText: "text-[#175C3E]",
    accentBg: "bg-[#E8F4EE]",
    decision: "Single Spotlight, No Carousel",
    detail: "Only ~1% click carousels; one identifiable subject outperforms stacked appeals.",
    citation: "Notre Dame · Västfjäll (2014)"
  },
  {
    stat: "+124%",
    accentText: "text-[#946208]",
    accentBg: "bg-[#FBF5E6]",
    decision: "Home-Only Hero & Short Copy",
    detail: "Only 43% pass 5-second clarity; concise scannable copy lifts usability +124%.",
    citation: "Nielsen Norman Group"
  },
  {
    stat: "60–70%",
    accentText: "text-[#0F4477]",
    accentBg: "bg-[#EDF4FA]",
    decision: "Slider + 1-Field Callback",
    detail: "Most DAF gifts are non-cash assets; cutting form fields drops abandonment up to 35%.",
    citation: "Fidelity · Baymard Institute"
  }
] as const;

const MEASURED_PROOF_BARS = [
  {
    label: "Field PWA First Load",
    target: "Under 1 MB budget",
    value: "260 KB",
    pct: 26,
    barColor: "bg-[#175C3E]",
    valueColor: "text-[#175C3E]"
  },
  {
    label: "Staff Portal First Load",
    target: "Under 1 MB budget",
    value: "285 KB",
    pct: 29,
    barColor: "bg-[#0F4477]",
    valueColor: "text-[#0F4477]"
  },
  {
    label: "Core JS Entry Chunk (gzip)",
    target: "Route-split React.lazy",
    value: "89.6 KB",
    pct: 18,
    barColor: "bg-[#24609B]",
    valueColor: "text-[#0F4477]"
  },
  {
    label: "AI Prompt-Injection & PII Suite",
    target: "Default-OFF · zero beneficiary PII",
    value: "9 of 9",
    pct: 100,
    barColor: "bg-[#175C3E]",
    valueColor: "text-[#175C3E]"
  },
  {
    label: "WCAG 2.2 AA Contrast & Labels",
    target: "0 failing pairs vs 81% web avg",
    value: "100%",
    pct: 100,
    barColor: "bg-[#D49A22]",
    valueColor: "text-[#946208]"
  }
] as const;

function SlideJustification({ step, onSetStep }: SlideProps) {
  const tabIdx = Math.max(0, Math.min(JUSTIFICATION_TABS.length - 1, step));

  return (
    <div className="flex h-full w-full flex-col bg-[#FAFBFD] px-6 pt-[72px] pb-[92px] sm:px-12 lg:px-16">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col">
        <div className="shrink-0 flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8EE] pb-4">
          <div>
            <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.1rem] leading-[1.05] k-mask">
              <span className="k-mask-text">Why these choices work</span>
            </h2>
            <p className="mt-1.5 text-xs font-medium text-[#4E5D6C] k-up k-d1">
              Firsthand Solomon Islands insight · Published UX research · Measured engineering proof
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Design and engineering justification"
            className="inline-flex flex-wrap rounded-full border border-[#E2E8EE] bg-white p-1 k-right k-d1"
          >
            {JUSTIFICATION_TABS.map((tab, idx) => (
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

        <div className="flex flex-1 items-center min-h-0 pt-3">
          {/* Step 0: Firsthand Solomon Islands Cultural Validation (Elder Teibi) */}
          {tabIdx === 0 && (
            <div
              key="just-local"
              className="w-full grid items-stretch gap-6 lg:grid-cols-[0.92fr_1.08fr]"
            >
              <div className="flex flex-col justify-between rounded-3xl bg-[#0F4477] p-7 text-white shadow-lg k-hinge-l k-d1">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E5B93C]">
                      <Quote className="h-4 w-4" aria-hidden="true" />
                      <span>Firsthand Local Input</span>
                    </span>
                    <span className="rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold text-[#DCE8F5]">
                      Honiara &amp; Outer Islands
                    </span>
                  </div>

                  <blockquote className="mt-5 font-serif-display text-xl font-semibold leading-snug text-white sm:text-2xl">
                    &ldquo;Our culture is communal and relational — over 70 languages living
                    village-style even in Honiara. Practical skills, English and Pijin, and trusted
                    community connections open doors more than a degree alone.&rdquo;
                  </blockquote>
                </div>

                <div className="mt-6 border-t border-white/18 pt-4">
                  <p className="text-sm font-bold text-white">Elder Teibi</p>
                  <p className="text-xs text-[#CBD9E8]">
                    Solomon Islander · Consulted directly via Austin Pence
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {["70+ languages", "Wantok & church trust", "Informal economy"].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold text-[#E2ECF5]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3">
                {LOCAL_INSIGHT_ROWS.map((row, idx) => {
                  const Icon = row.icon;
                  const delay = ["k-d1", "k-d2", "k-d3", "k-d4"][idx] ?? "k-d1";
                  return (
                    <div
                      key={row.choice}
                      className={`flex items-center gap-4 rounded-2xl border border-[#E2E8EE] bg-white px-5 py-4 shadow-2xs k-cascade ${delay}`}
                    >
                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${row.tone}`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="flex flex-1 flex-wrap items-center justify-between gap-2 min-w-0">
                        <p className="text-sm font-medium text-[#4E5D6C]">{row.reality}</p>
                        <div className="inline-flex items-center gap-2 text-sm font-bold text-[#111820]">
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-[#94A3B8]"
                            aria-hidden="true"
                          />
                          <span>{row.choice}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 1: Empirical UX & Donor Psychology Research + Feedback Triage */}
          {tabIdx === 1 && (
            <div key="just-ux" className="w-full flex flex-col gap-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {UX_RESEARCH_CARDS.map((card, idx) => (
                  <div
                    key={card.decision}
                    className={`flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-5 shadow-2xs demo-tilt-in ${
                      idx === 1
                        ? "demo-stagger-1"
                        : idx === 2
                          ? "demo-stagger-2"
                          : idx === 3
                            ? "demo-stagger-3"
                            : ""
                    }`}
                  >
                    <div>
                      <span
                        className={`inline-flex rounded-2xl px-3.5 py-1.5 font-serif-display text-3xl font-bold tabular-nums ${card.accentBg} ${card.accentText}`}
                      >
                        {card.stat}
                      </span>
                      <h3 className="mt-4 font-serif-display text-lg font-bold leading-snug text-[#111820]">
                        {card.decision}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#4E5D6C]">{card.detail}</p>
                    </div>
                    <p className="mt-4 border-t border-[#EDF2F7] pt-3 text-[11px] font-semibold text-[#0F4477]">
                      {card.citation}
                    </p>
                  </div>
                ))}
              </div>

              {/* Disciplined Supporter Feedback Triage (3 Rounds) */}
              <div className="grid gap-4 rounded-3xl border border-[#E2E8EE] bg-white p-5 shadow-2xs lg:grid-cols-2 demo-fade-up demo-stagger-2">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F4EE] text-[#175C3E]">
                    <Check className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#175C3E]">
                      Implemented · 3 Feedback Rounds
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#111820]">
                      15+ WCAG 2.2 AA &amp; UX fixes — high-contrast focus rings, mobile 990-PF
                      cards, map label de-collision, Pijin language tags, and accessible dialogs.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-[#EDF2F7] pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FBF5E6] text-[#946208]">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-[#946208]">
                      Deliberately Rejected · Protecting Honesty
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#111820]">
                      Refused invented employee or revenue bars on pre-launch business pilots,
                      refused dense donate-page bloat, and kept zero PCI card scope.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Measured Engineering & Verification Proof */}
          {tabIdx === 2 && (
            <div
              key="just-measured"
              className="w-full grid items-stretch gap-6 lg:grid-cols-[0.94fr_1.06fr]"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col justify-between rounded-3xl bg-[#175C3E] p-6 text-white shadow-md demo-pop-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#B6E6CE]">
                      Automated CI
                    </span>
                    <CheckCircle2 className="h-5 w-5 text-[#E5B93C]" aria-hidden="true" />
                  </div>
                  <div className="mt-4">
                    <p className="font-serif-display text-4xl font-bold tabular-nums sm:text-5xl">
                      42 of 42
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-[#D6EEE2]">
                      27 server · 15 client · 0 TS errors
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-3xl border border-[#D2E0EE] bg-[#EBF2F9] p-6 demo-pop-in demo-stagger-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#0F4477]">
                      30-Case AI Eval
                    </span>
                    <Gauge className="h-5 w-5 text-[#0F4477]" aria-hidden="true" />
                  </div>
                  <div className="mt-4">
                    <p className="font-serif-display text-4xl font-bold text-[#0F4477] tabular-nums sm:text-5xl">
                      96.7%
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-[#334155]">
                      100% type · 100% spam detection
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-3xl border border-[#E7CE99] bg-[#FBF5E6] p-6 demo-pop-in demo-stagger-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#946208]">
                      Lighthouse A11y
                    </span>
                    <ShieldCheck className="h-5 w-5 text-[#946208]" aria-hidden="true" />
                  </div>
                  <div className="mt-4">
                    <p className="font-serif-display text-4xl font-bold text-[#946208] tabular-nums sm:text-5xl">
                      92–100
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-[#6B4706]">
                      100 on Contact, Accountability &amp; Admin
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-3xl bg-[#0F4477] p-6 text-white shadow-md demo-pop-in demo-stagger-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#B8D4EE]">
                      Offline Retry
                    </span>
                    <WifiOff className="h-5 w-5 text-[#E5B93C]" aria-hidden="true" />
                  </div>
                  <div className="mt-4">
                    <p className="font-serif-display text-4xl font-bold tabular-nums sm:text-5xl">
                      10 of 10
                    </p>
                    <p className="mt-1.5 text-xs font-medium text-[#DCE8F5]">
                      Zero lost or duplicate UUID records
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-2xs gap-3.5">
                {MEASURED_PROOF_BARS.map((row, idx) => (
                  <div
                    key={row.label}
                    className={`demo-fade-up ${
                      idx === 1
                        ? "demo-stagger-1"
                        : idx === 2
                          ? "demo-stagger-2"
                          : idx === 3
                            ? "demo-stagger-3"
                            : idx === 4
                              ? "demo-stagger-4"
                              : ""
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-sm font-bold text-[#111820]">{row.label}</span>
                        <span className="ml-2 text-xs font-medium text-[#4E5D6C]">
                          {row.target}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 font-serif-display text-lg font-bold tabular-nums ${row.valueColor}`}
                      >
                        {row.value}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF2F7]">
                      <div
                        className={`h-full rounded-full demo-bar-width ${row.barColor}`}
                        style={{
                          width: `${row.pct}%`,
                          animationDelay: `${idx * 75}ms`
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 17 — Closing Finale: "Wantok" + Scannable QR Code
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

          <div className="flex lg:justify-end k-tilt k-d3">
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
 * Renders the active slide by index (0..18) with clicker-driven sub-step state.
 */
export function ActiveDemoSlide({
  index,
  ...props
}: SlideProps & { index: number }) {
  switch (index) {
    case 0:
      return <SlideAboutTeam />;
    case 1:
      return <SlideWantokCover {...props} />;
    case 2:
      return <SlideSharedBreath {...props} />;
    case 3:
      return <SlideBarriers {...props} />;
    case 4:
      return <SlideDistance {...props} />;
    case 5:
      return <SlideMeetSrca isActive={props.isActive} />;
    case 6:
      return <SlideBeforeAfter {...props} />;
    case 7:
      return <SlideJobsFirst {...props} />;
    case 8:
      return <SlideThreeSurfaces {...props} />;
    case 9:
      return <SlideLogoCraft step={props.step} onSelectStep={props.onSetStep} />;
    case 10:
      return <SlideFieldPwa {...props} />;
    case 11:
      return <SlidePublicWebsite {...props} />;
    case 12:
      return <SlideAdminPortal {...props} />;
    case 13:
      return <SlideLiveDemo isActive={props.isActive} step={props.step} onSetStep={props.onSetStep} />;
    case 14:
      return <SlideTrustAndAi {...props} />;
    case 15:
      return <SlideRunningCosts {...props} />;
    case 16:
      return <SlideHandingOver {...props} />;
    case 17:
      return <SlideJustification {...props} />;
    case 18:
    default:
      return <SlideWantokFinale />;
  }
}
