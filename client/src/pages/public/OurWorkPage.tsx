import { Link, useParams } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";

const PILLAR_DETAILS: Record<
  PillarId,
  { goal: string; approach: string; image: string; alt: string }
> = {
  "education": {
    goal: "Keep 977 children and youth in school (Nursery through Form 7) where families would otherwise be unable to pay school fees.",
    approach:
      "Authorized provider of Church P-13 education funds, supplying fees, uniforms, books, supplies, and academic/spiritual mentoring alongside BYU Pathway partnerships.",
    image: "/images/pillar-education.webp",
    alt: "Community learning center supporting Solomon Islands students"
  },
  "basic-human-needs": {
    goal: "Deliver safe water, sanitation, cyclone-resilient home repairs, and food security for vulnerable families.",
    approach:
      "105 home WASH stations (water tank, toilet, shower, and sink) serving 450+ people, cyclone home repairs for widows and the elderly, and food support for 65 widows and single mothers.",
    image: "/images/real-wash-station.webp",
    alt: "SR&C local construction crew installing a blue rainwater tank WASH station and timber home frame"
  },
  "job-creation": {
    goal: "Bridge the gap between ~9,000 youth entering the market and ~2,100 annual formal jobs with our model: a job first, then a business.",
    approach:
      "Employs 110 local staff on building crews and launches SR&C-owned pilots (Café/Shave Ice, Farming & Gardens, Makira HER Project) applying lessons from 600+ past microloans.",
    image: "/images/real-construction-crew.webp",
    alt: "Local SR&C building crew laying concrete block foundations in Honiara"
  }
};

export function OurWorkPage() {
  const { pillar } = useParams<{ pillar?: string }>();
  const { fieldEntries } = usePrototype();

  const activePillar: PillarId =
    pillar === "basic-human-needs" || pillar === "job-creation" ? pillar : "education";

  const entries = fieldEntries.filter(
    (e) => e.reviewStatus === "approved" && !e.consentWithdrawn && e.pillar === activePillar
  );
  const totalServed = entries.reduce((sum, e) => sum + e.peopleServed, 0);
  const details = PILLAR_DETAILS[activePillar];

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
            Programs · Nov 2026 Data
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            Our Work
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            Select a focus area to inspect verified SR&amp;C programs, Nov 2026 counts, and
            field-documented operations.
          </p>

          <div
            className="mt-8 inline-flex flex-wrap justify-center gap-2"
            role="tablist"
            aria-label="Program pillars"
          >
            {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((id) => (
              <Link
                key={id}
                to={`/work/${id}`}
                role="tab"
                aria-selected={activePillar === id}
                className={`rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
                  activePillar === id
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E2E8EE] bg-white text-[#111820] hover:bg-[#F7F9FB]"
                }`}
              >
                {PILLAR_LABELS[id]}
              </Link>
            ))}
          </div>
        </header>

        <section className="mt-14 grid items-center gap-10 border-y border-[#E2E8EE] py-12 lg:grid-cols-2 lg:gap-14">
          <img
            src={details.image}
            alt={details.alt}
            width={800}
            height={598}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xs"
          />

          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-[#111820]">
                {PILLAR_LABELS[activePillar]}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#4E5D6C]">{details.goal}</p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#175C3E]">
                Field Approach
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4E5D6C]">{details.approach}</p>
            </div>

            <div className="grid grid-cols-2 gap-6 border-t border-[#E2E8EE] pt-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#4E5D6C]">
                  Approved reports
                </p>
                <p className="mt-1 text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
                  {entries.length}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#4E5D6C]">
                  People served / active
                </p>
                <p className="mt-1 text-3xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                  {totalServed}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-14">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[#111820]">
                Verified Program &amp; Field Records
              </h2>
              <p className="mt-1 text-sm text-[#4E5D6C]">
                Grounded in SR&amp;C November 2026 program data and reviewed field records.
              </p>
            </div>
            <Link to="/contact" className="text-sm font-medium text-[#0F4477] hover:underline">
              Support this pillar
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {entries.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E2E8EE] bg-white"
              >
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#111820]">{entry.projectOrBusiness}</h3>
                    <span className="text-xs text-[#4E5D6C] tabular-nums">
                      {entry.siteName} · {entry.date}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#4E5D6C]">{entry.note}</p>
                  <div className="mt-4 flex flex-wrap gap-4 border-t border-[#E2E8EE] pt-3 text-xs text-[#4E5D6C] tabular-nums">
                    <span>
                      People served:{" "}
                      <strong className="text-[#111820]">{entry.peopleServed}</strong>
                    </span>
                    {entry.consentPersonName && <span>Team: {entry.consentPersonName}</span>}
                    <span className="ml-auto text-[#0F4477]">{entry.id}</span>
                  </div>
                </div>

                {entry.photoUrl && (
                  <img
                    src={entry.photoUrl}
                    alt={entry.photoAlt ?? entry.projectOrBusiness}
                    width={800}
                    height={598}
                    loading="lazy"
                    decoding="async"
                    className="h-52 w-full object-cover"
                  />
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
