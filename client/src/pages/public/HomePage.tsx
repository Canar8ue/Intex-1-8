import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { DIGITAL_GAP_SERIES, NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { SolomonIslandsMap } from "../../components/public/SolomonIslandsMap";
import { SupportStewardshipSection } from "../../components/public/SupportStewardshipSection";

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
        className="w-full max-w-sm h-auto"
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
        World Bank / ILOSTAT (2025) and WHO/UNICEF JMP (2024)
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
            <span className="w-10 text-right text-[11px] tabular-nums text-[#738291]">50 pts</span>
            <div className="flex-1 border-t border-dashed border-[#E2E8EE]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#738291]">25 pts</span>
            <div className="flex-1 border-t border-dashed border-[#E2E8EE]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-10 text-right text-[11px] tabular-nums text-[#738291]">0 pts</span>
            <div className="flex-1 border-t border-[#E2E8EE]" />
          </div>
        </div>

        <div className="relative ml-12 grid grid-cols-6 items-end gap-2.5 sm:gap-4 h-52">
          {DIGITAL_GAP_SERIES.map((point, idx) => {
            const heightPct = Math.round((point.gapPts / maxPts) * 100);
            return (
              <div key={point.year} className="flex flex-col items-center justify-end h-full">
                <span className="mb-1.5 text-[11px] sm:text-xs font-semibold tabular-nums text-[#0F4477]">
                  {point.gapPts.toFixed(0)} pts
                </span>
                <div
                  className={`w-full max-w-[44px] rounded-t-md transition-all ${barColors[idx % barColors.length]}`}
                  style={{ height: `${heightPct}%` }}
                  aria-label={`${point.year}: ${point.gapPts} percentage points behind global average (${point.slbPct}% vs ${point.worldPct}%)`}
                />
              </div>
            );
          })}
        </div>

        <div className="ml-12 mt-2 grid grid-cols-6 gap-2.5 sm:gap-4 text-center">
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
          World Bank / ITU World Development Indicators (2019-2024)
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

  const defaultHeadline = "Help Communities Rise Across the Islands";
  const headlineText = homeCms?.headline ?? defaultHeadline;
  const isDefaultHeadline = headlineText === defaultHeadline;

  return (
    <div>
      {/* Full-bleed Photo Hero with Right-Aligned Imperative CTA */}
      <section className="relative flex min-h-[86vh] items-center overflow-hidden bg-[#0A2540]">
        <img
          src="/images/hero-solomon-community.webp"
          srcSet="/images/hero-solomon-community-sm.webp 768w, /images/hero-solomon-community.webp 1280w"
          sizes="100vw"
          width={1280}
          height={714}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          alt="Solomon Islander instructor guiding learners on a laptop overlooking the coast in Honiara"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071B2F]/35 via-[#09243F]/68 to-[#071C33]/92"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="ml-auto max-w-lg text-left lg:text-right">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] leading-[1.08]">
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
            <p className="mt-5 text-base leading-relaxed text-[#E2ECF5] sm:text-lg">
              {homeCms?.summary ??
                "Uplifting families in the Solomon Islands with school fees, clean water, cyclone-safe homes, and steady local jobs."}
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
      <section id="impact-summary" className="scroll-mt-20 border-b border-[#E2E8EE] bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 text-center">
            <div>
              <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl">
                {metrics.childrenInSchool}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                Children Kept in School
              </p>
            </div>
            <div>
              <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl">
                {metrics.washStationsBuilt}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                WASH Stations Built
              </p>
            </div>
            <div>
              <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl">
                {metrics.localEmployees}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                Local Employees
              </p>
            </div>
            <div>
              <p className="text-4xl font-bold font-serif-display tabular-nums text-[#0F4477] sm:text-5xl">
                {metrics.widowsAndMothersFed}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                Widows &amp; Mothers Fed
              </p>
            </div>
          </div>
          <p className="mt-8 text-center text-xs text-[#4E5D6C] tabular-nums">
            Source: SR&amp;C program data (Nov 2026) · 450+ served with safe water ·{" "}
            {metrics.microloansIssuedMin}+ microloans issued · Live from {metrics.approvedCount}{" "}
            approved field records.
          </p>
        </div>
      </section>

      {/* Alternating 50/50 Real-Data Narrative Band */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl space-y-24 px-4 sm:space-y-28 sm:px-6 lg:px-8">
          {/* Row 1: WHY IT MATTERS - Seven in Ten */}
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <SevenInTenGraphic />
            <div className="max-w-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
                Why It Matters
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
                Seven in Ten
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
                Nearly <strong className="font-semibold text-[#111820]">7 in 10 workers</strong>{" "}
                ({NATIONAL_CONTEXT.vulnerableEmploymentPct}%) rely on informal or subsistence
                livelihoods, <strong className="font-semibold text-[#111820]">{NATIONAL_CONTEXT.belowPovertyLinePct}%</strong>{" "}
                live below $3.65/day, and{" "}
                <strong className="font-semibold text-[#111820]">
                  ~{NATIONAL_CONTEXT.annualYouthEnteringJobMarket.toLocaleString()} young Solomon Islanders
                </strong>{" "}
                enter the job market each year for only ~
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
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="max-w-lg order-2 lg:order-1">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
                The Digital Divide
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
                Falling Further Behind Online
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
                While global internet access climbed past 71% after 2019, only{" "}
                <strong className="font-semibold text-[#111820]">{NATIONAL_CONTEXT.gridConnectedPct}%</strong>{" "}
                of Solomon Islands households are connected to the power grid and{" "}
                {NATIONAL_CONTEXT.offlinePct2024}% of residents remain offline.
              </p>
              <div className="mt-6 flex items-baseline gap-3">
                <span className="text-5xl sm:text-6xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                  {NATIONAL_CONTEXT.offlineCount2024Label}
                </span>
                <span className="text-sm text-[#4E5D6C]">
                  Solomon Islanders without internet access in 2024
                </span>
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
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <SolomonIslandsMap entries={fieldEntries} variant="minimal" />
            </div>

            <div className="max-w-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#175C3E]">
                Where We Work
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
                Honiara Hub &amp; Outer Islands.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
                Based in Honiara with {metrics.localEmployees} local employees, SRCA works with
                local Church leaders and Relief Society sisters to deliver school fees, 105
                clean-water WASH stations, cyclone-safe home repairs, and new pilots expanding toward
                Makira Province.
              </p>
              <p className="mt-4 text-sm font-medium text-[#111820] tabular-nums">
                {metrics.childrenInSchool} students · {metrics.washStationsBuilt} WASH stations ·{" "}
                {metrics.localEmployees} local staff · {metrics.microloansIssuedMin}+ microloans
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

      {/* Signature Tinted Bottom CTA Band */}
      <section className="border-b border-[#D2E0EE] bg-[#E8F0F8] py-16">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[#111820]">
              Ready to build alongside us?
            </h2>
            <p className="mt-2 text-base text-[#4E5D6C]">
              Partner as a donor, institutional funder, university team, or business mentor.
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
