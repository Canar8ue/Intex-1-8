import { Link } from "react-router-dom";
import {
  MEHRD_SCHOOL_FEE_CAPS,
  ORCHARD_CHARITIES_990PF,
  SRCA_PROGRAM_BASELINE
} from "../../data/solomonStatsData";
import { ShareMessageBand } from "../../components/public/ShareMessageBand";

export function GetInvolvedPage() {
  const paths = [
    {
      title: "Donors & Foundations",
      description: `Join ${ORCHARD_CHARITIES_990PF.name} in backing 977 students, 105 WASH stations, and 110 local jobs.`,
      cta: "Donor inquiry",
      to: "/contact?type=donor"
    },
    {
      title: "Universities",
      description:
        "Submit low-bandwidth tech or enterprise concepts for the Anyone, Anywhere challenge.",
      cta: "University inquiry",
      to: "/contact?type=university"
    },
    {
      title: "Business & Pilot Partners",
      description: "Mentor our Café/Shave Ice, agricultural, or Makira HER pilot teams.",
      cta: "Business inquiry",
      to: "/contact?type=business"
    }
  ];

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-14 sm:px-6 lg:px-8 xl:px-12 xl:py-16 space-y-14">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            Partner With SRCA
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            <strong className="font-semibold text-[#111820]">Support work that lasts.</strong>{" "}
            Stand behind {SRCA_PROGRAM_BASELINE.localEmployees} local staff,{" "}
            {SRCA_PROGRAM_BASELINE.childrenInSchool} students, and{" "}
            {SRCA_PROGRAM_BASELINE.washStationsBuilt} WASH stations.
          </p>
        </header>

        {/* Verified Local Education Cost Context + Direct Partnership CTA */}
        <section className="rounded-2xl border border-[#D2E0EE] bg-[#E8F0F8]/60 p-7 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-center">
            <div>
              <h2 className="text-2xl font-bold text-[#111820]">Official Honiara School Fee Caps</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">
                Verified Solomon Islands annual tuition limits (
                <span className="tabular-nums">{MEHRD_SCHOOL_FEE_CAPS.exchangeRateNote}</span>):
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {MEHRD_SCHOOL_FEE_CAPS.caps.map((cap) => (
                  <div
                    key={cap.level}
                    className="rounded-xl border border-[#D2E0EE] bg-white p-4"
                  >
                    <p className="text-xs font-medium text-[#4E5D6C]">{cap.level}</p>
                    <p className="mt-1 text-2xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                      ~${cap.approxUsdPerYear} USD
                    </p>
                    <p className="mt-0.5 text-xs text-[#4E5D6C] tabular-nums">
                      SBD ${cap.sbdPerYear.toLocaleString()}/yr · {cap.mode}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs text-[#4E5D6C]">
                {MEHRD_SCHOOL_FEE_CAPS.note} Source: {MEHRD_SCHOOL_FEE_CAPS.sourceLabel}.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8EE] bg-white p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#111820]">Start a Direct Partnership</h2>
              <p className="text-xs leading-relaxed text-[#4E5D6C]">
                Exact WASH station, home-repair, and pilot budgets are confirmed directly with
                SR&amp;C Honiara and {ORCHARD_CHARITIES_990PF.name} (EIN{" "}
                {ORCHARD_CHARITIES_990PF.ein}).
              </p>
              <Link
                to="/contact?type=donor"
                className="block w-full rounded-full bg-[#0F4477] px-5 py-3 text-center text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
              >
                Start a donor inquiry
              </Link>
              <Link
                to="/accountability"
                className="block text-center text-xs font-medium text-[#0F4477] hover:underline"
              >
                Inspect Orchard Charities IRS 990-PF
              </Link>
            </div>
          </div>
        </section>

        {/* Three Tailored Pathways */}
        <section className="grid gap-6 lg:grid-cols-3 xl:gap-8">
          {paths.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8EE] bg-white p-6 xl:p-8"
            >
              <div>
                <h2 className="text-xl font-bold text-[#111820]">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">{item.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-[#E2E8EE]">
                <Link
                  to={item.to}
                  className="inline-flex rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                >
                  {item.cta}
                </Link>
              </div>
            </div>
          ))}
        </section>

        <ShareMessageBand variant="card" />
      </div>
    </div>
  );
}
