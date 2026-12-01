import { useState } from "react";
import { Link } from "react-router-dom";
import { ORCHARD_CHARITIES_990PF, SRCA_PROGRAM_BASELINE } from "../../data/solomonStatsData";

const ILLUSTRATIVE_TIERS = [
  {
    amount: 50,
    outcome:
      "Helps equip students in need with school uniforms, notebooks, or classroom supplies (supporting our 977-student P-13 education program).",
    pillar: "Education",
    rangeParam: "Under $1,000"
  },
  {
    amount: 250,
    outcome:
      "Contributes toward household food parcels for the 65 widows and single mothers identified through local Relief Society visits.",
    pillar: "Basic Human Needs",
    rangeParam: "Under $1,000"
  },
  {
    amount: 650,
    outcome:
      "Helps sponsor an apprentice wage placement inside SR&C's 110-person Honiara building crews or business pilots.",
    pillar: "Job Creation",
    rangeParam: "Under $1,000"
  },
  {
    amount: 2400,
    outcome:
      "Contributes toward home WASH hardware (water tank, toilet, shower, sink) and cyclone-resilient home repairs (105 stations completed).",
    pillar: "Clean Water & Shelter",
    rangeParam: "$1,000 - $5,000"
  },
  {
    amount: 5000,
    outcome:
      "Supports startup inventory and working capital for SR&C-owned 6-month pilots (Honiara Café/Shave Ice or Farming & Gardens).",
    pillar: "Job Creation Pilots",
    rangeParam: "$5,000 - $25,000"
  }
];

export function GetInvolvedPage() {
  const [tierIdx, setTierIdx] = useState(2);
  const currentTier = ILLUSTRATIVE_TIERS[tierIdx];

  const paths = [
    {
      title: "Individual Donors & Institutional Foundations",
      description: `Join primary funder ${ORCHARD_CHARITIES_990PF.name} in backing 977 students, 105 WASH stations, cyclone home repairs, and 110 local jobs across the Solomon Islands.`,
      cta: "Start a donor or funder inquiry",
      to: "/contact?type=donor"
    },
    {
      title: "Universities & The Anyone, Anywhere Challenge",
      description:
        "Submit a low-bandwidth tech or sustainable social-enterprise concept that helps Solomon Islanders learn, earn, or grow right where they are.",
      cta: "Apply via University Inquiry",
      to: "/contact?type=university"
    },
    {
      title: "Business & Pilot Partners",
      description:
        "Mentor our women's Honiara café/shave ice team, agricultural supply crews, or partner on the World Vision Makira HER Project.",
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
            Explore ways to stand behind SR&amp;C&apos;s {SRCA_PROGRAM_BASELINE.localEmployees} local
            employees, {SRCA_PROGRAM_BASELINE.childrenInSchool} students, and{" "}
            {SRCA_PROGRAM_BASELINE.washStationsBuilt} community WASH stations.
          </p>
        </header>

        {/* Interactive Giving Range Explorer (Explicitly labeled illustrative) */}
        <section className="rounded-2xl border border-[#D2E0EE] bg-[#E8F0F8]/60 p-7 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4477]">
                Illustrative Support Tier · {currentTier.pillar}
              </p>
              <p className="mt-2 text-4xl font-bold font-serif-display tabular-nums text-[#111820]">
                ${currentTier.amount.toLocaleString()} USD
              </p>
              <p className="mt-3 text-base leading-relaxed text-[#4E5D6C]">
                {currentTier.outcome}
              </p>

              <div className="mt-6">
                <label htmlFor="impact-tier-slider" className="sr-only">
                  Select illustrative support tier
                </label>
                <input
                  id="impact-tier-slider"
                  type="range"
                  min={0}
                  max={ILLUSTRATIVE_TIERS.length - 1}
                  step={1}
                  value={tierIdx}
                  onChange={(e) => setTierIdx(Number(e.target.value))}
                  className="w-full accent-[#0F4477] cursor-pointer"
                />
                <div className="mt-2 flex justify-between text-xs font-medium text-[#4E5D6C] tabular-nums">
                  {ILLUSTRATIVE_TIERS.map((tier, idx) => (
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
              <p className="mt-4 text-[11px] text-[#4E5D6C]">
                Illustrative pledge levels only; exact project budgets are confirmed directly with
                SR&amp;C Honiara and Orchard Charities.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8EE] bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#111820]">Start a Direct Partnership</h2>
              <p className="text-xs leading-relaxed text-[#4E5D6C]">
                SRCA coordinates funding directly with donors and institutional partners alongside{" "}
                {ORCHARD_CHARITIES_990PF.name} so every commitment maps to an approved local need.
              </p>
              <Link
                to={`/contact?type=donor&range=${encodeURIComponent(currentTier.rangeParam)}`}
                className="block w-full rounded-full bg-[#0F4477] px-5 py-3 text-center text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
              >
                Inquire about ${currentTier.amount.toLocaleString()} support
              </Link>
              <Link
                to="/accountability"
                className="block text-center text-xs font-medium text-[#0F4477] hover:underline"
              >
                Inspect Orchard Charities IRS 990-PF filings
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
