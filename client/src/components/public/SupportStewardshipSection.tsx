import { Link } from "react-router-dom";
import { ArrowRight, Heart } from "lucide-react";
import { FieldEntry } from "../../data/mockSrcaData";
import { ORCHARD_CHARITIES_990PF } from "../../data/solomonStatsData";

interface SupportStewardshipSectionProps {
  entries: FieldEntry[];
}

const LATEST_FILING = ORCHARD_CHARITIES_990PF.filings[0]; // FY2024
const ADMIN_PCT = Number((100 - LATEST_FILING.directGrantPct).toFixed(1));

/**
 * Concise stewardship band highlighting verified 96.2% direct grant ratio
 * alongside one consented SR&C Field Spotlight.
 */
export function SupportStewardshipSection({ entries }: SupportStewardshipSectionProps) {
  const spotlight = entries.find((e) => e.entryType === "story") ?? entries[0];

  return (
    <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">
      <div className="grid gap-8 lg:grid-cols-[1.05fr_1.15fr] items-stretch">
        {/* Left Card: Prominent 96.2% Stewardship Proof & Donate CTA */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#E2E8EE] bg-white p-7 sm:p-9">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
              Where Your Support Goes
            </h2>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
              <p className="font-serif-display text-6xl sm:text-7xl xl:text-[5rem] font-bold leading-none tracking-tight tabular-nums text-[#0F4477]">
                {LATEST_FILING.directGrantPct}%
              </p>
              <span className="text-base sm:text-lg font-semibold text-[#111820]">
                direct to grants
              </span>
            </div>

            <p className="mt-2.5 text-xs text-[#4E5D6C]">
              {ORCHARD_CHARITIES_990PF.name} (EIN {ORCHARD_CHARITIES_990PF.ein}) · FY
              {LATEST_FILING.taxYear} IRS 990-PF
            </p>

            {/* Compact Two-Segment Disbursement Bar */}
            <div className="mt-6 rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4">
              <div
                className="flex h-3.5 w-full overflow-hidden rounded-full bg-[#DCE6EF]"
                role="img"
                aria-label={`Orchard Charities 2024 IRS Form 990-PF allocation: ${LATEST_FILING.directGrantPct} percent direct charitable grants and ${ADMIN_PCT} percent administrative and operating expenses`}
              >
                <div
                  className="bg-[#0F4477]"
                  style={{ width: `${LATEST_FILING.directGrantPct}%` }}
                  title={`Direct Grants: ${LATEST_FILING.directGrantPct}% ($${LATEST_FILING.grantsPaidUsd.toLocaleString()})`}
                />
                <div
                  className="bg-[#C88A19]"
                  style={{ width: `${ADMIN_PCT}%` }}
                  title={`Admin: ${ADMIN_PCT}% ($${LATEST_FILING.adminOperatingUsd.toLocaleString()})`}
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F4477]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0F4477]" aria-hidden="true" />
                  Direct Grants {LATEST_FILING.directGrantPct}%
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#946208]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C88A19]" aria-hidden="true" />
                  Admin {ADMIN_PCT}%
                </span>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8EE] pt-5">
            <Link
              to="/donate"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0B335A] transition-colors"
            >
              <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Donate Now</span>
            </Link>
            <Link
              to="/accountability"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0F4477] hover:underline"
            >
              <span>View IRS 990-PF</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </article>

        {/* Right Card: Concise Field Team Spotlight */}
        {spotlight && (
          <article className="grid overflow-hidden rounded-2xl border border-[#E2E8EE] bg-white sm:grid-cols-[0.86fr_1.14fr]">
            {spotlight.photoUrl && (
              <div className="bg-[#EBF2F9]">
                <img
                  src={spotlight.photoUrl}
                  alt={spotlight.photoAlt ?? spotlight.projectOrBusiness}
                  width={800}
                  height={598}
                  loading="lazy"
                  decoding="async"
                  className="h-56 w-full object-cover sm:h-full"
                />
              </div>
            )}

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-[#111820]">
                  Field Spotlight
                </h3>
                <p className="mt-2 text-sm font-semibold text-[#111820]">
                  {spotlight.consentPersonName ?? "SR&C Field Team"} · {spotlight.siteName},{" "}
                  {spotlight.province}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4E5D6C]">{spotlight.note}</p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8EE] pt-4 text-xs">
                <span className="text-[#4E5D6C] tabular-nums">{spotlight.date}</span>
                <Link
                  to="/impact-map#field-reports"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-[#0F4477] hover:underline"
                >
                  <span>All {entries.length} field reports</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
