import { useState } from "react";
import {
  ArrowRight,
  Check,
  Cloud,
  Database,
  ExternalLink,
  EyeOff,
  Globe,
  Lock,
  Mic,
  Monitor,
  RefreshCw,
  RotateCcw,
  Server,
  ShieldCheck,
  Smartphone,
  Volume2,
  WifiOff
} from "lucide-react";
import { SrcaLogo } from "../../components/brand/SrcaLogo";
import { usePrototype } from "../../context/PrototypeContext";
import { DIGITAL_GAP_SERIES, NATIONAL_CONTEXT, ORCHARD_CHARITIES_990PF } from "../../data/solomonStatsData";
import { PILLAR_LABELS, SRCA_BUSINESSES } from "../../data/mockSrcaData";
import {
  AnimatedStatNumber,
  ArchipelagoStageMap,
  BambooBreathVisual,
  BeforeAfterSlider,
  DEMO_SITE_PINS
} from "./DemoVisuals";
import type { DemoAudioMood, PipeNoteEvent } from "./solomonAudio";

export interface DemoSlideMeta {
  id: string;
  chapter: string;
  title: string;
  darkSurface: boolean;
  mood: DemoAudioMood;
  thumbnail: string;
}

export const DEMO_SLIDES: DemoSlideMeta[] = [
  {
    id: "wantok",
    chapter: "Wantok",
    title: "Wantok",
    darkSurface: true,
    mood: "hook",
    thumbnail: "/images/demo/wantok-cover.webp"
  },
  {
    id: "shared-breath",
    chapter: "Wantok",
    title: "Shared breath",
    darkSurface: false,
    mood: "hook",
    thumbnail: "/images/demo/bamboo-panpipes.webp"
  },
  {
    id: "the-barriers",
    chapter: "The Challenge",
    title: "Where resilience meets barriers",
    darkSurface: false,
    mood: "tension",
    thumbnail: "/images/hero-solomon-community.webp"
  },
  {
    id: "the-distance",
    chapter: "The Challenge",
    title: "900 islands. Zero web presence.",
    darkSurface: true,
    mood: "tension",
    thumbnail: "/images/demo/islands-dusk.webp"
  },
  {
    id: "meet-srca",
    chapter: "Rising Together",
    title: "Solomon Rise & Care",
    darkSurface: false,
    mood: "rising",
    thumbnail: "/images/real-honiara-team.webp"
  },
  {
    id: "before-after",
    chapter: "Rising Together",
    title: "Dignity you can see",
    darkSurface: false,
    mood: "rising",
    thumbnail: "/images/real-home-repair-after.webp"
  },
  {
    id: "jobs-first",
    chapter: "Rising Together",
    title: "Jobs first, then business",
    darkSurface: false,
    mood: "rising",
    thumbnail: "/images/real-womens-cafe-team.webp"
  },
  {
    id: "three-surfaces",
    chapter: "The Platform",
    title: "One shared system",
    darkSurface: false,
    mood: "rising",
    thumbnail: "/images/team-honiara-officers.webp"
  },
  {
    id: "field-pwa",
    chapter: "The Platform",
    title: "Built for the islands",
    darkSurface: false,
    mood: "rising",
    thumbnail: "/images/real-small-business-classes.webp"
  },
  {
    id: "impact-map",
    chapter: "The Platform",
    title: "Every number traced to an island",
    darkSurface: false,
    mood: "rising",
    thumbnail: "/images/real-wash-station.webp"
  },
  {
    id: "live-demo",
    chapter: "Live Demo",
    title: "Live in production",
    darkSurface: false,
    mood: "demo",
    thumbnail: "/images/pillar-education.webp"
  },
  {
    id: "trust-and-ai",
    chapter: "Handoff",
    title: "AI assists. Humans decide.",
    darkSurface: false,
    mood: "rising",
    thumbnail: "/images/real-construction-crew.webp"
  },
  {
    id: "cloud-handoff",
    chapter: "Handoff",
    title: "Built to hand over",
    darkSurface: false,
    mood: "rising",
    thumbnail: "/images/hero-solomon-community.webp"
  },
  {
    id: "wantok-finale",
    chapter: "Wantok",
    title: "Wantok. Rising Together.",
    darkSurface: true,
    mood: "hook",
    thumbnail: "/images/demo/sunrise-finale.webp"
  }
];

interface SlideProps {
  onNext: () => void;
  onStartWithAudio: () => void;
  isAudioPlaying: boolean;
  lastNote: PipeNoteEvent | null;
}

