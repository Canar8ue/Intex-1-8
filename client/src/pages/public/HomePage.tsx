import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { DIGITAL_GAP_SERIES, NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { SolomonIslandsMap } from "../../components/public/SolomonIslandsMap";
import { SupportStewardshipSection } from "../../components/public/SupportStewardshipSection";
import { ShareMessageBand } from "../../components/public/ShareMessageBand";
import { isDemoWalkthroughFrame } from "../../lib/demoWalkthroughBridge";

/**
 * Minimalist 10-figure silhouette graphic (7 Ocean Blue, 3 neutral gray)
 * illustrating 68.7% informal/vulnerable livelihoods (World Bank / ILOSTAT, 2025).
 */
function SevenInTenGraphic() {
  const figures = Array.from({ length: 10 }, (_, idx) => idx);
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-white p-6 sm:p-8">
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
    <div className="rounded-2xl bg-white p-4 sm:p-6">
      <div className="relative pt-6">
        {/* Horizontal dashed reference lines (0, 25, 50 pts) */}
        <div
          className="pointer-events-none absolute inset-x-0 top-6 bottom-8 flex flex-col justify-between"
          aria-hidden="true"
        >
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#4E5D6C]">50 pts</span>
            <div className="flex-1 border-t border-dashed border-[#E2E8EE]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#4E5D6C]">25 pts</span>
            <div className="flex-1 border-t border-dashed border-[#E2E8EE]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#4E5D6C]">0 pts</span>
            <div className="flex-1 border-t border-[#E2E8EE]" />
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
                  className={`w-full max-w-[44px] xl:max-w-[56px] rounded-t-md transition-all ${barColors[idx % barColors.length]}`}
                  style={{ height: `${heightPct}%` }}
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

  const defaultHeadline = "Help Communities Rise Across the Islands";
  const headlineText = homeCms?.publishedHeadline ?? defaultHeadline;
  const isDefaultHeadline = headlineText === defaultHeadline;

  return (
    <div>
      {/* Full-bleed Photo Hero with Right-Aligned Imperative CTA */}
      <section className="relative flex min-h-[clamp(560px,80vh,860px)] items-center overflow-hidden bg-[#0A2540]">
        <img
          src="/images/hero-solomon-community.webp?v=8"
          srcSet="/images/hero-solomon-community-sm.webp?v=8 768w, /images/hero-solomon-community.webp?v=8 1440w"
          sizes="100vw"
          width={1440}
          height={810}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          alt="Coastal village jetty, palms, and calm lagoon in the Solomon Islands"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071B2F]/35 via-[#09243F]/68 to-[#071C33]/92"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl 2xl:max-w-[90rem] px-4 py-20 sm:px-6 lg:px-8 xl:px-12 2xl:py-28">
          <div className="ml-auto max-w-xl xl:max-w-2xl text-left lg:text-right">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] xl:text-[4rem] 2xl:text-[4.25rem] leading-[1.06]">
              {isDefaultHeadline ? (
                <>
                  Help Communities Rise
                  <br />
                  Across the Islands
                </>
              ) : (
                headlineText
              )}
            </h1>
            <p className="mt-5 max-w-lg lg:ml-auto text-base leading-relaxed text-[#E2ECF5] sm:text-lg xl:text-xl">
              {homeCms?.publishedSummary ??
                "School fees, clean water, safe homes, and local jobs across the Solomon Islands."}
            </p>
            <div className="mt-8 flex lg:justify-end">
              <Link
                to="/get-involved"
                className="inline-flex items-center rounded-full bg-white px-8 py-3 text-sm font-semibold text-[#0F4477] shadow-xs hover:bg-[#EBF2F9] transition-colors"
              >
                Get Involved
              </Link>
            </div>
          </div>
        </div>

        <a
          href="#impact-summary"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-[11px] font-medium uppercase tracking-[0.18em] text-white/85 hover:text-white transition-colors"
        >
          <span>See our impact</span>
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </a>
      </section>

      {/* Clean 4-Column Live SRCA KPI Strip */}
      <section
        id="impact-summary"
        data-demo-target="impact-summary"
        className="scroll-mt-20 border-b border-[#E2E8EE] bg-white py-14"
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
                {metrics.peopleServed.toLocaleString()}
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
                {metrics.childrenInSchool}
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
                {metrics.washPeopleServed}+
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
                {metrics.washStationsBuilt}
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
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] space-y-24 px-4 sm:space-y-28 xl:space-y-32 sm:px-6 lg:px-8 xl:px-12">
          {/* Row 1: WHY IT MATTERS - Seven in Ten */}
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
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
                  className="inline-flex items-center rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                >
                  Our Work
                </Link>
              </div>
            </div>
          </div>

          {/* Row 2: THE DIGITAL DIVIDE - Falling Further Behind Online */}
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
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
                  className="inline-flex items-center rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                >
                  Explore education
                </Link>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <DigitalDivideChart />
            </div>
          </div>

          {/* Row 3: WHERE WE WORK - Four Provinces. One Local Team. */}
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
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
                  className="inline-flex items-center rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                >
                  See Our Locations
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Evidence-Backed Support Stewardship & Single Consented Field Spotlight */}
      <section className="border-y border-[#E2E8EE] bg-[#F7F9FB] py-20 sm:py-24">
        <SupportStewardshipSection entries={approvedStories} />
      </section>

      {/* Free Advocacy: Share SRCA's Work */}
      <ShareMessageBand variant="section" />

      {/* Signature Tinted Bottom CTA Band */}
      <section className="border-b border-[#D2E0EE] bg-[#E8F0F8] py-16">
        <div className="mx-auto flex max-w-7xl 2xl:max-w-[90rem] flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8 xl:px-12">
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
              className="rounded-full bg-[#0F4477] px-7 py-3 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
            >
              Get Involved
            </Link>
            <Link
              to="/university-board"
              className="rounded-full border border-[#B9CDE1] bg-white px-6 py-3 text-sm font-medium text-[#111820] hover:bg-[#F7F9FB] transition-colors"
            >
              University Board
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
