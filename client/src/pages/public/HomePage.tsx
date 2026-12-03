import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Briefcase, Droplets, Heart, HeartHandshake } from "lucide-react";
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

const HERO_IMAGE_SRC = "/images/island-auki-malaita.webp";
const HERO_IMAGE_ALT =
  "Auki harbor, palm coastline, outrigger canoes, and mountain ridge in Malaita, Solomon Islands";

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
          const fill = active ? "#0D4F8B" : "#7A8B9C";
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
      <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-medium text-[#526273]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#0D4F8B]" aria-hidden="true" />
          Informal ({NATIONAL_CONTEXT.vulnerableEmploymentPct}%)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#7A8B9C]" aria-hidden="true" />
          Formal / Other (31.3%)
        </span>
        <span className="text-[#526273]/80">· World Bank / ILOSTAT (2025)</span>
      </div>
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
        <p className="font-bold text-[#0D4F8B] tabular-nums">
          +{NATIONAL_CONTEXT.gapIncreasePts} percentage-point gap vs. global internet average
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
      {/* 1. Bright Split-Blend Lagoon Blue Hero + Repeatable Woven Texture + Sand Wave Cutout */}
      <section className="srca-dark-surface relative flex min-h-[450px] sm:min-h-[500px] lg:min-h-[540px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#083868] via-[#0D4F8B] to-[#1262A8]">
        <PacificWeaveTexture
          fade="left"
          className="pointer-events-none absolute inset-0 z-[1] text-[#6BC5F8]/22"
        />

        {/* Mobile background image with high-contrast directional dark scrim (>= 7:1 contrast) */}
        <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden md:hidden">
          <img
            src={HERO_IMAGE_SRC}
            alt=""
            aria-hidden="true"
            width={1440}
            height={810}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="h-full w-full object-cover object-[center_45%]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#071D38]/92 via-[#08305E]/84 to-[#083868]/72"
            aria-hidden="true"
          />
        </div>

        {/* Desktop seamlessly masked right-aligned photograph (zero hard left seam) */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-[2] hidden md:block w-[64%] lg:w-[66%] overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.06) 10%, rgba(0,0,0,0.45) 26%, rgba(0,0,0,0.88) 44%, #000 62%)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.06) 10%, rgba(0,0,0,0.45) 26%, rgba(0,0,0,0.88) 44%, #000 62%)"
          }}
        >
          <img
            src={HERO_IMAGE_SRC}
            sizes="(min-width: 768px) 66vw, 100vw"
            width={1440}
            height={810}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            alt={HERO_IMAGE_ALT}
            className="h-full w-full object-cover object-[center_45%]"
          />
        </div>

        <div className="relative z-10 mx-auto my-auto w-full max-w-7xl 2xl:max-w-[90rem] px-4 pt-12 pb-10 sm:px-8 sm:pt-16 sm:pb-12 lg:px-14 lg:pt-20 lg:pb-14">
          <div className="max-w-2xl">
            <p className="srca-eyebrow text-[#F5C423]">
              <span>Solomon Rise &amp; Care</span>
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] leading-[1.12] text-balance">
              {isDefaultHeadline ? (
                <>
                  <span className="block sm:whitespace-nowrap">Help Communities Rise</span>
                  <span className="block sm:whitespace-nowrap">Across the Islands</span>
                </>
              ) : (
                headlineText
              )}
            </h1>
            <p className="mt-4 max-w-lg text-base sm:text-lg leading-relaxed text-white/95 text-balance">
              {homeCms?.publishedSummary ??
                "School fees, clean water, safe homes, and local jobs across the Solomon Islands."}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/donate"
                className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#F5C423] px-7 py-3 text-sm font-extrabold text-[#0E2A47] shadow-sm hover:bg-[#E5A910] transition-colors"
              >
                <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Donate</span>
              </Link>
              <Link
                to="/get-involved"
                className="inline-flex min-h-[48px] items-center rounded-full border-[1.5px] border-white px-7 py-3 text-sm font-bold text-white hover:bg-white hover:text-[#0E2A47] transition-colors"
              >
                Get Involved
              </Link>
            </div>
          </div>
        </div>

        <HeroWaveDivider accentColor="#136F4A" />
      </section>

      {/* Compact White Horizontal Impact Strip (Clean Roll-Up Numbers & Demo Targets) */}
      <section
        id="impact-summary"
        data-demo-target="impact-summary"
        className="scroll-mt-24 border-b border-[#E3E7EC] bg-white py-12 sm:py-14"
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
                {metrics.asOfDate} verified data · {metrics.localEmployees} staff ·{" "}
                {metrics.widowsAndMothersFed} widows fed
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

      {/* 1. Where We Work */}
      <section className="bg-[#F8F4E8] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
          <Reveal>
            <div className="srca-card grid items-center gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr]">
              <SolomonIslandsMap entries={fieldEntries} variant="minimal" />
              <div className="space-y-4">
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0E2A47]">
                  Where We Work
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#526273]">
                  <strong className="font-semibold text-[#162636]">
                    Honiara hub &amp; outer islands.
                  </strong>{" "}
                  {metrics.localEmployees} local Honiara staff serving Guadalcanal, Malaita, and
                  Makira with local leaders.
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

      {/* 2. Where Your Support Goes */}
      <section className="border-y border-[#E3E7EC] bg-white py-16 sm:py-20">
        <SupportStewardshipSection entries={approvedStories} />
      </section>

      {/* 3. Why It Matters & 4. The Digital Divide */}
      <section className="bg-[#F8F4E8] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] space-y-8 px-4 sm:px-6 lg:px-8 xl:px-12">
          {/* 3. Why It Matters */}
          <Reveal>
            <article className="srca-card grid items-center gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-2 lg:gap-12">
              <SevenInTenGraphic />
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0E2A47]">
                  Why It Matters
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#526273]">
                  <strong className="font-semibold text-[#162636]">Seven in ten</strong> workers (
                  <strong className="font-semibold text-[#162636]">
                    {NATIONAL_CONTEXT.vulnerableEmploymentPct}%
                  </strong>
                  ) work informally, {NATIONAL_CONTEXT.belowPovertyLinePct}% live under $3.65/day,
                  and {NATIONAL_CONTEXT.annualYouthEnteringJobMarket.toLocaleString()} youth enter
                  the job market each year for ~
                  {NATIONAL_CONTEXT.annualFormalJobsCreated.toLocaleString()} formal jobs.
                </p>
                <Link
                  to="/work"
                  className="group mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#0D4F8B] hover:underline"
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

          {/* 4. The Digital Divide */}
          <Reveal delay={1}>
            <article className="srca-card grid items-center gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-2 lg:gap-12">
              <div className="order-2 lg:order-1">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0E2A47]">
                    The Digital Divide
                  </h2>
                  <span className="text-3xl sm:text-4xl font-extrabold tabular-nums text-[#0D4F8B]">
                    {NATIONAL_CONTEXT.offlineCount2024Label}{" "}
                    <span className="text-xs font-semibold text-[#526273]">offline in 2024</span>
                  </span>
                </div>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#526273]">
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
                  className="group mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#0D4F8B] hover:underline"
                >
                  <span>Explore education</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
              <div className="order-1 lg:order-2">
                <DigitalDivideChart />
              </div>
            </article>
          </Reveal>
        </div>
      </section>

      {/* 5. Three Photo-Led Pillar Cards */}
      <section className="border-t border-[#E3E7EC] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="srca-eyebrow text-[#0D4F8B]">
              <span>Our Work</span>
            </p>
            <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-[#0E2A47] sm:text-4xl">
              Three Pillars of Local Self-Reliance
            </h2>
            <p className="mt-2 text-base text-[#526273]">
              Local staff leading education, clean water, and paid work.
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
                        loading="lazy"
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

                      <div className="relative z-10 mt-auto pt-3">
                        <Link
                          to={item.to}
                          className={`inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold ${item.accentText} group-hover:underline`}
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
                to="/donate"
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#F5C423] px-7 py-3 text-sm font-extrabold text-[#0E2A47] hover:bg-[#E5A910] transition-colors shadow-xs"
              >
                <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Donate Now</span>
              </Link>
              <Link
                to="/get-involved"
                className="group inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#136F4A] px-6 py-3 text-sm font-bold text-white hover:bg-[#0E5639] transition-colors shadow-2xs"
              >
                <span>Get Involved</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/university-board"
                className="inline-flex min-h-[48px] items-center rounded-full border border-[#C6DBC0] bg-white px-6 py-3 text-sm font-bold text-[#0E2A47] hover:bg-[#F8F4E8] transition-colors"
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
