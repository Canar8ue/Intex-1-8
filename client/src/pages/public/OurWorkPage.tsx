import { Link, useParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";
import { Reveal } from "../../components/ui/MotionPrimitives";

const PILLAR_DETAILS: Record<
  PillarId,
  {
    goal: string;
    approach: string;
    image: string;
    alt: string;
    resources: { title: string; subtitle: string; href: string }[];
  }
> = {
  "education": {
    goal: "Keep 977 students (Nursery–Form 7) in school.",
    approach:
      "Authorized Church P-13 Subsidy Scholarship provider covering fees (MEHRD caps SBD $1,200–$4,000/yr), uniforms, books, and BYU Pathway mentoring.",
    image: "/images/pillar-education.webp?v=8",
    alt: "Solomon Islands uniformed school students with local teachers and SRCA founders Corey and Janis Lindley",
    resources: [
      {
        title: "Solomon Islands MEHRD",
        subtitle: "National school policy, fee caps, and education statistics",
        href: "https://mehrd.gov.sb/"
      },
      {
        title: "UNICEF Pacific Islands",
        subtitle: "Education and child wellbeing programs across the Pacific",
        href: "https://www.unicef.org/pacificislands"
      }
    ]
  },
  "basic-human-needs": {
    goal: "Safe water, storm-resilient homes, and food for vulnerable families.",
    approach:
      "105 Home WASH Stations (450+ served), cyclone-safe home repairs, emergency relief for families with disabilities, and food for 65 widows and mothers.",
    image: "/images/real-wash-station.webp?v=8",
    alt: "Solomon Islander women beside a newly installed rainwater tank and concrete wash sink",
    resources: [
      {
        title: "WHO / UNICEF JMP Household Data",
        subtitle: "Official drinking water, sanitation, and hygiene data",
        href: "https://washdata.org/data/household"
      },
      {
        title: "UNICEF Pacific Islands",
        subtitle: "Water, sanitation, and emergency relief across Pacific nations",
        href: "https://www.unicef.org/pacificislands"
      }
    ]
  },
  "job-creation": {
    goal: "A job first, then a business — addressing 9,000 annual youth for ~2,100 formal jobs.",
    approach:
      "110 local staff plus SR&C-owned pilots (Café, Farming, Makira HER) built on 600+ microloan lessons.",
    image: "/images/real-construction-crew.webp?v=8",
    alt: "SR&C Honiara construction crew standing beside a completed WASH facility and rainwater tank",
    resources: [
      {
        title: "Asian Development Bank — Solomon Islands",
        subtitle: "Economic updates and development programs",
        href: "https://www.adb.org/countries/solomon-islands"
      },
      {
        title: "World Bank Open Data — Solomon Islands",
        subtitle: "National labor, poverty, and connectivity indicators",
        href: "https://data.worldbank.org/country/solomon-islands"
      }
    ]
  }
};

export function OurWorkPage() {
  const { pillar } = useParams<{ pillar?: string }>();
  const { fieldEntries, metrics } = usePrototype();

  const activePillar: PillarId =
    pillar === "basic-human-needs" || pillar === "job-creation" ? pillar : "education";

  const approvedEntries = fieldEntries.filter(
    (e) => e.reviewStatus === "approved" && e.pillar === activePillar
  );
  const entries = approvedEntries.filter((e) => !e.consentWithdrawn);
  const allPillarApprovedWithheld = approvedEntries.length > 0 && entries.length === 0;
  const homeRepairWithheld = fieldEntries.some(
    (e) => e.id === "FE-2026-037" && e.consentWithdrawn
  );
  const totalServed = approvedEntries.reduce((sum, e) => sum + e.peopleServed, 0);
  const details = PILLAR_DETAILS[activePillar];

  return (
    <div className="bg-[#FAF7F0]">
      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-14 sm:px-6 lg:px-8 xl:px-12 xl:py-16">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            Our Work
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            Verified programs and field records by focus area ({metrics.asOfDate} data).
          </p>

          <nav
            className="mt-8 inline-flex flex-wrap justify-center gap-2"
            aria-label="Program pillars"
          >
            {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((id) => (
              <Link
                key={id}
                to={`/work/${id}`}
                aria-current={activePillar === id ? "page" : undefined}
                className={`rounded-full border px-5 py-2 text-sm font-medium transition-colors ${
                  activePillar === id
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E4DDD0] bg-white text-[#111820] hover:bg-[#F2ECE0]"
                }`}
              >
                {PILLAR_LABELS[id]}
              </Link>
            ))}
          </nav>
        </header>

        <Reveal className="mt-14 grid items-center gap-10 border-y border-[#E4DDD0] py-12 lg:grid-cols-2 lg:gap-14 xl:gap-20">
          {!allPillarApprovedWithheld ? (
            <div className="srca-card overflow-hidden rounded-2xl">
              <img
                src={details.image}
                alt={details.alt}
                width={800}
                height={598}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-[#E4DDD0] bg-[#F2ECE0] p-6 text-center text-sm text-[#4E5D6C]">
              Photos for this focus area are currently withheld following consent withdrawal.
            </div>
          )}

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

            <div className="grid grid-cols-2 gap-6 border-t border-[#E4DDD0] pt-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#4E5D6C]">
                  Approved reports
                </p>
                <p className="mt-1 text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
                  {approvedEntries.length}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#4E5D6C]">
                  People served
                </p>
                <p className="mt-1 text-3xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                  {totalServed}
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {activePillar === "basic-human-needs" && !homeRepairWithheld && (
          <Reveal className="mt-12 rounded-2xl border border-[#E4DDD0] bg-[#F2ECE0] p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-2xl font-bold text-[#111820]">Home Repair: Before &amp; After</h2>
                <p className="mt-1 text-sm text-[#4E5D6C]">
                  Replacing damaged corrugated shelters with elevated, storm-safe homes and clean water tanks.
                </p>
              </div>
              <span className="text-xs font-medium text-[#175C3E]">Guadalcanal Field Crew</span>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <figure className="srca-card overflow-hidden rounded-xl">
                <img
                  src="/images/real-home-repair-before.webp"
                  alt="Leaning corrugated iron structure before SR&C structural home repair"
                  width={900}
                  height={675}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="px-4 py-3 text-xs font-semibold text-[#4E5D6C]">
                  Before — Damaged tin shelter exposed to heavy rain and storms
                </figcaption>
              </figure>

              <figure className="srca-card overflow-hidden rounded-xl">
                <img
                  src="/images/real-home-repair-after.webp"
                  alt="Completed blue elevated cyclone-safe home with covered porch and rainwater tank"
                  width={900}
                  height={675}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
                <figcaption className="px-4 py-3 text-xs font-semibold text-[#175C3E]">
                  After — Elevated cyclone-resilient home with covered porch &amp; rainwater tank
                </figcaption>
              </figure>
            </div>
          </Reveal>
        )}

        <Reveal className="mt-14">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h2 className="text-2xl font-bold text-[#111820]">Field Records</h2>
            <Link
              to={`/contact?pillar=${activePillar}&source=/work/${activePillar}`}
              className="srca-link-underline text-sm font-medium text-[#0F4477]"
            >
              Support this pillar
            </Link>
          </div>

          {entries.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[#E4DDD0] bg-[#F2ECE0] p-8 text-center text-sm text-[#4E5D6C]">
              No public field records are currently visible for this pillar.
            </div>
          ) : (
          <div
            className={`mt-8 grid gap-6 xl:gap-8 ${
              entries.length >= 3
                ? "md:grid-cols-2 xl:grid-cols-3"
                : entries.length === 2
                  ? "md:grid-cols-2"
                  : "max-w-3xl"
            }`}
          >
            {entries.map((entry) => (
              <article
                key={entry.id}
                className="srca-card srca-card-hover group flex flex-col justify-between overflow-hidden rounded-2xl"
              >
                <div className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-[#111820]">{entry.projectOrBusiness}</h3>
                    <span className="text-xs text-[#4E5D6C] tabular-nums">
                      {entry.siteName} · {entry.date}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#4E5D6C]">{entry.note}</p>
                  <div className="mt-4 flex flex-wrap gap-4 border-t border-[#E4DDD0] pt-3 text-xs text-[#4E5D6C] tabular-nums">
                    <span>
                      {entry.peopleServed > 0 ? (
                        <>
                          People served:{" "}
                          <strong className="text-[#111820]">{entry.peopleServed}</strong>
                        </>
                      ) : (
                        <>
                          Stage: <strong className="text-[#111820]">Pre-launch pilot</strong>
                        </>
                      )}
                    </span>
                    {entry.consentPersonName && <span>Team: {entry.consentPersonName}</span>}
                    <span className="ml-auto text-[#0F4477]">{entry.id}</span>
                  </div>
                </div>

                {entry.photoUrl && (
                  <div className="overflow-hidden">
                    <img
                      src={entry.photoUrl}
                      alt={entry.photoAlt ?? entry.projectOrBusiness}
                      width={800}
                      height={598}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
              </article>
            ))}
          </div>
          )}
        </Reveal>

        <section className="mt-14 border-t border-[#E4DDD0] pt-12">
          <h2 className="text-xl font-bold text-[#111820]">External Context &amp; Official Sources</h2>
          <p className="mt-1.5 text-sm text-[#4E5D6C]">
            Independent government and multilateral data covering {PILLAR_LABELS[activePillar].toLowerCase()} in the Solomon Islands.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {details.resources.map((res) => (
              <a
                key={res.href + res.title}
                href={res.href}
                target="_blank"
                rel="noreferrer"
                className="srca-card srca-card-hover group flex items-start justify-between gap-4 rounded-2xl p-5 hover:border-[#0F4477]"
              >
                <div>
                  <p className="text-sm font-bold text-[#111820] group-hover:text-[#0F4477] transition-colors">
                    {res.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4E5D6C]">{res.subtitle}</p>
                </div>
                <ExternalLink
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#4E5D6C] group-hover:text-[#0F4477]"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
