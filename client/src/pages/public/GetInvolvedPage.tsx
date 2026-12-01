import { useState } from "react";
import { Link } from "react-router-dom";

const IMPACT_TIERS = [
  {
    amount: 50,
    outcome: "Supplies workbook sets and digital literacy guides for one classroom cohort.",
    pillar: "Education",
    rangeParam: "Under $1,000"
  },
  {
    amount: 250,
    outcome: "Equips one Honiara joinery apprentice with hand tools and safety gear.",
    pillar: "Job Creation",
    rangeParam: "Under $1,000"
  },
  {
    amount: 650,
    outcome: "Places one ruggedized offline learning laptop into a provincial school hub.",
    pillar: "Education",
    rangeParam: "Under $1,000"
  },
  {
    amount: 2400,
    outcome: "Funds a 10,000-liter rainwater catchment tank and sand filter for a rural school.",
    pillar: "Basic Human Needs",
    rangeParam: "$1,000 - $5,000"
  },
  {
    amount: 5000,
    outcome: "Outfits a provincial solar repair station or multi-desk classroom annex.",
    pillar: "Job Creation & Education",
    rangeParam: "$5,000 - $25,000"
  }
];

export function GetInvolvedPage() {
  const [tierIdx, setTierIdx] = useState(2);
  const currentTier = IMPACT_TIERS[tierIdx];

  const paths = [
    {
      title: "Individual Donors & Institutional Funders",
      description:
        "Fund rural learning labs, rainwater catchments, or local enterprise startup grants with verified field tracking.",
      cta: "Start a donor or funder inquiry",
      to: "/contact?type=donor"
    },
    {
      title: "University Teams & Advisors",
      description:
        "Browse open engineering and business challenges with milestone-gated funding and direct field staff mentorship.",
      cta: "Apply via University Inquiry",
      to: "/contact?type=university"
    },
    {
      title: "Business & Equipment Partners",
      description:
        "Donate refurbished hardware, source timber or workshop goods, or mentor island enterprise managers.",
      cta: "Propose a business partnership",
      to: "/contact?type=business"
    }
  ];

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
            Partner With SRCA
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            Support work that lasts.
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            Every contribution and university partnership connects directly to staff-verified
            projects across the Solomon Islands.
          </p>
        </header>

        {/* Interactive What Your Support Funds Slider */}
        <section className="rounded-2xl border border-[#D2E0EE] bg-[#E8F0F8]/60 p-7 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4477]">
                Where Your Support Goes · {currentTier.pillar}
              </p>
              <p className="mt-2 text-4xl font-bold font-serif-display tabular-nums text-[#111820]">
                ${currentTier.amount.toLocaleString()} USD
              </p>
              <p className="mt-3 text-base leading-relaxed text-[#4E5D6C]">
                {currentTier.outcome}
              </p>

              <div className="mt-6">
                <label htmlFor="impact-tier-slider" className="sr-only">
                  Select support tier
                </label>
                <input
                  id="impact-tier-slider"
                  type="range"
                  min={0}
                  max={IMPACT_TIERS.length - 1}
                  step={1}
                  value={tierIdx}
                  onChange={(e) => setTierIdx(Number(e.target.value))}
                  className="w-full accent-[#0F4477] cursor-pointer"
                />
                <div className="mt-2 flex justify-between text-xs font-medium text-[#4E5D6C] tabular-nums">
                  {IMPACT_TIERS.map((tier, idx) => (
                    <button
                      key={tier.amount}
                      type="button"
                      onClick={() => setTierIdx(idx)}
                      className={`cursor-pointer ${
                        tierIdx === idx ? "font-bold text-[#0F4477]" : "hover:text-[#111820]"
                      }`}
                    >
                      ${tier.amount.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E2E8EE] bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#111820]">Start a Direct Partnership</h2>
              <p className="text-xs leading-relaxed text-[#4E5D6C]">
                SRCA coordinates funding directly with donors and institutional partners so every
                gift maps to a specific provincial budget.
              </p>
              <Link
                to={`/contact?type=donor&range=${encodeURIComponent(currentTier.rangeParam)}`}
                className="block w-full rounded-full bg-[#0F4477] px-5 py-3 text-center text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
              >
                Inquire about ${currentTier.amount.toLocaleString()} gift
              </Link>
              <Link
                to="/accountability"
                className="block text-center text-xs font-medium text-[#0F4477] hover:underline"
              >
                Inspect 2026 financial allocation
              </Link>
            </div>
          </div>
        </section>

        {/* Three Tailored Pathways */}
        <section className="divide-y divide-[#E2E8EE] border-y border-[#E2E8EE]">
          {paths.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between gap-5 py-8 sm:flex-row sm:items-center"
            >
              <div className="max-w-xl">
                <h2 className="text-xl font-bold text-[#111820]">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">{item.description}</p>
              </div>
              <Link
                to={item.to}
                className="shrink-0 rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
              >
                {item.cta}
              </Link>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
