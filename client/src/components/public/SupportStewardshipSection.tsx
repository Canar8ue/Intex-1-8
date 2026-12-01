import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FieldEntry } from "../../data/mockSrcaData";
import { ORCHARD_CHARITIES_990PF, SRCA_PROGRAM_BASELINE } from "../../data/solomonStatsData";

interface SupportStewardshipSectionProps {
  entries: FieldEntry[];
}

const LATEST_FILING = ORCHARD_CHARITIES_990PF.filings[0]; // FY2024
const ADMIN_PCT = Number((100 - LATEST_FILING.directGrantPct).toFixed(1));

const REAL_PROGRAM_AVENUES = [
  {
    headline: `${SRCA_PROGRAM_BASELINE.childrenInSchool} Students`,
    pillar: "Education",
    pillarColor: "text-[#0F4477]",
    outcome: "Fees, uniforms, books, and BYU Pathway mentoring (Nursery–Form 7).",
    cta: "Education",
    to: "/work/education"
  },
  {
    headline: `${SRCA_PROGRAM_BASELINE.washStationsBuilt} Stations`,
    pillar: "Water & Homes",
    pillarColor: "text-[#175C3E]",
    outcome: `Home WASH stations for ${SRCA_PROGRAM_BASELINE.washPeopleServedMin}+ people, storm repairs, and food for ${SRCA_PROGRAM_BASELINE.widowsAndMothersFed} widows.`,
    cta: "Water & homes",
    to: "/work/basic-human-needs"
  },
  {
    headline: `${SRCA_PROGRAM_BASELINE.localEmployees} Staff`,
    pillar: "Local Jobs",
    pillarColor: "text-[#0F4477]",
    outcome:
      "Jobs first, then businesses: local crews plus Café, Farming, and Makira pilots.",
    cta: "Business pilots",
    to: "/businesses"
  }
];

/**
 * Evidence-backed stewardship band anchored in verified IRS Form 990-PF filings
 * for primary funder Orchard Charities (EIN 87-1167341) and official Nov 2026 SR&C
 * program data, visually separated from one consented SR&C team spotlight.
 */
export function SupportStewardshipSection({ entries }: SupportStewardshipSectionProps) {
  const spotlight = entries.find((e) => e.entryType === "story") ?? entries[0];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      {/* Sub-block 1: Where Your Support Goes (Verified IRS 990-PF + Real SR&C Program Avenues) */}
      <div>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
              Stewardship
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
              Where Your Support Goes
            </h2>
            <p className="mt-3 text-base text-[#4E5D6C]">
              Funded primarily by{" "}
              <strong className="font-semibold text-[#111820]">
                {ORCHARD_CHARITIES_990PF.name}
              </strong>{" "}
              (EIN {ORCHARD_CHARITIES_990PF.ein}):{" "}
              <strong className="font-semibold text-[#0F4477]">
                {LATEST_FILING.directGrantPct}%
              </strong>{" "}
              of {LATEST_FILING.taxYear} expenses went directly to grants (
              {ORCHARD_CHARITIES_990PF.threeYearSummary.directGrantPct}% three-year average).
            </p>
          </div>
          <Link
            to="/accountability"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0F4477] hover:underline"
          >
            <span>View IRS 990-PF</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Verified Two-Segment Primary Funder Disbursement Bar */}
        <div className="mt-7 rounded-2xl border border-[#E2E8EE] bg-white p-5 sm:p-6">
          <div
            className="flex h-3 w-full overflow-hidden rounded-full bg-[#DCE6EF]"
            role="img"
            aria-label={`Orchard Charities 2024 IRS Form 990-PF allocation: ${LATEST_FILING.directGrantPct} percent direct charitable grants and ${ADMIN_PCT} percent administrative and operating expenses`}
          >
            <div
              className="bg-[#0F4477]"
              style={{ width: `${LATEST_FILING.directGrantPct}%` }}
              title={`Direct Charitable Grants: ${LATEST_FILING.directGrantPct}% ($${LATEST_FILING.grantsPaidUsd.toLocaleString()})`}
            />
            <div
              className="bg-[#C88A19]"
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
                <span className="h-2.5 w-2.5 rounded-full bg-[#C88A19]" aria-hidden="true" />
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

        {/* 3 Verified SR&C Program Avenues (No Invented Dollar Price Tags) */}
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {REAL_PROGRAM_AVENUES.map((item) => (
            <article
              key={item.headline}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8EE] bg-white p-6"
            >
              <div>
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

              <div className="mt-5 pt-4 border-t border-[#E2E8EE]">
                <Link
                  to={item.to}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4477] hover:underline"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Sub-block 2: Single Real Field Team Spotlight (visually separated from macro stats) */}
      {spotlight && (
        <div className="mt-14 pt-14 border-t border-[#E2E8EE]">
          <article className="grid overflow-hidden rounded-2xl border border-[#E2E8EE] bg-white lg:grid-cols-[0.95fr_1.05fr]">
            {spotlight.photoUrl && (
              <div className="bg-[#EBF2F9]">
                <img
                  src={spotlight.photoUrl}
                  alt={spotlight.photoAlt ?? spotlight.projectOrBusiness}
                  width={800}
                  height={598}
                  loading="lazy"
                  decoding="async"
                  className="h-64 w-full object-cover lg:h-full"
                />
              </div>
            )}

            <div className="flex flex-col justify-between p-7 sm:p-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#175C3E]">
                  Field Spotlight · {spotlight.siteName}, {spotlight.province}
                </p>
                <h3 className="mt-2.5 text-2xl font-bold tracking-tight text-[#111820] sm:text-3xl">
                  {spotlight.consentPersonName ?? "SR&C Field Team"} — {spotlight.projectOrBusiness}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">{spotlight.note}</p>
              </div>

              <div className="mt-7 flex flex-col gap-3 border-t border-[#E2E8EE] pt-5 text-xs sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[#4E5D6C] tabular-nums">
                  Report {spotlight.id} · {spotlight.date}
                </span>
                <Link
                  to="/impact-map#field-reports"
                  className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#0F4477] hover:underline"
                >
                  <span>All {entries.length} field reports</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
