import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, Pause, Play } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { DIGITAL_GAP_SERIES, NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { SolomonIslandsMap } from "../../components/public/SolomonIslandsMap";
import { SupportStewardshipSection } from "../../components/public/SupportStewardshipSection";
import { ShareMessageBand } from "../../components/public/ShareMessageBand";
import { CountUpNumber, Reveal } from "../../components/ui/MotionPrimitives";
import { isDemoWalkthroughFrame } from "../../lib/demoWalkthroughBridge";

const HERO_SLIDES = [
  {
    src: "/images/hero-solomon-community.webp?v=8",
    srcSet: "/images/hero-solomon-community-sm.webp?v=8 768w, /images/hero-solomon-community.webp?v=8 1440w",
    alt: "Coastal village jetty, palms, and calm lagoon in the Solomon Islands",
    eager: true
  },
  {
    src: "/images/island-auki-malaita.webp",
    alt: "Auki harbor and coastal community along the Malaita lagoon in the Solomon Islands",
    eager: false
  },
  {
    src: "/images/real-honiara-team.webp?v=8",
    alt: "Solomon Rise & Care Association Honiara operations team at the Ace Compound office",
    eager: false
  }
];

/**
 * Minimalist 10-figure silhouette graphic (7 Ocean Blue, 3 warm neutral gray)
 * illustrating 68.7% informal/vulnerable livelihoods (World Bank / ILOSTAT, 2025).
 */
function SevenInTenGraphic() {
  const figures = Array.from({ length: 10 }, (_, idx) => idx);
  return (
    <div className="srca-card flex flex-col items-center justify-center rounded-2xl p-6 sm:p-8">
      <svg
        viewBox="0 0 320 152"
        className="w-full max-w-sm lg:max-w-md xl:max-w-lg h-auto"
        role="img"
        aria-label="Seven out of ten silhouettes highlighted in blue representing 68.7 percent of Solomon Islands workers in informal or subsistence livelihoods"
      >
        {figures.map((idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const x = 32 + col * 64;
          const y = 16 + row * 70;
          const active = idx < 7;
          const fill = active ? "#0F4477" : "#D6CFC2";
          return (
            <g key={idx} transform={`translate(${x}, ${y})`}>
              <g
                className="srca-fig-reveal"
                style={{ "--fig-d": `${idx * 45}ms` } as CSSProperties}
              >
                <circle cx="0" cy="0" r="8.5" fill={fill} />
                <path
                  d="M -11 16 C -11 11.5, -6 10, 0 10 C 6 10, 11 11.5, 11 16 L 13 33 L 8 33 L 7 49 L -7 49 L -8 33 L -13 33 Z"
                  fill={fill}
                />
              </g>
            </g>
          );
        })}
      </svg>
      <p className="mt-4 text-center text-xs text-[#4E5D6C]">
        World Bank / ILOSTAT (2025)
      </p>
    </div>
  );
}

/**
 * Clean monochrome Ocean Blue bar chart plotting the percentage-point gap
 * between global internet access and Solomon Islands access (2019-2024).
 */
function DigitalDivideChart() {
  const maxPts = 50;
  const barColors = [
    "bg-[#8EB2D6]",
    "bg-[#4E84BA]",
    "bg-[#24609B]",
    "bg-[#1A5188]",
    "bg-[#134B80]",
    "bg-[#0F4477]"
  ];

  return (
    <div className="srca-card rounded-2xl p-4 sm:p-6">
      <div className="relative pt-6">
        {/* Horizontal dashed reference lines (0, 25, 50 pts) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between"
          aria-hidden="true"
        >
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#4E5D6C]">50 pts</span>
            <div className="flex-1 border-t border-dashed border-[#E4DDD0]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#4E5D6C]">25 pts</span>
            <div className="flex-1 border-t border-dashed border-[#E4DDD0]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#4E5D6C]">0 pts</span>
            <div className="flex-1 border-t border-[#E4DDD0]" />
          </div>
        </div>

        <div className="relative ml-12 grid grid-cols-6 items-end gap-2.5 sm:gap-4 xl:gap-6 h-52 xl:h-64">
          {DIGITAL_GAP_SERIES.map((point, idx) => {
            const heightPct = Math.round((point.gapPts / maxPts) * 100);
            return (
              <div key={point.year} className="flex flex-col items-center justify-end h-full">
                <span className="mb-1.5 text-[11px] sm:text-xs font-semibold tabular-nums text-[#0F4477]">
                  {point.gapPts.toFixed(0)} pts
                </span>
                <div
                  role="img"
                  className={`srca-bar-reveal w-full max-w-[44px] xl:max-w-[56px] rounded-t-md ${barColors[idx % barColors.length]}`}
                  style={{
                    height: `${heightPct}%`,
                    "--bar-d": `${idx * 65}ms`
                  } as CSSProperties}
                  aria-label={`${point.year}: ${point.gapPts} percentage points behind global average (${point.slbPct}% vs ${point.worldPct}%)`}
                />
              </div>
            );
          })}
        </div>

        <div className="ml-12 mt-2 grid grid-cols-6 gap-2.5 sm:gap-4 xl:gap-6 text-center">
          {DIGITAL_GAP_SERIES.map((point) => (
            <span key={point.year} className="text-xs font-medium tabular-nums text-[#4E5D6C]">
              {point.year}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-col items-center gap-1 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4477] tabular-nums">
          Global gap widened {NATIONAL_CONTEXT.gapIncreasePts} pts
        </p>
        <p className="text-[11px] text-[#4E5D6C]">
          World Bank / ITU (2019–2024)
        </p>
      </div>
    </div>
  );
}

export function HomePage() {
  const { metrics, fieldEntries, cmsPages } = usePrototype();
  const homeCms = cmsPages.find((p) => p.id === "CMS-HOME");
  const approvedStories = fieldEntries.filter(
    (e) => e.reviewStatus === "approved" && !e.consentWithdrawn && e.consentPersonName
  );
  const inDemoWalkthrough = isDemoWalkthroughFrame();
  const initialRef = useRef({
    peopleServed: inDemoWalkthrough ? 1602 : metrics.peopleServed,
    washPeopleServed: inDemoWalkthrough ? 450 : metrics.washPeopleServed,
    washStationsBuilt: inDemoWalkthrough ? 105 : metrics.washStationsBuilt
  });
  const [pulseLive, setPulseLive] = useState(false);

  const [slideIdx, setSlideIdx] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);

  const peopleDelta = Math.max(0, metrics.peopleServed - initialRef.current.peopleServed);
  const waterDelta = Math.max(0, metrics.washPeopleServed - initialRef.current.washPeopleServed);
  const washDelta = Math.max(0, metrics.washStationsBuilt - initialRef.current.washStationsBuilt);

  useEffect(() => {
    if (peopleDelta > 0 || waterDelta > 0 || washDelta > 0) {
      setPulseLive(true);
      const timer = window.setTimeout(() => setPulseLive(false), 3200);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [peopleDelta, waterDelta, washDelta]);

  // Gentle 7s photo cycle on the homepage hero
  useEffect(() => {
    if (inDemoWalkthrough || motionPaused) return undefined;
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [inDemoWalkthrough, motionPaused]);

  // Receding hero scroll progress (--hero-p 0..1)
  useEffect(() => {
    if (inDemoWalkthrough || typeof window === "undefined") return undefined;
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }

    let rafId = 0;
    const updateHeroProgress = () => {
      rafId = 0;
      const el = heroRef.current;
      if (!el) return;
      const h = el.offsetHeight || 720;
      const p = Math.max(0, Math.min(1, window.scrollY / h));
      el.style.setProperty("--hero-p", p.toFixed(3));
    };

    const onScroll = () => {
      if (!rafId && typeof window.requestAnimationFrame === "function") {
        rafId = window.requestAnimationFrame(updateHeroProgress);
      }
    };

    updateHeroProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [inDemoWalkthrough]);

  const defaultHeadline = "Help Communities Rise Across the Islands";
  const headlineText = homeCms?.publishedHeadline ?? defaultHeadline;
  const isDefaultHeadline = headlineText === defaultHeadline;

  return (
    <div className="bg-[#FAF7F0]">
      {/* Living Full-Bleed Hero with Layered Receding Scroll & Masked Typography */}
      <section
        ref={heroRef}
        className={`${
          inDemoWalkthrough ? "relative" : "sticky top-0"
        } z-0 flex min-h-[clamp(600px,88vh,900px)] items-center overflow-hidden bg-[#0B2844] ${
          motionPaused ? "srca-motion-paused" : ""
        }`}
      >
        {/* Background Photo Stack with Ken Burns Zoom */}
        <div
          className="absolute inset-0 transition-transform duration-150 ease-out will-change-transform"
          style={
            inDemoWalkthrough
              ? undefined
              : { transform: "scale(calc(1 - var(--hero-p, 0) * 0.035))" }
          }
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === slideIdx;
            return (
              <img
                key={slide.src}
                src={slide.src}
                srcSet={slide.srcSet}
                sizes="100vw"
                width={1440}
                height={810}
                loading={slide.eager ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={slide.eager ? "high" : undefined}
                alt={slide.alt}
                aria-hidden={!isActive}
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ${
                  isActive ? "opacity-100 srca-ken-burns" : "opacity-0"
                }`}
              />
            );
          })}
        </div>

        {/* Coastal Lagoon Scrim + Scroll Dimming Layer */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071B2F]/45 via-[#09243F]/72 to-[#071C33]/92"
          aria-hidden="true"
        />
        {!inDemoWalkthrough && (
          <div
            className="pointer-events-none absolute inset-0 bg-[#071B2E]"
            style={{ opacity: "calc(var(--hero-p, 0) * 0.45)" }}
            aria-hidden="true"
          />
        )}

        <div className="relative z-10 mx-auto w-full max-w-7xl 2xl:max-w-[90rem] px-4 pt-28 pb-24 sm:px-6 lg:px-8 xl:px-12 2xl:py-32">
          <div className="ml-auto max-w-xl xl:max-w-2xl text-left lg:text-right">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] xl:text-[4rem] 2xl:text-[4.25rem] leading-[1.08]">
              {isDefaultHeadline ? (
                <>
                  <span className="srca-hero-line-mask">
                    <span className="srca-hero-line" style={{ "--line-d": "0ms" } as CSSProperties}>
                      Help Communities Rise
                    </span>
                  </span>
                  <span className="srca-hero-line-mask">
                    <span className="srca-hero-line" style={{ "--line-d": "130ms" } as CSSProperties}>
                      Across the Islands
                    </span>
                  </span>
                </>
              ) : (
                <span className="srca-hero-line-mask">
                  <span className="srca-hero-line" style={{ "--line-d": "0ms" } as CSSProperties}>
                    {headlineText}
                  </span>
                </span>
              )}
            </h1>
            <p
              className="srca-hero-line mt-5 max-w-lg lg:ml-auto text-base leading-relaxed text-[#E2ECF5] sm:text-lg xl:text-xl"
              style={{ "--line-d": "240ms" } as CSSProperties}
            >
              {homeCms?.publishedSummary ??
                "School fees, clean water, safe homes, and local jobs across the Solomon Islands."}
            </p>
            <div
              className="srca-hero-line mt-8 flex flex-wrap items-center gap-3 lg:justify-end"
              style={{ "--line-d": "330ms" } as CSSProperties}
            >
              <Link
                to="/get-involved"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#E5B93C] px-8 py-3 text-sm font-semibold text-[#0B2844] shadow-sm hover:bg-[#F0C853] transition-colors"
              >
                Get Involved
              </Link>
              <Link
                to="/work"
                className="inline-flex min-h-[44px] items-center rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/20 transition-colors"
              >
                Our Work
              </Link>
            </div>
          </div>
        </div>

        {/* Hero Bottom Bar: Center Impact Anchor + Slide Progress & Accessible Motion Toggle */}
        <div className="absolute inset-x-0 bottom-5 sm:bottom-6 z-10 mx-auto flex max-w-7xl 2xl:max-w-[90rem] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="hidden sm:flex w-32" aria-hidden="true" />

          <a
            href="#impact-summary"
            className="sm:mx-auto flex flex-col items-center gap-1 text-[11px] font-medium uppercase tracking-[0.18em] text-white/85 hover:text-white transition-colors"
          >
            <span>See our impact</span>
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </a>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="hidden sm:flex items-center gap-1.5" aria-label="Hero photo indicators">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Show hero photo ${idx + 1}`}
                  aria-current={idx === slideIdx ? "true" : undefined}
                  className="relative h-1.5 w-7 overflow-hidden rounded-full bg-white/25 cursor-pointer"
                >
                  {idx === slideIdx && (
                    <span
                      key={`${slideIdx}-${motionPaused ? "p" : "r"}`}
                      className="srca-hero-progress block h-full w-full rounded-full bg-[#E5B93C]"
                    />
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setMotionPaused((v) => !v)}
              aria-pressed={motionPaused}
              aria-label={motionPaused ? "Play hero motion" : "Pause hero motion"}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/25 bg-[#0B2844]/75 px-3 py-1 text-[11px] font-semibold text-white/90 hover:bg-[#0B2844] transition-colors cursor-pointer"
            >
              {motionPaused ? (
                <>
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3 w-3" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Rising Warm Coastal Sheet Gliding Over Pinned Hero */}
      <div className="relative z-10 rounded-t-[1.75rem] sm:rounded-t-[2.25rem] bg-[#FAF7F0] shadow-[0_-18px_42px_-18px_rgba(7,27,46,0.45)]">
        {/* Clean 4-Column Live SRCA KPI Strip */}
        <section
          id="impact-summary"
          data-demo-target="impact-summary"
          className="scroll-mt-20 border-b border-[#E4DDD0] bg-[#FAF7F0] rounded-t-[1.75rem] sm:rounded-t-[2.25rem] py-14"
        >
          <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
            <div className="grid grid-cols-2 gap-6 xl:gap-10 sm:grid-cols-4 text-center">
              <div
                data-demo-target="kpi-people-helped"
                className={`rounded-2xl px-3 py-3 transition-all duration-500 ${
                  peopleDelta > 0
                    ? pulseLive
                      ? "bg-[#E8F4EE] ring-2 ring-[#175C3E] scale-[1.03]"
                      : "bg-[#E8F4EE]/75 ring-1 ring-[#175C3E]/40"
                    : ""
                }`}
              >
                <p className="text-4xl font-bold font-serif-display tabular-nums text-[#0F4477] sm:text-5xl xl:text-6xl">
                  <CountUpNumber value={metrics.peopleServed} />
                </p>
                <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                  Total People Helped
                </p>
                {peopleDelta > 0 && (
                  <p className="mt-1.5 inline-flex rounded-full bg-[#175C3E] px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                    +{peopleDelta} newly approved
                  </p>
                )}
              </div>
              <div data-demo-target="kpi-students" className="rounded-2xl px-3 py-3">
                <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl xl:text-6xl">
                  <CountUpNumber value={metrics.childrenInSchool} />
                </p>
                <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                  Students Kept in School
                </p>
              </div>
              <div
                data-demo-target="kpi-clean-water"
                className={`rounded-2xl px-3 py-3 transition-all duration-500 ${
                  waterDelta > 0
                    ? pulseLive
                      ? "bg-[#E8F4EE] ring-2 ring-[#175C3E] scale-[1.03]"
                      : "bg-[#E8F4EE]/75 ring-1 ring-[#175C3E]/40"
                    : ""
                }`}
              >
                <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl xl:text-6xl">
                  <CountUpNumber value={metrics.washPeopleServed} suffix="+" />
                </p>
                <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                  People with Clean Water
                </p>
                {waterDelta > 0 && (
                  <p className="mt-1.5 inline-flex rounded-full bg-[#175C3E] px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                    +{waterDelta} clean water
                  </p>
                )}
              </div>
              <div
                data-demo-target="kpi-wash-stations"
                className={`rounded-2xl px-3 py-3 transition-all duration-500 ${
                  washDelta > 0
                    ? pulseLive
                      ? "bg-[#E8F4EE] ring-2 ring-[#175C3E] scale-[1.03]"
                      : "bg-[#E8F4EE]/75 ring-1 ring-[#175C3E]/40"
                    : ""
                }`}
              >
                <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl xl:text-6xl">
                  <CountUpNumber value={metrics.washStationsBuilt} />
                </p>
                <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                  WASH Stations Built
                </p>
                {washDelta > 0 && (
                  <p className="mt-1.5 inline-flex rounded-full bg-[#175C3E] px-2.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                    +{washDelta} station
                  </p>
                )}
              </div>
            </div>
            <p className="mt-8 text-center text-xs text-[#4E5D6C] tabular-nums">
              {metrics.asOfDate} SR&amp;C field-verified data · {metrics.localEmployees} local Honiara
              staff · {metrics.widowsAndMothersFed} widows &amp; mothers fed ·{" "}
              {metrics.microloansIssuedMin}+ microloans
            </p>
          </div>
        </section>

        {/* Alternating 50/50 Real-Data Narrative Band */}
        <section className="bg-white py-20 sm:py-28 border-b border-[#E4DDD0]">
          <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] space-y-24 px-4 sm:space-y-28 xl:space-y-32 sm:px-6 lg:px-8 xl:px-12">
            {/* Row 1: WHY IT MATTERS - Seven in Ten */}
            <Reveal className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
              <SevenInTenGraphic />
              <div className="max-w-lg xl:max-w-xl">
                <h2 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl xl:text-[2.625rem]">
                  Why It Matters
                </h2>
                <p className="mt-4 text-base xl:text-lg leading-relaxed text-[#4E5D6C]">
                  <strong className="font-semibold text-[#111820]">Seven in ten</strong> workers (
                  <strong className="font-semibold text-[#111820]">
                    {NATIONAL_CONTEXT.vulnerableEmploymentPct}%
                  </strong>
                  ) hold informal jobs and{" "}
                  <strong className="font-semibold text-[#111820]">
                    {NATIONAL_CONTEXT.belowPovertyLinePct}%
                  </strong>{" "}
                  live under $3.65/day. Roughly{" "}
                  <strong className="font-semibold text-[#111820]">
                    {NATIONAL_CONTEXT.annualYouthEnteringJobMarket.toLocaleString()} youth
                  </strong>{" "}
                  enter the workforce each year for only{" "}
                  {NATIONAL_CONTEXT.annualFormalJobsCreated.toLocaleString()} formal jobs.
                </p>
                <div className="mt-7">
                  <Link
                    to="/work"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                  >
                    Our Work
                  </Link>
                </div>
              </div>
            </Reveal>

            {/* Row 2: THE DIGITAL DIVIDE - Falling Further Behind Online */}
            <Reveal className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
              <div className="max-w-lg xl:max-w-xl order-2 lg:order-1">
                <h2 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl xl:text-[2.625rem]">
                  The Digital Divide
                </h2>
                <p className="mt-4 text-base xl:text-lg leading-relaxed text-[#4E5D6C]">
                  <strong className="font-semibold text-[#111820]">
                    Falling further behind online.
                  </strong>{" "}
                  Only{" "}
                  <strong className="font-semibold text-[#111820]">
                    {NATIONAL_CONTEXT.gridConnectedPct}%
                  </strong>{" "}
                  of homes have grid power, and {NATIONAL_CONTEXT.offlinePct2024}% of residents
                  remain offline.
                </p>
                <div className="mt-6 flex items-baseline gap-3">
                  <span className="text-5xl sm:text-6xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                    {NATIONAL_CONTEXT.offlineCount2024Label}
                  </span>
                  <span className="text-sm text-[#4E5D6C]">offline in 2024</span>
                </div>
                <div className="mt-7">
                  <Link
                    to="/work/education"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                  >
                    Explore education
                  </Link>
                </div>
              </div>

              <div className="order-1 lg:order-2">
                <DigitalDivideChart />
              </div>
            </Reveal>

            {/* Row 3: WHERE WE WORK - Four Provinces. One Local Team. */}
            <Reveal className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
              <div>
                <SolomonIslandsMap entries={fieldEntries} variant="minimal" />
              </div>

              <div className="max-w-lg xl:max-w-xl">
                <h2 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl xl:text-[2.625rem]">
                  Where We Work
                </h2>
                <p className="mt-4 text-base xl:text-lg leading-relaxed text-[#4E5D6C]">
                  <strong className="font-semibold text-[#111820]">
                    Honiara hub &amp; outer islands.
                  </strong>{" "}
                  From Honiara, {metrics.localEmployees} local staff partner with Church leaders and
                  Relief Society teams across Guadalcanal and Makira.
                </p>
                <div className="mt-7">
                  <Link
                    to="/impact-map"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                  >
                    See Our Locations
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Evidence-Backed Support Stewardship & Photo-Led Pillars + Consented Field Spotlight */}
        <section className="border-b border-[#E4DDD0] bg-[#F2ECE0] py-20 sm:py-24">
          <SupportStewardshipSection entries={approvedStories} />
        </section>

        {/* Free Advocacy: Share SRCA's Work */}
        <ShareMessageBand variant="section" />

        {/* Signature Tinted Bottom CTA Band on Warm Ivory Canvas */}
        <section className="bg-[#FAF7F0] py-14 sm:py-16">
          <Reveal className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
            <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#CDDCEB] bg-[#E9F0F6] p-8 sm:p-10 sm:flex-row sm:items-center shadow-xs">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-[#111820] xl:text-4xl">
                  Build alongside us.
                </h2>
                <p className="mt-2 text-base text-[#4E5D6C]">
                  Give, mentor a pilot, or join a university project.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/get-involved"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-[#0F4477] px-7 py-3 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                >
                  Get Involved
                </Link>
                <Link
                  to="/university-board"
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[#B9CDE1] bg-white px-6 py-3 text-sm font-medium text-[#111820] hover:bg-[#FAF7F0] transition-colors"
                >
                  University Board
                </Link>
                <Link
                  to="/contact"
                  className="srca-link-underline ml-1 text-sm font-semibold text-[#0F4477]"
                >
                  <span>Contact team</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </div>
    </div>
  );
}
