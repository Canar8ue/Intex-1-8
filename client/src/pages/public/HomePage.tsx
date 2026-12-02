import { type CSSProperties, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Briefcase, Droplets, HeartHandshake, Pause, Play } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { DIGITAL_GAP_SERIES, NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { SolomonIslandsMap } from "../../components/public/SolomonIslandsMap";
import { SupportStewardshipSection } from "../../components/public/SupportStewardshipSection";
import { ShareMessageBand } from "../../components/public/ShareMessageBand";
import {
  HeroWaveDivider,
  PacificWeaveTexture,
  Reveal,
  RollingNumber
} from "../../components/ui/MotionPrimitives";
import { isDemoWalkthroughFrame } from "../../lib/demoWalkthroughBridge";

const HERO_SLIDES = [
  {
    src: "/images/island-auki-malaita.webp",
    alt: "Auki harbor, palm coastline, outrigger canoes, and mountain ridge in Malaita, Solomon Islands",
    objectPosition: "object-[center_45%]",
    eager: true
  },
  {
    src: "/images/hero-solomon-community.webp?v=8",
    srcSet: "/images/hero-solomon-community-sm.webp?v=8 768w, /images/hero-solomon-community.webp?v=8 1440w",
    alt: "Coastal village jetty, palms, and calm lagoon in the Solomon Islands",
    objectPosition: "object-center",
    eager: false
  },
  {
    src: "/images/island-ulawa-makira.webp",
    alt: "Coastal village shoreline and turquoise lagoon on Ulawa Island in Makira, Solomon Islands",
    objectPosition: "object-[center_42%]",
    eager: false
  }
];

/**
 * Minimalist 10-figure silhouette graphic (7 Lagoon Blue, 3 warm neutral gray)
 * illustrating 68.7% informal/vulnerable livelihoods (World Bank / ILOSTAT, 2025).
 */
function SevenInTenGraphic() {
  const figures = Array.from({ length: 10 }, (_, idx) => idx);
  return (
    <div className="rounded-xl bg-[#F8F4E8] p-5 sm:p-6 flex flex-col items-center justify-center border border-[#E3E7EC]">
      <svg
        viewBox="0 0 320 152"
        className="w-full max-w-xs sm:max-w-sm h-auto"
        role="img"
        aria-label="Seven out of ten silhouettes highlighted in blue representing 68.7 percent of Solomon Islands workers in informal or subsistence livelihoods"
      >
        {figures.map((idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const x = 32 + col * 64;
          const y = 16 + row * 70;
          const active = idx < 7;
          const fill = active ? "#0D4F8B" : "#CBD2DA";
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
      <p className="mt-3 text-center text-xs text-[#526273]">
        World Bank / ILOSTAT (2025)
      </p>
    </div>
  );
}

/**
 * Clean monochrome Lagoon Blue bar chart plotting the percentage-point gap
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
    "bg-[#0D4F8B]"
  ];

  return (
    <div className="rounded-xl bg-[#F8F4E8] p-4 sm:p-5 border border-[#E3E7EC]">
      <div className="relative pt-4">
        <div
          className="pointer-events-none absolute inset-x-0 top-4 bottom-7 flex flex-col justify-between"
          aria-hidden="true"
        >
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#526273]">50 pts</span>
            <div className="flex-1 border-t border-dashed border-[#D8DFE6]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#526273]">25 pts</span>
            <div className="flex-1 border-t border-dashed border-[#D8DFE6]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#526273]">0 pts</span>
            <div className="flex-1 border-t border-[#D8DFE6]" />
          </div>
        </div>

        <div className="relative ml-12 grid grid-cols-6 items-end gap-2 sm:gap-3 h-44">
          {DIGITAL_GAP_SERIES.map((point, idx) => {
            const heightPct = Math.round((point.gapPts / maxPts) * 100);
            return (
              <div key={point.year} className="flex flex-col items-center justify-end h-full">
                <span className="mb-1 text-[11px] font-semibold tabular-nums text-[#0D4F8B]">
                  {point.gapPts.toFixed(0)} pts
                </span>
                <div
                  role="img"
                  className={`srca-bar-reveal w-full max-w-[38px] rounded-t-md ${barColors[idx % barColors.length]}`}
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

        <div className="ml-12 mt-2 grid grid-cols-6 gap-2 sm:gap-3 text-center">
          {DIGITAL_GAP_SERIES.map((point) => (
            <span key={point.year} className="text-xs font-medium tabular-nums text-[#526273]">
              {point.year}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="font-bold uppercase tracking-[0.1em] text-[#0D4F8B] tabular-nums">
          Global gap widened {NATIONAL_CONTEXT.gapIncreasePts} pts
        </p>
        <p className="text-[11px] text-[#526273]">World Bank / ITU (2019–2024)</p>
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

  const [slideIdx, setSlideIdx] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);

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

  const defaultHeadline = "Help Communities Rise Across the Islands";
  const headlineText = homeCms?.publishedHeadline ?? defaultHeadline;
  const isDefaultHeadline = headlineText === defaultHeadline;

  const pillars = [
    {
      metric: `${metrics.childrenInSchool} Students`,
      title: "Education",
      topBorder: "border-t-[#0D4F8B]",
      accentText: "text-[#0D4F8B]",
      iconBg: "bg-[#E8F2FC] text-[#0D4F8B]",
      icon: BookOpen,
      image: "/images/pillar-education.webp?v=8",
      imageAlt: "Solomon Islands uniformed school students with local teachers and SRCA co-founders",
      outcome: "Fees, uniforms, books, and BYU Pathway mentoring (Nursery–Form 7).",
      cta: "Explore education",
      to: "/work/education"
    },
    {
      metric: `${metrics.washStationsBuilt} Stations`,
      title: "Water & Homes",
      topBorder: "border-t-[#B97810]",
      accentText: "text-[#8A5A00]",
      iconBg: "bg-[#FFF8E6] text-[#8A5A00]",
      icon: Droplets,
      image: "/images/real-wash-station.webp?v=8",
      imageAlt: "Solomon Islander women beside a newly installed rainwater tank and concrete wash sink",
      outcome: `Home WASH stations for ${metrics.washPeopleServed}+ people, storm repairs, and food for ${metrics.widowsAndMothersFed} widows.`,
      cta: "Explore water & homes",
      to: "/work/basic-human-needs"
    },
    {
      metric: `${metrics.localEmployees} Staff`,
      title: "Local Jobs",
      topBorder: "border-t-[#136F4A]",
      accentText: "text-[#136F4A]",
      iconBg: "bg-[#EBF4E7] text-[#136F4A]",
      icon: Briefcase,
      image: "/images/real-construction-crew.webp?v=8",
      imageAlt: "SR&C Honiara construction crew standing beside a completed WASH facility",
      outcome:
        "Jobs first, then businesses: local crews plus Café, Farming, and Makira pilots.",
      cta: "Explore business pilots",
      to: "/businesses"
    }
  ];

  return (
    <div className="bg-[#F8F4E8]">
      {/* 1. Bright Seamless Split-Blend Lagoon Blue Hero + Repeatable Woven Texture + Sand Wave */}
      <section
        className={`relative flex min-h-[450px] sm:min-h-[500px] lg:min-h-[540px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#083868] via-[#0D4F8B] to-[#1262A8] ${
          motionPaused ? "srca-motion-paused" : ""
        }`}
      >
        <PacificWeaveTexture
          fade="left"
          className="pointer-events-none absolute inset-0 z-[1] text-[#6BC5F8]/22"
        />

        {/* Mobile background image stack with dark-Lagoon readability scrim */}
        <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden md:hidden">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === slideIdx;
            return (
              <img
                key={`mobile-${slide.src}`}
                src={slide.src}
                srcSet={slide.srcSet}
                sizes="100vw"
                width={1440}
                height={810}
                loading={slide.eager ? "eager" : "lazy"}
                decoding="async"
                alt=""
                aria-hidden="true"
                className={`absolute inset-0 h-full w-full object-cover ${slide.objectPosition} transition-opacity duration-1000 ${
                  isActive ? "opacity-100 srca-ken-burns" : "opacity-0"
                }`}
              />
            );
          })}
          <div className="absolute inset-0 bg-[#083868]/74" aria-hidden="true" />
        </div>

        {/* Desktop seamlessly masked right-aligned photography stack (zero hard left seam) */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-[2] hidden md:block w-[64%] lg:w-[66%] overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.06) 10%, rgba(0,0,0,0.45) 26%, rgba(0,0,0,0.88) 44%, #000 62%)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.06) 10%, rgba(0,0,0,0.45) 26%, rgba(0,0,0,0.88) 44%, #000 62%)"
          }}
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === slideIdx;
            return (
              <img
                key={slide.src}
                src={slide.src}
                srcSet={slide.srcSet}
                sizes="(min-width: 768px) 66vw, 100vw"
                width={1440}
                height={810}
                loading={slide.eager ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={slide.eager ? "high" : undefined}
                alt={slide.alt}
                aria-hidden={!isActive}
                className={`absolute inset-0 h-full w-full object-cover ${slide.objectPosition} transition-opacity duration-1000 ${
                  isActive ? "opacity-100 srca-ken-burns" : "opacity-0"
                }`}
              />
            );
          })}
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl 2xl:max-w-[90rem] px-4 pt-12 pb-10 sm:px-8 sm:pt-16 sm:pb-12 lg:px-14 lg:pt-20 lg:pb-14">
          <div className="max-w-xl">
            <p className="srca-eyebrow text-[#F5C423]">
              <span>Solomon Rise &amp; Care</span>
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] leading-[1.08]">
              {isDefaultHeadline ? (
                <>
                  <span className="srca-hero-line-mask">
                    <span className="srca-hero-line" style={{ "--line-d": "0ms" } as CSSProperties}>
                      Help Communities Rise
                    </span>
                  </span>
                  <span className="srca-hero-line-mask">
                    <span className="srca-hero-line" style={{ "--line-d": "110ms" } as CSSProperties}>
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
              className="srca-hero-line mt-4 max-w-lg text-base sm:text-lg leading-relaxed text-white/92"
              style={{ "--line-d": "200ms" } as CSSProperties}
            >
              {homeCms?.publishedSummary ??
                "School fees, clean water, safe homes, and local jobs across the Solomon Islands."}
            </p>
            <div
              className="srca-hero-line mt-7 flex flex-wrap items-center gap-3"
              style={{ "--line-d": "280ms" } as CSSProperties}
            >
              <Link
                to="/get-involved"
                className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#F5C423] px-7 py-3 text-sm font-extrabold text-[#0E2A47] shadow-sm hover:bg-[#E5A910] transition-colors"
              >
                <span>Get Involved</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                to="/work"
                className="inline-flex min-h-[48px] items-center rounded-full border-[1.5px] border-white px-7 py-3 text-sm font-bold text-white hover:bg-white hover:text-[#0E2A47] transition-colors"
              >
                Our Work
              </Link>
            </div>

            {/* Discreet Slide Progress & Motion Pause Toggle neatly below CTA buttons */}
            <div className="mt-8 flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-label="Hero photo indicators">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.src}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Show hero photo ${idx + 1}`}
                    aria-current={idx === slideIdx ? "true" : undefined}
                    className="relative h-1.5 w-7 overflow-hidden rounded-full bg-white/30 cursor-pointer"
                  >
                    {idx === slideIdx && (
                      <span
                        key={`${slideIdx}-${motionPaused ? "p" : "r"}`}
                        className="srca-hero-progress block h-full w-full rounded-full bg-[#F5C423]"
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
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-white/25 bg-[#083868]/65 px-3 py-1 text-[11px] font-semibold text-white/90 hover:bg-[#083868] transition-colors cursor-pointer"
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
        </div>

        <HeroWaveDivider accentColor="#136F4A" />
      </section>

      {/* 2. Three Photo-Led Pillar Cards Immediately Below Hero Wave */}
      <section className="bg-[#F8F4E8] pt-4 pb-16 sm:pb-20">
        <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="srca-eyebrow text-[#0D4F8B]">
              <span>Our Work</span>
            </p>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0E2A47] sm:text-4xl">
              Three pillars. One purpose.
            </h2>
            <p className="mt-2.5 text-base text-[#526273]">
              Local Solomon Islands staff leading practical education, clean water, and paid work pathways.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-6 lg:gap-8 md:grid-cols-3">
            {pillars.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx === 1 ? 1 : idx === 2 ? 2 : 0}>
                  <article className="srca-pillar-card srca-card-hover group flex h-full flex-col overflow-hidden">
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8F2FC]">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        width={800}
                        height={600}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.035]"
                      />
                    </div>

                    <div
                      className={`relative flex flex-1 flex-col border-t-4 bg-white p-6 xl:p-7 ${item.topBorder}`}
                    >
                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${item.iconBg}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className={`text-sm font-extrabold tabular-nums ${item.accentText}`}>
                          {item.metric}
                        </span>
                      </div>

                      <h3 className="relative z-10 mt-4 text-xl font-extrabold text-[#0E2A47]">
                        {item.title}
                      </h3>
                      <p className="relative z-10 mt-2 text-sm leading-relaxed text-[#526273]">
                        {item.outcome}
                      </p>

                      <div className="relative z-10 mt-auto pt-5">
                        <Link
                          to={item.to}
                          className={`inline-flex items-center gap-1.5 text-sm font-bold ${item.accentText} group-hover:underline`}
                        >
                          <span>{item.cta}</span>
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Compact White Horizontal Impact Strip (Clean Roll-Up Numbers & Demo Targets) */}
      <section
        id="impact-summary"
        data-demo-target="impact-summary"
        className="scroll-mt-24 border-y border-[#E3E7EC] bg-white py-12 sm:py-14"
      >
        <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_2.2fr_auto]">
            <div>
              <p className="srca-eyebrow text-[#0D4F8B]">
                <span>Our Impact</span>
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0E2A47]">
                Making a difference, together.
              </h2>
              <p className="mt-1.5 text-sm text-[#526273]">
                {metrics.asOfDate} SR&amp;C field-verified data · {metrics.localEmployees} local Honiara
                staff · {metrics.widowsAndMothersFed} widows &amp; mothers fed ·{" "}
                {metrics.microloansIssuedMin}+ microloans
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-[#E3E7EC] text-center">
              <div data-demo-target="kpi-people-helped" className="rounded-xl px-3 py-2">
                <p className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#0D4F8B]">
                  <RollingNumber value={metrics.peopleServed} />
                </p>
                <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#526273]">
                  Total People Helped
                </p>
              </div>

              <div data-demo-target="kpi-students" className="rounded-xl px-3 py-2">
                <p className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#0E2A47]">
                  <RollingNumber value={metrics.childrenInSchool} />
                </p>
                <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#526273]">
                  Students Kept in School
                </p>
              </div>

              <div data-demo-target="kpi-clean-water" className="rounded-xl px-3 py-2">
                <p className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#136F4A]">
                  <RollingNumber value={metrics.washPeopleServed} suffix="+" />
                </p>
                <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#526273]">
                  People with Clean Water
                </p>
              </div>

              <div data-demo-target="kpi-wash-stations" className="rounded-xl px-3 py-2">
                <p className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#8A5A00]">
                  <RollingNumber value={metrics.washStationsBuilt} />
                </p>
                <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#526273]">
                  WASH Stations Built
                </p>
              </div>
            </div>

            <div className="flex lg:justify-end">
              <Link
                to="/impact-map"
                className="group inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#0D4F8B] px-5 py-3 text-sm font-bold text-white hover:bg-[#093B6A] transition-colors"
              >
                <span>Explore our impact</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Stewardship & Consented Field Spotlight */}
      <section className="bg-[#F8F4E8] py-16 sm:py-20">
        <SupportStewardshipSection entries={approvedStories} />
      </section>

      {/* 5. Compact Real-Data Context & Locations Map */}
      <section className="border-t border-[#E3E7EC] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] space-y-8 px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="grid gap-8 lg:grid-cols-2">
            <Reveal>
              <article className="srca-card flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7 space-y-5">
                <SevenInTenGraphic />
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-[#0E2A47]">
                    Why It Matters
                  </h2>
                  <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#526273]">
                    <strong className="font-semibold text-[#162636]">Seven in ten</strong> workers (
                    <strong className="font-semibold text-[#162636]">
                      {NATIONAL_CONTEXT.vulnerableEmploymentPct}%
                    </strong>
                    ) hold informal jobs and{" "}
                    <strong className="font-semibold text-[#162636]">
                      {NATIONAL_CONTEXT.belowPovertyLinePct}%
                    </strong>{" "}
                    live under $3.65/day. Roughly{" "}
                    <strong className="font-semibold text-[#162636]">
                      {NATIONAL_CONTEXT.annualYouthEnteringJobMarket.toLocaleString()} youth
                    </strong>{" "}
                    enter the workforce each year for only{" "}
                    {NATIONAL_CONTEXT.annualFormalJobsCreated.toLocaleString()} formal jobs.
                  </p>
                  <Link
                    to="/work"
                    className="group mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#0D4F8B] hover:underline"
                  >
                    <span>Explore our work</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            </Reveal>

            <Reveal delay={1}>
              <article className="srca-card flex h-full flex-col justify-between rounded-2xl p-6 sm:p-7 space-y-5">
                <DigitalDivideChart />
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <h2 className="text-2xl font-extrabold tracking-tight text-[#0E2A47]">
                      The Digital Divide
                    </h2>
                    <span className="text-3xl font-extrabold tabular-nums text-[#0D4F8B]">
                      {NATIONAL_CONTEXT.offlineCount2024Label}{" "}
                      <span className="text-xs font-semibold text-[#526273]">offline in 2024</span>
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#526273]">
                    <strong className="font-semibold text-[#162636]">
                      Falling further behind online.
                    </strong>{" "}
                    Only{" "}
                    <strong className="font-semibold text-[#162636]">
                      {NATIONAL_CONTEXT.gridConnectedPct}%
                    </strong>{" "}
                    of homes have grid power, and {NATIONAL_CONTEXT.offlinePct2024}% of residents
                    remain offline.
                  </p>
                  <Link
                    to="/work/education"
                    className="group mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#0D4F8B] hover:underline"
                  >
                    <span>Explore education</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            </Reveal>
          </div>

          {/* Horizontal Where We Work Map Card */}
          <Reveal>
            <div className="srca-card grid items-center gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr]">
              <SolomonIslandsMap entries={fieldEntries} variant="minimal" />
              <div className="space-y-4">
                <p className="srca-eyebrow text-[#136F4A]">
                  <span>Where We Work</span>
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0E2A47]">
                  Honiara hub &amp; outer islands.
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#526273]">
                  From Honiara, {metrics.localEmployees} local staff partner with Church leaders and
                  Relief Society teams across Guadalcanal, Malaita, and Makira.
                </p>
                <Link
                  to="/impact-map"
                  className="group inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0D4F8B] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#093B6A] transition-colors"
                >
                  <span>See Our Locations</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. Soft Palm-Green Closing Band with Repeatable Woven Texture & Dual-Wave Clearance */}
      <section className="relative overflow-hidden border-t border-[#D3E5CE] bg-[#EBF4E7] pt-16 pb-24">
        <PacificWeaveTexture
          fade="edges"
          className="pointer-events-none absolute inset-0 text-[#136F4A]/14"
        />

        <div className="relative z-10 mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#136F4A] shadow-xs">
              <HeartHandshake className="h-7 w-7" aria-hidden="true" />
            </div>
            <p className="srca-eyebrow mt-5 text-[#136F4A]">
              <span>Get Involved</span>
            </p>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0E2A47] sm:text-4xl">
              Build alongside us.
            </h2>
            <p className="mt-3 text-base text-[#526273]">
              Give, mentor a pilot, or join a university project.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/get-involved"
                className="group inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#136F4A] px-6 py-3 text-sm font-bold text-white hover:bg-[#0E5639] transition-colors shadow-2xs"
              >
                <span>Explore ways to get involved</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/university-board"
                className="inline-flex min-h-[48px] items-center rounded-xl border border-[#C6DBC0] bg-white px-6 py-3 text-sm font-bold text-[#0E2A47] hover:bg-[#F8F4E8] transition-colors"
              >
                University Board
              </Link>
            </div>
          </Reveal>

          <ShareMessageBand variant="card" />
        </div>
      </section>
    </div>
  );
}
