import { Link } from "react-router-dom";
import { ArrowRight, Heart } from "lucide-react";
import { FieldEntry } from "../../data/mockSrcaData";
import { ORCHARD_CHARITIES_990PF } from "../../data/solomonStatsData";
import { PacificWeaveTexture, Reveal } from "../ui/MotionPrimitives";

interface SupportStewardshipSectionProps {
  entries: FieldEntry[];
}

const LATEST_FILING = ORCHARD_CHARITIES_990PF.filings[0]; // FY2024
const ADMIN_PCT = Number((100 - LATEST_FILING.directGrantPct).toFixed(1));

/**
 * Concise 2-card stewardship & field spotlight band:
 * left prominent 96.2% accountability card + right Field Spotlight card.
 */
export function SupportStewardshipSection({ entries }: SupportStewardshipSectionProps) {
  const spotlight = entries.find((e) => e.entryType === "story") ?? entries[0];

  return (
    <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
      <Reveal className="grid gap-6 lg:gap-8 lg:grid-cols-[1.05fr_1.15fr] items-stretch">
        {/* Left Card: Prominent 96.2% Stewardship Proof & Donate CTA */}
        <article className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#CFE0F2] bg-[#E8F2FC] p-6 sm:p-8 shadow-xs">
          <PacificWeaveTexture
            fade="corner"
            className="pointer-events-none absolute inset-0 text-[#0D4F8B]/10"
          />

          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0E2A47]">
              Where Your Support Goes
            </h2>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="font-serif-display text-6xl sm:text-7xl lg:text-[4.75rem] font-extrabold leading-none tracking-tight tabular-nums text-[#0D4F8B]">
                {LATEST_FILING.directGrantPct}%
              </p>
              <span className="text-base sm:text-lg font-bold text-[#0E2A47]">
                direct to grants
              </span>
            </div>

            <p className="mt-2 text-xs font-medium text-[#526273]">
              {ORCHARD_CHARITIES_990PF.name} (EIN {ORCHARD_CHARITIES_990PF.ein}) · FY
              {LATEST_FILING.taxYear} IRS 990-PF
            </p>

            {/* Compact Two-Segment Disbursement Bar */}
            <div className="mt-5 rounded-xl border border-[#CFE0F2] bg-white p-4">
              <div
                className="flex h-3.5 w-full overflow-hidden rounded-full bg-[#DCE6F0]"
                role="img"
                aria-label={`Orchard Charities 2024 IRS Form 990-PF allocation: ${LATEST_FILING.directGrantPct} percent direct charitable grants and ${ADMIN_PCT} percent administrative and operating expenses`}
              >
                <div
                  className="srca-bar-x-reveal bg-[#0D4F8B]"
                  style={{ width: `${LATEST_FILING.directGrantPct}%` }}
                  title={`Direct Grants: ${LATEST_FILING.directGrantPct}% ($${LATEST_FILING.grantsPaidUsd.toLocaleString()})`}
                />
                <div
                  className="bg-[#F5C423]"
                  style={{ width: `${ADMIN_PCT}%` }}
                  title={`Admin: ${ADMIN_PCT}% ($${LATEST_FILING.adminOperatingUsd.toLocaleString()})`}
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0D4F8B]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0D4F8B]" aria-hidden="true" />
                  Direct Grants {LATEST_FILING.directGrantPct}%
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#8A5A00]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F5C423]" aria-hidden="true" />
                  Admin {ADMIN_PCT}%
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#CFE0F2] pt-5">
            <Link
              to="/donate"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0D4F8B] px-6 py-2.5 text-sm font-bold text-white shadow-2xs hover:bg-[#093B6A] transition-colors"
            >
              <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Donate Now</span>
            </Link>
            <Link
              to="/accountability"
              className="group inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#0D4F8B] hover:underline"
            >
              <span>View IRS 990-PF</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </article>

        {/* Right Card: Concise Field Team Spotlight */}
        {spotlight && (
          <article className="srca-card srca-card-hover group grid overflow-hidden rounded-2xl sm:grid-cols-[0.86fr_1.14fr]">
            {spotlight.photoUrl && (
              <div className="overflow-hidden bg-[#E8F2FC]">
                <img
                  src={spotlight.photoUrl}
                  alt={spotlight.photoAlt ?? spotlight.projectOrBusiness}
                  width={800}
                  height={598}
                  loading="lazy"
                  decoding="async"
                  className="h-56 w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.035] sm:h-full"
                />
              </div>
            )}

            <div className="flex flex-col justify-between p-6 sm:p-7">
              <div>
                <h3 className="text-2xl font-extrabold tracking-tight text-[#0E2A47]">
                  Field Spotlight
                </h3>
                <p className="mt-2 text-sm font-semibold text-[#162636]">
                  {spotlight.consentPersonName ?? "SR&C Field Team"} · {spotlight.siteName},{" "}
                  {spotlight.province}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#526273]">{spotlight.note}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#E3E7EC] pt-4 text-xs">
                <span className="text-[#526273] tabular-nums">{spotlight.date}</span>
                <Link
                  to="/impact-map#field-reports"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-bold text-[#0D4F8B] hover:underline"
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
      </Reveal>
    </div>
  );
}
