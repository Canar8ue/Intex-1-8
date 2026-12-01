import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FieldEntry } from "../../data/mockSrcaData";

interface SupportStewardshipSectionProps {
  entries: FieldEntry[];
}

const ALLOCATION_BAR = [
  { label: "Education", share: 34, color: "bg-[#0F4477]" },
  { label: "Job Creation", share: 31, color: "bg-[#175C3E]" },
  { label: "Clean Water", share: 23, color: "bg-[#4E84BA]" },
  { label: "Ops & Audit", share: 12, color: "bg-[#C88A19]" }
];

const TANGIBLE_UNITS = [
  {
    amount: "$250",
    pillar: "Job Creation",
    pillarColor: "text-[#175C3E]",
    outcome: "Equips one Honiara joinery apprentice with hand tools and safety gear.",
    cta: "Fund an apprentice",
    to: "/contact?type=donor&range=Under%20%241%2C000"
  },
  {
    amount: "$650",
    pillar: "Education",
    pillarColor: "text-[#0F4477]",
    outcome: "Places one ruggedized offline learning laptop into a provincial school hub.",
    cta: "Place a laptop",
    to: "/contact?type=donor&range=Under%20%241%2C000"
  },
  {
    amount: "$2,400",
    pillar: "Basic Human Needs",
    pillarColor: "text-[#0F4477]",
    outcome: "Funds a 10,000-liter rainwater catchment tank and sand filter for a rural school.",
    cta: "Fund a catchment",
    to: "/contact?type=donor&range=%241%2C000%20-%20%245%2C000"
  }
];

/**
 * Evidence-backed stewardship band combining fund allocation transparency,
 * tangible intervention units, and one visually separated consented field spotlight.
 */
export function SupportStewardshipSection({ entries }: SupportStewardshipSectionProps) {
  const spotlight = entries.find((e) => e.entryType === "story") ?? entries[0];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
      {/* Sub-block 1: Where Your Support Goes (Tangible Intervention + Overhead Transparency) */}
      <div>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
              Transparency &amp; Tangible Outcomes
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
              Where Your Support Goes
            </h2>
            <p className="mt-3 text-base text-[#4E5D6C]">
              88% of funding supports direct education, clean water, and local workshops across
              four provinces.
            </p>
          </div>
          <Link
            to="/accountability"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0F4477] hover:underline"
          >
            <span>Full 2026 financial report</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Compact Single Stacked Allocation Bar */}
        <div className="mt-7 rounded-2xl border border-[#E2E8EE] bg-white p-5 sm:p-6">
          <div
            className="flex h-3 w-full overflow-hidden rounded-full bg-[#DCE6EF]"
            role="img"
            aria-label="2026 funding allocation: 34 percent Education, 31 percent Job Creation, 23 percent Clean Water, 12 percent Ops and Audit"
          >
            {ALLOCATION_BAR.map((segment) => (
              <div
                key={segment.label}
                className={segment.color}
                style={{ width: `${segment.share}%` }}
                title={`${segment.label}: ${segment.share}%`}
              />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#4E5D6C] tabular-nums">
            {ALLOCATION_BAR.map((segment) => (
              <div key={segment.label} className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${segment.color}`} aria-hidden="true" />
                <span className="font-medium text-[#111820]">{segment.label}</span>
                <span className="font-semibold text-[#0F4477]">{segment.share}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Tangible Cost-to-Outcome Cards */}
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {TANGIBLE_UNITS.map((unit) => (
            <article
              key={unit.amount}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8EE] bg-white p-6"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
                    {unit.amount}
                  </p>
                  <span
                    className={`text-xs font-semibold uppercase tracking-[0.14em] ${unit.pillarColor}`}
                  >
                    {unit.pillar}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4E5D6C]">{unit.outcome}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E2E8EE]">
                <Link
                  to={unit.to}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4477] hover:underline"
                >
                  <span>{unit.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Sub-block 2: Single Consented Field Spotlight (visually separated from macro stats) */}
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
                  {spotlight.consentPersonName ?? "Community Member"} — {spotlight.projectOrBusiness}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">{spotlight.note}</p>
                {spotlight.id === "FE-2026-041" && (
                  <p className="mt-3 text-sm leading-relaxed text-[#4E5D6C]">
                    Before the offline hub opened in Buala, local market vendors tracked credit on
                    paper ledgers damaged by coastal humidity. With documented consent, Lydia&apos;s
                    evening cohort now closes monthly accounts on durable offline laptops.
                  </p>
                )}
                {spotlight.isMinor && spotlight.guardianName && (
                  <p className="mt-3 text-xs font-medium text-[#175C3E]">
                    Guardian consent on file: {spotlight.guardianName}
                  </p>
                )}
              </div>

              <div className="mt-7 flex flex-col gap-3 border-t border-[#E2E8EE] pt-5 text-xs sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[#4E5D6C] tabular-nums">
                  Documented consent on file · Report {spotlight.id} ({spotlight.date})
                </span>
                <Link
                  to="/impact-map#field-reports"
                  className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#0F4477] hover:underline"
                >
                  <span>View all {entries.length} verified field reports</span>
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
