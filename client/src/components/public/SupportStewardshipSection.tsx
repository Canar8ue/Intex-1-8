import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { FieldEntry } from "../../data/mockSrcaData";
import { ORCHARD_CHARITIES_990PF } from "../../data/solomonStatsData";
import { KapkapCornerAccent, Reveal } from "../ui/MotionPrimitives";

interface SupportStewardshipSectionProps {
  entries: FieldEntry[];
}

const LATEST_FILING = ORCHARD_CHARITIES_990PF.filings[0]; // FY2024
const ADMIN_PCT = Number((100 - LATEST_FILING.directGrantPct).toFixed(1));

/**
 * Evidence-backed stewardship band anchored in verified IRS Form 990-PF filings
 * for primary funder Orchard Charities (EIN 87-1167341) and live approved SR&C
 * field data, visually separated from photo-led pillars and one consented spotlight.
 */
export function SupportStewardshipSection({ entries }: SupportStewardshipSectionProps) {
  const { metrics } = usePrototype();
  const spotlight = entries.find((e) => e.entryType === "story") ?? entries[0];

  const avenues = [
    {
      headline: `${metrics.childrenInSchool} Students`,
      pillar: "Education",
      pillarColor: "text-[#0F4477]",
      panelBg: "bg-[#EDF4FA]",
      accentColor: "text-[#0F4477]/18",
      image: "/images/pillar-education.webp?v=8",
      imageAlt: "Solomon Islands uniformed school students with local teachers and SRCA co-founders",
      outcome: "Fees, uniforms, books, and BYU Pathway mentoring (Nursery–Form 7).",
      cta: "Education",
      to: "/work/education"
    },
    {
      headline: `${metrics.washStationsBuilt} Stations`,
      pillar: "Water & Homes",
      pillarColor: "text-[#175C3E]",
      panelBg: "bg-[#ECF5F0]",
      accentColor: "text-[#175C3E]/18",
      image: "/images/real-wash-station.webp?v=8",
      imageAlt: "Solomon Islander women beside a newly installed rainwater tank and concrete wash sink",
      outcome: `Home WASH stations for ${metrics.washPeopleServed}+ people, storm repairs, and food for ${metrics.widowsAndMothersFed} widows.`,
      cta: "Water & homes",
      to: "/work/basic-human-needs"
    },
    {
      headline: `${metrics.localEmployees} Staff`,
      pillar: "Local Jobs",
      pillarColor: "text-[#946208]",
      panelBg: "bg-[#FBF5E8]",
      accentColor: "text-[#D49A22]/25",
      image: "/images/real-construction-crew.webp?v=8",
      imageAlt: "SR&C Honiara construction crew standing beside a completed WASH facility",
      outcome:
        "Jobs first, then businesses: local crews plus Café, Farming, and Makira pilots.",
      cta: "Business pilots",
      to: "/businesses"
    }
  ];

  return (
    <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
      {/* Sub-block 1: Where Your Support Goes (Verified IRS 990-PF + Photo-Led SR&C Program Avenues) */}
      <div>
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-3xl">
              <h2 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
                Where Your Support Goes
              </h2>
              <p className="mt-3 text-base text-[#4E5D6C]">
                Funded primarily by{" "}
                <strong className="font-semibold text-[#111820]">
                  {ORCHARD_CHARITIES_990PF.name}
                </strong>{" "}
                (EIN {ORCHARD_CHARITIES_990PF.ein}):{" "}
                <strong className="font-semibold text-[#111820]">
                  {LATEST_FILING.directGrantPct}%
                </strong>{" "}
                of {LATEST_FILING.taxYear} expenses went directly to grants (
                {ORCHARD_CHARITIES_990PF.threeYearSummary.directGrantPct}% three-year average).
              </p>
            </div>
            <Link
              to="/accountability"
              className="srca-link-underline shrink-0 text-sm font-semibold text-[#0F4477]"
            >
              <span>View IRS 990-PF</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Verified Two-Segment Primary Funder Disbursement Bar */}
          <div className="srca-card mt-7 rounded-2xl p-5 sm:p-6">
            <div
              className="flex h-3 w-full overflow-hidden rounded-full bg-[#E3DBD0]"
              role="img"
              aria-label={`Orchard Charities 2024 IRS Form 990-PF allocation: ${LATEST_FILING.directGrantPct} percent direct charitable grants and ${ADMIN_PCT} percent administrative and operating expenses`}
            >
              <div
                className="srca-bar-x-reveal bg-[#0F4477]"
                style={{ width: `${LATEST_FILING.directGrantPct}%` }}
                title={`Direct Charitable Grants: ${LATEST_FILING.directGrantPct}% ($${LATEST_FILING.grantsPaidUsd.toLocaleString()})`}
              />
              <div
                className="bg-[#D49A22]"
                style={{ width: `${ADMIN_PCT}%` }}
                title={`Admin & Operating: ${ADMIN_PCT}% ($${LATEST_FILING.adminOperatingUsd.toLocaleString()})`}
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#4E5D6C] tabular-nums">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0F4477]" aria-hidden="true" />
                  <span className="font-medium text-[#111820]">Direct Grants:</span>
                  <span className="font-semibold text-[#0F4477]">
                    {LATEST_FILING.directGrantPct}% (${LATEST_FILING.grantsPaidUsd.toLocaleString()})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D49A22]" aria-hidden="true" />
                  <span className="font-medium text-[#111820]">Admin:</span>
                  <span className="font-semibold text-[#946208]">
                    {ADMIN_PCT}% (${LATEST_FILING.adminOperatingUsd.toLocaleString()})
                  </span>
                </div>
              </div>
              <span className="text-[11px] text-[#4E5D6C]">
                2024 IRS 990-PF · Multi-cause foundation
              </span>
            </div>
          </div>
        </Reveal>

        {/* 3 Photo-Led SR&C Program Avenues */}
        <div className="mt-8 grid gap-6 xl:gap-8 md:grid-cols-3">
          {avenues.map((item, idx) => (
            <Reveal key={item.headline} delay={idx === 1 ? 1 : idx === 2 ? 2 : 0}>
              <article className="srca-card srca-card-hover group flex h-full flex-col overflow-hidden rounded-2xl">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E9F0F6]">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    width={800}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>

                <div
                  className={`relative flex flex-1 flex-col justify-between p-6 xl:p-7 ${item.panelBg}`}
                >
                  <KapkapCornerAccent
                    className={`pointer-events-none absolute right-4 bottom-4 h-9 w-9 ${item.accentColor}`}
                  />

                  <div className="relative z-10">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-2xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-3xl">
                        {item.headline}
                      </p>
                      <span
                        className={`text-xs font-semibold uppercase tracking-[0.14em] ${item.pillarColor}`}
                      >
                        {item.pillar}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#4E5D6C]">{item.outcome}</p>
                  </div>

                  <div className="relative z-10 mt-5 pt-4 border-t border-[#111820]/10">
                    <Link
                      to={item.to}
                      className="srca-link-underline text-sm font-semibold text-[#0F4477]"
                    >
                      <span>{item.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Sub-block 2: Single Real Field Team Spotlight (visually separated from macro stats) */}
      {spotlight && (
        <Reveal className="mt-14 pt-14 border-t border-[#D8CFC0]">
          <article className="srca-card group grid overflow-hidden rounded-2xl lg:grid-cols-[0.95fr_1.05fr]">
            {spotlight.photoUrl && (
              <div className="overflow-hidden bg-[#EBF2F9]">
                <img
                  src={spotlight.photoUrl}
                  alt={spotlight.photoAlt ?? spotlight.projectOrBusiness}
                  width={800}
                  height={598}
                  loading="lazy"
                  decoding="async"
                  className="h-64 w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] lg:h-full lg:max-h-[440px]"
                />
              </div>
            )}

            <div className="flex flex-col justify-between p-7 sm:p-10 xl:p-12">
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-[#111820] sm:text-3xl">
                  Field Spotlight
                </h3>
                <p className="mt-4 text-base xl:text-lg leading-relaxed text-[#4E5D6C]">
                  <strong className="font-semibold text-[#111820]">
                    {spotlight.consentPersonName ?? "SR&C Field Team"} —{" "}
                    {spotlight.projectOrBusiness} ({spotlight.siteName}, {spotlight.province}).
                  </strong>{" "}
                  {spotlight.note}
                </p>
              </div>

              <div className="mt-7 flex flex-col gap-3 border-t border-[#E4DDD0] pt-5 text-xs sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[#4E5D6C] tabular-nums">
                  Report {spotlight.id} · {spotlight.date}
                </span>
                <Link
                  to="/impact-map#field-reports"
                  className="srca-link-underline shrink-0 font-semibold text-[#0F4477]"
                >
                  <span>All {entries.length} field reports</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        </Reveal>
      )}
    </div>
  );
}