/* ============================================================================
 * Slide 1 — Cover Hook: "Wantok"
 * ============================================================================ */
function SlideWantokCover({ onNext, onStartWithAudio, isAudioPlaying }: SlideProps) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#071C33]">
      <img
        src="/images/demo/wantok-cover.webp"
        alt="Solomon Islands outrigger canoes crossing a calm lagoon at golden dawn"
        className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#06182C]/92 via-[#071C33]/48 to-[#071C33]/35"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-8 pb-28 pt-24 sm:px-12 lg:px-16">
        <div className="max-w-3xl">
          <h1 className="font-serif-display text-6xl font-bold tracking-tight text-white sm:text-8xl lg:text-[6.75rem] leading-[0.95]">
            Wantok
          </h1>
          <p className="mt-5 text-xl font-normal tracking-wide text-[#E2ECF5] sm:text-2xl lg:text-[1.75rem]">
            One talk. One people. One shared responsibility.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartWithAudio}
              className="inline-flex items-center gap-3 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#0F4477] shadow-lg hover:bg-[#EBF2F9] transition-colors cursor-pointer"
            >
              <Volume2 className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
              <span>{isAudioPlaying ? "Begin Presentation" : "Listen & Begin"}</span>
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

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5 text-xs text-[#D6E2EE]">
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
    <div className="flex h-full w-full items-center bg-[#FAFBFD] px-6 py-20 sm:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="relative overflow-hidden rounded-3xl border border-[#E2E8EE] bg-white shadow-xl aspect-[4/3]">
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
          <h2 className="font-serif-display text-5xl font-bold tracking-tight text-[#111820] sm:text-6xl leading-[1.04]">
            Shared breath.
          </h2>

          <div className="mt-8 rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-xs">
            <BambooBreathVisual lastNote={lastNote} isPlaying={isAudioPlaying} />
          </div>

          <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[#E2E8EE] pt-6">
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
 * ============================================================================ */
function SlideBarriers() {
  const [view, setView] = useState<"livelihoods" | "digital">("livelihoods");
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
            <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.25rem] leading-[1.05]">
              Where resilience meets barriers.
            </h2>
            <p className="mt-2 text-xs text-[#4E5D6C]">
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
              onClick={() => setView("livelihoods")}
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
              onClick={() => setView("digital")}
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
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-7 sm:p-8">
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
                  <AnimatedStatNumber target={NATIONAL_CONTEXT.vulnerableEmploymentPct} decimals={1} suffix="%" />
                </span>
                <span className="text-sm font-medium text-[#4E5D6C]">Informal livelihoods</span>
              </div>
            </div>

            <div className="grid gap-5">
              <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-2xs">
                <p className="font-serif-display text-5xl font-bold text-[#111820] sm:text-6xl">
                  <AnimatedStatNumber target={NATIONAL_CONTEXT.belowPovertyLinePct} suffix="%" />
                </p>
                <p className="mt-2 text-sm font-medium text-[#4E5D6C]">
                  Living under $3.65 per day
                </p>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-2xs">
                  <p className="font-serif-display text-4xl font-bold text-[#0F4477] sm:text-5xl">
                    <AnimatedStatNumber target={NATIONAL_CONTEXT.annualYouthEnteringJobMarket} />
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#4E5D6C]">
                    Youth entering workforce yearly
                  </p>
                </div>
                <div className="rounded-3xl border border-[#E2E8EE] bg-[#FBF5E6] p-6">
                  <p className="font-serif-display text-4xl font-bold text-[#946208] sm:text-5xl">
                    <AnimatedStatNumber target={NATIONAL_CONTEXT.annualFormalJobsCreated} />
                  </p>
                  <p className="mt-2 text-xs font-medium text-[#946208]">
                    Formal jobs created yearly
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-7">
              <div className="grid grid-cols-6 items-end gap-3 sm:gap-5 h-52 pt-4">
                {DIGITAL_GAP_SERIES.map((pt, idx) => (
                  <div key={pt.year} className="flex flex-col items-center justify-end h-full">
                    <span className="mb-2 text-xs font-semibold tabular-nums text-[#0F4477]">
                      {pt.gapPts.toFixed(0)} pts
                    </span>
                    <div
                      className={`w-full max-w-[52px] rounded-t-xl transition-all duration-500 ${barColors[idx]}`}
                      style={{ height: `${Math.round((pt.gapPts / 50) * 100)}%` }}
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
              <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-2xs">
                <p className="font-serif-display text-5xl font-bold text-[#0F4477] sm:text-6xl">
                  <AnimatedStatNumber target={NATIONAL_CONTEXT.offlinePct2024} suffix="%" />
                </p>
                <p className="mt-2 text-sm font-medium text-[#4E5D6C]">
                  Offline nationwide ({NATIONAL_CONTEXT.offlineCount2024Label} residents)
                </p>
              </div>
              <div className="rounded-3xl border border-[#E2E8EE] bg-[#E8F4EE] p-6">
                <p className="font-serif-display text-5xl font-bold text-[#175C3E] sm:text-6xl">
                  <AnimatedStatNumber target={NATIONAL_CONTEXT.gridConnectedPct} suffix="%" />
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
 * ============================================================================ */
function SlideDistance() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#071C33]">
      <img
        src="/images/demo/islands-dusk.webp"
        alt="Quiet coastal village across misty Solomon Islands waters at twilight"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#06172A]/95 via-[#071C33]/80 to-[#071C33]/55"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid h-full max-w-7xl items-center gap-10 px-8 py-24 sm:px-12 lg:grid-cols-[0.95fr_1.05fr] lg:px-16">
        <div>
          <h2 className="font-serif-display text-5xl font-bold tracking-tight text-white sm:text-6xl leading-[1.04]">
            900 islands.
            <br />
            Zero web presence.
          </h2>

          <div className="mt-10 space-y-4">
            <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/8 px-5 py-4 backdrop-blur-xs">
              <Smartphone className="h-5 w-5 shrink-0 text-[#E5B93C]" aria-hidden="true" />
              <span className="text-base font-medium text-white">Low-cost Android devices</span>
            </div>
            <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/8 px-5 py-4 backdrop-blur-xs">
              <WifiOff className="h-5 w-5 shrink-0 text-[#E5B93C]" aria-hidden="true" />
              <span className="text-base font-medium text-white">Slow, costly, or absent signal</span>
            </div>
            <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/8 px-5 py-4 backdrop-blur-xs">
              <Globe className="h-5 w-5 shrink-0 text-[#E5B93C]" aria-hidden="true" />
              <span className="text-base font-medium text-white">Invisible to US donors &amp; partners</span>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-[#071C33]/65 p-5 backdrop-blur-sm">
          <ArchipelagoStageMap selectedSite="Honiara" darkMode />
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 5 — Meet Solomon Rise & Care (Real SRCA People Mosaic + Live Metrics)
 * ============================================================================ */
function SlideMeetSrca() {
  const { metrics } = usePrototype();

  return (
    <div className="flex h-full w-full items-center bg-white px-6 py-20 sm:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14">
        <div>
          <SrcaLogo variant="full" tone="color" className="h-11 w-auto" />

          <h2 className="mt-7 font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl leading-[1.06]">
            Rising Together,
            <br />
            Caring Forever.
          </h2>

          <div className="mt-9 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-5">
              <p className="font-serif-display text-4xl font-bold text-[#111820]">
                <AnimatedStatNumber target={metrics.childrenInSchool} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#4E5D6C]">Students in school</p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-5">
              <p className="font-serif-display text-4xl font-bold text-[#175C3E]">
                <AnimatedStatNumber target={metrics.washStationsBuilt} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#4E5D6C]">WASH stations built</p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-5">
              <p className="font-serif-display text-4xl font-bold text-[#0F4477]">
                <AnimatedStatNumber target={metrics.localEmployees} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#4E5D6C]">Local Honiara staff</p>
            </div>
            <div className="rounded-2xl border border-[#E2E8EE] bg-[#FBF5E6] p-5">
              <p className="font-serif-display text-4xl font-bold text-[#946208]">
                <AnimatedStatNumber target={metrics.widowsAndMothersFed} />
              </p>
              <p className="mt-1 text-xs font-medium text-[#946208]">Widows &amp; mothers fed</p>
            </div>
          </div>
        </div>

        {/* Real SRCA Editorial Photo Mosaic */}
        <div className="grid grid-cols-12 grid-rows-6 gap-3.5 h-[440px] sm:h-[510px]">
          <div className="col-span-8 row-span-4 overflow-hidden rounded-3xl border border-[#E2E8EE]">
            <img
              src="/images/real-honiara-team.webp"
              alt="Solomon Rise and Care Honiara local staff team"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="col-span-4 row-span-3 overflow-hidden rounded-3xl border border-[#E2E8EE]">
            <img
              src="/images/team-corey-janis.webp"
              alt="SRCA founders Corey and Janis Lindley"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="col-span-4 row-span-3 overflow-hidden rounded-3xl border border-[#E2E8EE]">
            <img
              src="/images/team-honiara-officers.webp"
              alt="Local Honiara field officers in SRCA uniforms"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="col-span-8 row-span-2 overflow-hidden rounded-3xl border border-[#E2E8EE]">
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
 * Slide 6 — Dignity You Can See (Interactive Before/After Slider + 3 Pillars)
 * ============================================================================ */
type PillarGalleryId = "home" | "education" | "water" | "enterprise";

const PILLAR_GALLERY: {
  id: PillarGalleryId;
  label: string;
  metric: string;
  caption: string;
  src?: string;
  alt?: string;
}[] = [
  {
    id: "home",
    label: "Cyclone-Safe Shelter",
    metric: "Drag to compare",
    caption: "Honiara home rebuild"
  },
  {
    id: "education",
    label: "Education",
    metric: "977 students",
    caption: "Church P-13 scholarships & uniforms",
    src: "/images/pillar-education.webp",
    alt: "Uniformed Solomon Islands students with local teachers and SRCA founders"
  },
  {
    id: "water",
    label: "Clean Water",
    metric: "105 stations",
    caption: "450+ neighbors with home WASH access",
    src: "/images/real-wash-station.webp",
    alt: "Two Solomon Islands women beside a newly installed rainwater tank and wash sink"
  },
  {
    id: "enterprise",
    label: "Local Enterprise",
    metric: "110 local jobs",
    caption: "Women-led Honiara café pilot team",
    src: "/images/real-womens-cafe-team.webp",
    alt: "SRCA women's enterprise team reviewing café plans"
  }
];

function SlideBeforeAfter() {
  const [selected, setSelected] = useState<PillarGalleryId>("home");
  const activeItem = PILLAR_GALLERY.find((g) => g.id === selected) ?? PILLAR_GALLERY[0];

  return (
    <div className="flex h-full w-full items-center bg-[#FAFBFD] px-6 py-20 sm:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-[1.45fr_0.55fr] lg:gap-12">
        <div className="h-[420px] sm:h-[520px] lg:h-[560px]">
          {selected === "home" ? (
            <BeforeAfterSlider
              beforeSrc="/images/real-home-repair-before.webp"
              afterSrc="/images/real-home-repair-after.webp"
              beforeAlt="Damaged corrugated metal home before SRCA repair"
              afterAlt="Elevated cyclone-safe blue home with rainwater tank after SRCA rebuild"
            />
          ) : (
            <div className="relative h-full w-full overflow-hidden rounded-3xl border border-[#E2E8EE] bg-[#0A2540] shadow-xl">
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
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl leading-[1.06]">
            Dignity you can see.
          </h2>

          <div className="mt-8 space-y-2.5">
            {PILLAR_GALLERY.map((item) => {
              const isActive = item.id === selected;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item.id)}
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
                    {item.metric}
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
 * ============================================================================ */
function SlideJobsFirst() {
  return (
    <div className="flex h-full w-full items-center bg-white px-6 py-20 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.25rem] leading-[1.06]">
            Jobs first, then business.
          </h2>

          {/* Clean 3-stage evolution strip */}
          <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
            <span className="rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-4 py-2 text-[#4E5D6C]">
              600+ Microloans
            </span>
            <ArrowRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            <span className="rounded-full bg-[#0F4477] px-4 py-2 text-white">
              110 Local Jobs
            </span>
            <ArrowRight className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            <span className="rounded-full bg-[#175C3E] px-4 py-2 text-white">
              3 Active Pilots
            </span>
          </div>
        </div>

        {/* 3 Real Documentary Pilot Frames */}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {SRCA_BUSINESSES.map((biz) => (
            <div
              key={biz.id}
              className="group overflow-hidden rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] shadow-xs"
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
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 8 — One Shared System (Interactive 3-Surface Architecture Triptych)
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

function SlideThreeSurfaces() {
  const [focused, setFocused] = useState<SurfaceId>("field");

  return (
    <div className="flex h-full w-full items-center bg-[#FAFBFD] px-6 py-20 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <div className="max-w-2xl">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-6xl leading-[1.05]">
            One shared system.
          </h2>
          <p className="mt-3 text-base font-medium text-[#4E5D6C] sm:text-lg">
            Field truth flows upward. Nothing publishes without consent.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          {SURFACES.map((surface) => {
            const isSelected = focused === surface.id;
            return (
              <button
                key={surface.id}
                type="button"
                onClick={() => setFocused(surface.id)}
                className={`rounded-3xl border-2 p-7 text-left transition-all cursor-pointer ${
                  isSelected
                    ? `${surface.accentBorder} bg-white shadow-lg -translate-y-1`
                    : "border-[#E2E8EE] bg-white/80 hover:bg-white"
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
            );
          })}
        </div>

        {/* Unifying Data Flow Bar */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8EE] bg-white px-6 py-4 text-sm font-semibold text-[#111820]">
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
 * Slide 9 — Built for the Islands (Live Interactive Android Frame + Proof)
 * ============================================================================ */
function SlideFieldPwa() {
  const [frameKey, setFrameKey] = useState(0);

  return (
    <div className="flex h-full w-full items-center bg-white px-6 py-20 sm:px-12 lg:px-16">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        {/* Realistic Budget Android Phone Frame running live /field */}
        <div className="flex flex-col items-center">
          <div className="relative w-[300px] sm:w-[324px] rounded-[2.6rem] border-[10px] border-[#111820] bg-[#111820] shadow-2xl overflow-hidden">
            {/* Minimal speaker notch */}
            <div className="flex items-center justify-center bg-[#111820] py-2">
              <span className="h-1.5 w-16 rounded-full bg-white/25" aria-hidden="true" />
            </div>
            <div className="h-[500px] sm:h-[530px] w-full bg-[#F7F9FB] overflow-hidden rounded-[1.8rem]">
              <iframe
                key={frameKey}
                src="/field"
                title="Live SRCA Offline Field App"
                className="h-full w-full border-0"
              />
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => setFrameKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 font-medium text-[#4E5D6C] hover:text-[#111820] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset phone view</span>
            </button>
            <a
              href="/field"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-[#0F4477] hover:underline"
            >
              <span>Open full Field App</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Visual Engineering Proof */}
        <div>
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-6xl leading-[1.05]">
            Built for the islands.
          </h2>

          <div className="mt-9 grid grid-cols-2 gap-5">
            <div className="rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-6">
              <p className="font-serif-display text-4xl font-bold text-[#0F4477] tabular-nums">
                &lt; 1 MB
              </p>
              <p className="mt-2 text-sm font-medium text-[#4E5D6C]">
                First load on slow 3G
              </p>
            </div>

            <div className="rounded-3xl border border-[#E2E8EE] bg-[#E8F4EE] p-6">
              <p className="font-serif-display text-4xl font-bold text-[#175C3E] tabular-nums">
                10 · 0
              </p>
              <p className="mt-2 text-sm font-medium text-[#175C3E]">
                Offline entries · zero duplicates
              </p>
            </div>

            <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6">
              <div className="flex items-center gap-2 text-[#0F4477]">
                <Mic className="h-6 w-6" aria-hidden="true" />
                <span className="font-serif-display text-2xl font-bold text-[#111820]">
                  Pijin &amp; English
                </span>
              </div>
              <p className="mt-2 text-sm font-medium text-[#4E5D6C]">
                Hands-free voice capture
              </p>
            </div>

            <div className="rounded-3xl border border-[#E2E8EE] bg-[#FBF5E6] p-6">
              <p className="font-serif-display text-4xl font-bold text-[#946208] tabular-nums">
                150 KB
              </p>
              <p className="mt-2 text-sm font-medium text-[#946208]">
                Auto-compressed WebP photos
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 10 — Interactive Impact Map (Natural Earth Coastlines + Live Records)
 * ============================================================================ */
function SlideImpactMap() {
  const { fieldEntries } = usePrototype();
  const [selectedSite, setSelectedSite] = useState("Honiara");

  const approved = fieldEntries.filter(
    (e) => e.reviewStatus === "approved" && !e.consentWithdrawn
  );
  const siteEntries = approved.filter((e) => e.siteName === selectedSite);
  const activePin = DEMO_SITE_PINS.find((p) => p.siteName === selectedSite) ?? DEMO_SITE_PINS[0];
  const featured = siteEntries.find((e) => e.photoUrl) ?? approved[0];
  const sitePeople = siteEntries.reduce((sum, e) => sum + e.peopleServed, 0);

  return (
    <div className="flex h-full w-full items-center bg-[#FAFBFD] px-6 py-20 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl leading-[1.06]">
            Every number traced to an island.
          </h2>

          <div className="flex flex-wrap gap-2">
            {DEMO_SITE_PINS.map((pin) => (
              <button
                key={pin.id}
                type="button"
                onClick={() => setSelectedSite(pin.siteName)}
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  pin.siteName === selectedSite
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E2E8EE] bg-white text-[#111820] hover:bg-[#EBF2F9]"
                }`}
              >
                {pin.siteName}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6 shadow-xs">
            <ArchipelagoStageMap
              selectedSite={selectedSite}
              onSelectSite={setSelectedSite}
            />
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#E2E8EE] bg-white shadow-sm">
            {featured?.photoUrl && (
              <div className="aspect-[16/10] bg-[#0A2540]">
                <img
                  src={featured.photoUrl}
                  alt={featured.photoAlt ?? activePin.siteName}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div className="p-6">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#0F4477]">{activePin.province}</span>
                <span className="text-[#175C3E]">{activePin.statusLabel}</span>
              </div>
              <h3 className="mt-1 font-serif-display text-3xl font-bold text-[#111820]">
                {activePin.siteName}
              </h3>

              <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#E2E8EE] py-4">
                <div>
                  <p className="text-xs text-[#4E5D6C]">Verified records</p>
                  <p className="mt-0.5 font-serif-display text-3xl font-bold text-[#111820] tabular-nums">
                    {siteEntries.length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#4E5D6C]">
                    {sitePeople > 0 ? "People served" : "Status"}
                  </p>
                  <p className="mt-0.5 font-serif-display text-3xl font-bold text-[#0F4477] tabular-nums">
                    {sitePeople > 0 ? sitePeople.toLocaleString() : "Active"}
                  </p>
                </div>
              </div>

              {featured && (
                <div className="mt-4 flex items-center justify-between text-xs text-[#4E5D6C]">
                  <span className="font-semibold text-[#111820]">{featured.id}</span>
                  <span>{PILLAR_LABELS[featured.pillar]}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 11 — Live Product Demo (Interactive Embedded App Showcase)
 * ============================================================================ */
const DEMO_DESTINATIONS = [
  { id: "home", label: "Public Site", path: "/", defaultMobile: false },
  { id: "field", label: "Field App", path: "/field", defaultMobile: true },
  { id: "review", label: "Field Review", path: "/admin/field-review", defaultMobile: false },
  { id: "mail", label: "AI Mail & CRM", path: "/admin/mail", defaultMobile: false },
  { id: "accountability", label: "Accountability", path: "/accountability", defaultMobile: false },
  { id: "university", label: "University Board", path: "/university-board", defaultMobile: false }
] as const;

function SlideLiveDemo() {
  const [activeDest, setActiveDest] = useState<(typeof DEMO_DESTINATIONS)[number]>(
    DEMO_DESTINATIONS[0]
  );
  const [viewportMode, setViewportMode] = useState<"desktop" | "phone">("desktop");
  const [reloadNonce, setReloadNonce] = useState(0);

  const selectDestination = (dest: (typeof DEMO_DESTINATIONS)[number]) => {
    setActiveDest(dest);
    setViewportMode(dest.defaultMobile ? "phone" : "desktop");
  };

  return (
    <div className="flex h-full w-full flex-col bg-[#FAFBFD] px-5 pt-18 pb-22 sm:px-10">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col gap-3.5">
        {/* Clean Destination Selector Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {DEMO_DESTINATIONS.map((dest) => {
              const isSelected = activeDest.id === dest.id;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => selectDestination(dest)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#0F4477] text-white shadow-xs"
                      : "border border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
                  }`}
                >
                  {dest.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border border-[#E2E8EE] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewportMode("desktop")}
                aria-label="Desktop preview"
                className={`rounded-full p-1.5 transition-colors cursor-pointer ${
                  viewportMode === "desktop"
                    ? "bg-[#0F4477] text-white"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setViewportMode("phone")}
                aria-label="Phone preview"
                className={`rounded-full p-1.5 transition-colors cursor-pointer ${
                  viewportMode === "phone"
                    ? "bg-[#0F4477] text-white"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              aria-label="Reload preview"
              className="rounded-full border border-[#E2E8EE] bg-white p-2 text-[#4E5D6C] hover:text-[#111820] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <a
              href={activeDest.path}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#175C3E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#11462F] transition-colors"
            >
              <span>New Tab</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Live Embedded App Stage */}
        <div className="flex flex-1 min-h-0 items-center justify-center rounded-3xl border border-[#E2E8EE] bg-[#EDF2F7]/70 p-2 sm:p-3 overflow-hidden">
          <div
            className={`h-full overflow-hidden bg-white shadow-xl transition-all duration-300 ${
              viewportMode === "phone"
                ? "w-[360px] max-w-full rounded-[2.2rem] border-[8px] border-[#111820]"
                : "w-full rounded-2xl border border-[#D2E0EE]"
            }`}
          >
            <iframe
              key={`${activeDest.path}-${reloadNonce}`}
              src={activeDest.path}
              title={`Live SRCA ${activeDest.label}`}
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 12 — AI Assists. Humans Decide. (Guardrails + Live Consent Demo)
 * ============================================================================ */
function SlideTrustAndAi() {
  const [consentWithdrawn, setConsentWithdrawn] = useState(false);
  const directPct = ORCHARD_CHARITIES_990PF.threeYearSummary.directGrantPct;

  return (
    <div className="flex h-full w-full items-center bg-white px-6 py-20 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-6xl leading-[1.05]">
            AI assists. Humans decide.
          </h2>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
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
          <div className="space-y-3">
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

          <ArrowRight className="hidden lg:block h-5 w-5 text-[#94A3B8]" aria-hidden="true" />

          <div className="flex flex-col items-center justify-center rounded-2xl bg-[#175C3E] px-6 py-7 text-center text-white shadow-md">
            <ShieldCheck className="h-8 w-8 text-[#E5B93C]" aria-hidden="true" />
            <p className="mt-2 font-serif-display text-2xl font-bold">Human Gate</p>
            <p className="mt-1 text-xs text-[#D6EEE2]">Every email, figure &amp; photo</p>
          </div>

          <ArrowRight className="hidden lg:block h-5 w-5 text-[#94A3B8]" aria-hidden="true" />

          <div className="space-y-3">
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

        {/* Interactive Proof Row: Live Consent Withdrawal + 990-PF Direct Grant Ring */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Interactive Consent Withdrawal Demo */}
          <div className="flex items-center gap-5 rounded-3xl border border-[#E2E8EE] bg-white p-5 shadow-2xs">
            <div className="relative h-28 w-36 shrink-0 overflow-hidden rounded-2xl border border-[#E2E8EE] bg-[#111820]">
              {consentWithdrawn ? (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#FEF3F2] px-2 text-center text-[#B42318]">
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
                onClick={() => setConsentWithdrawn((v) => !v)}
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

          {/* Real Orchard Charities IRS 990-PF Proof */}
          <div className="flex items-center gap-6 rounded-3xl border border-[#E2E8EE] bg-[#F7F9FB] p-5">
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
                EIN {ORCHARD_CHARITIES_990PF.ein} · FY2022–2024 verified
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 13 — Built to Hand Over (Interactive AWS us-east-2 Architecture + Cost)
 * ============================================================================ */
type InfraTier = "edge" | "compute" | "data" | "ownership";

const INFRA_TIERS: {
  id: InfraTier;
  label: string;
  spec: string;
  detail: string;
  icon: typeof Cloud;
}[] = [
  {
    id: "edge",
    label: "Cloudflare Edge",
    spec: "Strict TLS & DNS",
    detail: "solomonriseandcare.com · Full Strict SSL · 301 HTTPS · SPF, DKIM & DMARC",
    icon: Cloud
  },
  {
    id: "compute",
    label: "Multi-AZ Beanstalk",
    spec: "us-east-2a & 2b",
    detail: "Custom CloudFormation VPC 10.42.0.0/16 · Node 24 · Least-privilege IAM",
    icon: Server
  },
  {
    id: "data",
    label: "Private RDS PostgreSQL",
    spec: "22 Tables · 3NF",
    detail: "Private DB subnets · Encrypted gp3 · 7-day backups · Secrets Manager",
    icon: Database
  },
  {
    id: "ownership",
    label: "100% SRCA Owned",
    spec: "$43–$68 monthly",
    detail: "Custom CRM & CMS · Amazon SES email · Zero vendor lock-in",
    icon: Lock
  }
];

function SlideCloudHandoff() {
  const [selectedTier, setSelectedTier] = useState<InfraTier>("compute");
  const active = INFRA_TIERS.find((t) => t.id === selectedTier) ?? INFRA_TIERS[1];

  return (
    <div className="flex h-full w-full items-center bg-[#FAFBFD] px-6 py-20 sm:px-12 lg:px-16">
      <div className="mx-auto w-full max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-6xl leading-[1.05]">
            Built to hand over.
          </h2>
          <span className="rounded-full bg-[#0F4477] px-5 py-2 text-sm font-semibold text-white tabular-nums">
            $43–$68 per month
          </span>
        </div>

        {/* Interactive 4-Tier Pipeline */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INFRA_TIERS.map((tier) => {
            const Icon = tier.icon;
            const isSelected = tier.id === selectedTier;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => setSelectedTier(tier.id)}
                className={`flex flex-col justify-between rounded-3xl border-2 p-6 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#0F4477] bg-[#0F4477] text-white shadow-lg -translate-y-1"
                    : "border-[#E2E8EE] bg-white text-[#111820] hover:border-[#0F4477]/40"
                }`}
              >
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${
                    isSelected ? "bg-white/15 text-[#E5B93C]" : "bg-[#EBF2F9] text-[#0F4477]"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="mt-6">
                  <p
                    className={`text-xs font-semibold ${
                      isSelected ? "text-[#D6E2EE]" : "text-[#4E5D6C]"
                    }`}
                  >
                    {tier.label}
                  </p>
                  <p className="mt-1 font-serif-display text-2xl font-bold">{tier.spec}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Tier Spec Ribbon */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D2E0EE] bg-[#E8F0F8] px-6 py-4">
          <span className="text-sm font-semibold text-[#0F4477]">{active.label}</span>
          <span className="text-sm font-medium text-[#111820]">{active.detail}</span>
        </div>

        {/* Build vs. Buy Minimal Strip */}
        <div className="grid grid-cols-3 gap-4 border-t border-[#E2E8EE] pt-6">
          <div className="rounded-2xl bg-white border border-[#E2E8EE] px-5 py-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-[#111820]">Lite CRM</span>
            <span className="text-xs font-semibold text-[#0F4477]">Custom Build</span>
          </div>
          <div className="rounded-2xl bg-white border border-[#E2E8EE] px-5 py-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-[#111820]">Site CMS</span>
            <span className="text-xs font-semibold text-[#0F4477]">Custom Build</span>
          </div>
          <div className="rounded-2xl bg-white border border-[#E2E8EE] px-5 py-4 flex items-center justify-between">
            <span className="text-sm font-semibold text-[#111820]">Email Delivery</span>
            <span className="text-xs font-semibold text-[#175C3E]">Amazon SES</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * Slide 14 — Closing Finale: "Wantok." + Scannable QR Code
 * ============================================================================ */
function SlideWantokFinale() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#071C33]">
      <img
        src="/images/demo/sunrise-finale.webp"
        alt="Calm golden sunrise across layered Solomon Islands ridges and deep blue sea"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#06182C]/92 via-[#071C33]/52 to-[#071C33]/25"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-8 pb-28 pt-24 sm:px-12 lg:px-16">
        <div className="grid items-end gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <SrcaLogo variant="full" tone="white" className="h-11 w-auto" />
            <h2 className="mt-7 font-serif-display text-6xl font-bold tracking-tight text-white sm:text-8xl leading-[0.95]">
              Wantok.
            </h2>
            <p className="mt-4 text-xl font-normal text-[#E2ECF5] sm:text-2xl">
              Rising Together, Caring Forever.
            </p>
            <p className="mt-6 text-xs font-medium tracking-wide text-[#D6E2EE]">
              Section 1 · Team 8 · Tanner Abbott · Austin Pence · Jarin Canar
            </p>
          </div>

          <div className="flex lg:justify-end">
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
 * Renders the active slide by index (0..13).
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
      return <SlideBarriers />;
    case 3:
      return <SlideDistance />;
    case 4:
      return <SlideMeetSrca />;
    case 5:
      return <SlideBeforeAfter />;
    case 6:
      return <SlideJobsFirst />;
    case 7:
      return <SlideThreeSurfaces />;
    case 8:
      return <SlideFieldPwa />;
    case 9:
      return <SlideImpactMap />;
    case 10:
      return <SlideLiveDemo />;
    case 11:
      return <SlideTrustAndAi />;
    case 12:
      return <SlideCloudHandoff />;
    case 13:
    default:
      return <SlideWantokFinale />;
  }
}
