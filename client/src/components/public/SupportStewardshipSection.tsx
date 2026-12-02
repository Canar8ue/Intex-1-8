import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { FieldEntry } from "../../data/mockSrcaData";
import { ORCHARD_CHARITIES_990PF } from "../../data/solomonStatsData";
import { PacificWeaveTexture, Reveal } from "../ui/MotionPrimitives";

interface SupportStewardshipSectionProps {
  entries: FieldEntry[];
}

const LATEST_FILING = ORCHARD_CHARITIES_990PF.filings[0]; // FY2024
const ADMIN_PCT = Number((100 - LATEST_FILING.directGrantPct).toFixed(1));

/**
 * Asymmetric 2-card editorial spotlight & verified IRS Form 990-PF stewardship band:
 * left white Field Spotlight card + right Ocean-Mist (#E8F2FC) Accountability card.
 */
export function SupportStewardshipSection({ entries }: SupportStewardshipSectionProps) {
  const spotlight = entries.find((e) => e.entryType === "story") ?? entries[0];

  return (
    <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
      <Reveal className="grid gap-6 lg:gap-8 lg:grid-cols-[1.45fr_1fr] items-stretch">
        {/* Left Card: Consented Field Team Spotlight */}
        {spotlight && (
          <article className="srca-card srca-card-hover group grid overflow-hidden rounded-2xl sm:grid-cols-[0.88fr_1.12fr]">
            {spotlight.photoUrl && (
              <div className="overflow-hidden bg-[#E8F2FC]">
                <img
                  src={spotlight.photoUrl}
                  alt={spotlight.photoAlt ?? spotlight.projectOrBusiness}
                  width={800}
                  height={598}
                  loading="lazy"
                  decoding="async"
                  className="h-60 w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.035] sm:h-full"
                />
              </div>
            )}

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <p className="srca-eyebrow text-[#136F4A]">
                  <span>Latest Field Report</span>
                </p>
                <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#0E2A47]">
                  Field Spotlight
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#526273]">
                  <strong className="font-semibold text-[#162636]">
                    {spotlight.consentPersonName ?? "SR&C Field Team"} —{" "}
                    {spotlight.projectOrBusiness} ({spotlight.siteName}, {spotlight.province}).
                  </strong>{" "}
                  {spotlight.note}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E3E7EC] pt-4 text-xs">
                <span className="text-[#526273] tabular-nums">
                  Report {spotlight.id} · {spotlight.date}
                </span>
                <Link
                  to="/impact-map#field-reports"
                  className="inline-flex items-center gap-1.5 font-bold text-[#0D4F8B] hover:underline"
                >
                  <span>All {entries.length} field reports</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </article>
        )}

        {/* Right Card: Soft Ocean-Mist Accountability & 990-PF Proof */}
        <article className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#CFE0F2] bg-[#E8F2FC] p-6 sm:p-8 shadow-xs">
          <PacificWeaveTexture
            fade="corner"
            className="pointer-events-none absolute inset-0 text-[#0D4F8B]/10"
          />

          <div className="relative z-10">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.1em] text-[#0D4F8B]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Accountability</span>
            </div>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#0E2A47]">
              Where Your Support Goes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#384B5E]">
              Funded primarily by{" "}
              <strong className="font-semibold text-[#0E2A47]">
                {ORCHARD_CHARITIES_990PF.name}
              </strong>{" "}
              (EIN {ORCHARD_CHARITIES_990PF.ein}):{" "}
              <strong className="font-semibold text-[#0D4F8B]">
                {LATEST_FILING.directGrantPct}%
              </strong>{" "}
              of {LATEST_FILING.taxYear} expenses went directly to grants (
              {ORCHARD_CHARITIES_990PF.threeYearSummary.directGrantPct}% three-year average).
            </p>

            {/* Verified Two-Segment Disbursement Bar */}
            <div className="mt-5 rounded-xl border border-[#CFE0F2] bg-white p-4">
              <div
                className="flex h-3 w-full overflow-hidden rounded-full bg-[#DCE6F0]"
                role="img"
                aria-label={`Orchard Charities 2024 IRS Form 990-PF allocation: ${LATEST_FILING.directGrantPct} percent direct charitable grants and ${ADMIN_PCT} percent administrative and operating expenses`}
              >
                <div
                  className="srca-bar-x-reveal bg-[#0D4F8B]"
                  style={{ width: `${LATEST_FILING.directGrantPct}%` }}
                  title={`Direct Charitable Grants: ${LATEST_FILING.directGrantPct}% ($${LATEST_FILING.grantsPaidUsd.toLocaleString()})`}
                />
                <div
                  className="bg-[#F5C423]"
                  style={{ width: `${ADMIN_PCT}%` }}
                  title={`Admin & Operating: ${ADMIN_PCT}% ($${LATEST_FILING.adminOperatingUsd.toLocaleString()})`}
                />
              </div>
              <div className="mt-3 space-y-1 text-xs tabular-nums text-[#526273]">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#162636]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#0D4F8B]" aria-hidden="true" />
                    Direct Grants
                  </span>
                  <span className="font-bold text-[#0D4F8B]">
                    {LATEST_FILING.directGrantPct}% (${LATEST_FILING.grantsPaidUsd.toLocaleString()})
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#162636]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F5C423]" aria-hidden="true" />
                    Admin
                  </span>
                  <span className="font-bold text-[#8A5A00]">
                    {ADMIN_PCT}% (${LATEST_FILING.adminOperatingUsd.toLocaleString()})
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-6 pt-4 border-t border-[#CFE0F2]">
            <Link
              to="/accountability"
              className="group inline-flex items-center gap-1.5 text-sm font-bold text-[#0D4F8B] hover:underline"
            >
              <span>View IRS 990-PF</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </article>
      </Reveal>
    </div>
  );
}
