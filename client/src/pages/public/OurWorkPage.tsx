import { Link, useParams } from "react-router-dom";
import { ArrowRight, BookOpen, Briefcase, Droplets, ExternalLink } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";
import { NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { InteriorHero } from "../../components/public/InteriorHero";
import { Reveal } from "../../components/ui/MotionPrimitives";

interface PillarViewConfig {
  goal: string;
  approach: string;
  image: string;
  alt: string;
  statLabel: string;
  statValue: string;
  icon: typeof BookOpen;
  accentText: string;
  iconBg: string;
  resources: { title: string; subtitle: string; href: string }[];
}

export function OurWorkPage() {
  const { pillar } = useParams<{ pillar?: string }>();
  const { fieldEntries, metrics } = usePrototype();

  const pillarConfigs: Record<PillarId, PillarViewConfig> = {
    "education": {
      goal: `Keep ${metrics.childrenInSchool.toLocaleString()} students (Nursery–Form 7) in school.`,
      approach:
        "Church P-13 scholarships covering fees (SBD $1,200–$4,000/yr), uniforms, books, and BYU Pathway.",
      image: "/images/pillar-education.webp?v=8",
      alt: "Solomon Islands uniformed school students with local teachers and SRCA founders Corey and Janis Lindley",
      statLabel: "Students Kept in School",
      statValue: metrics.childrenInSchool.toLocaleString(),
      icon: BookOpen,
      accentText: "text-[#0D4F8B]",
      iconBg: "bg-[#E8F2FC] text-[#0D4F8B]",
      resources: [
        {
          title: "Solomon Islands MEHRD",
          subtitle: "School policy, fee caps, and national stats",
          href: "https://mehrd.gov.sb/"
        },
        {
          title: "UNICEF Pacific Islands",
          subtitle: "Regional education and child wellbeing",
          href: "https://www.unicef.org/pacificislands"
        }
      ]
    },
    "basic-human-needs": {
      goal: "Safe water, storm-safe homes, and food for families.",
      approach: `${metrics.washStationsBuilt.toLocaleString()} Home WASH Stations (${metrics.washPeopleServed.toLocaleString()}+ served), cyclone home repairs, and food for ${metrics.widowsAndMothersFed.toLocaleString()} widows and mothers.`,
      image: "/images/real-wash-station.webp?v=8",
      alt: "Solomon Islander women beside a newly installed rainwater tank and concrete wash sink",
      statLabel: "WASH Stations Built",
      statValue: metrics.washStationsBuilt.toLocaleString(),
      icon: Droplets,
      accentText: "text-[#8A5A00]",
      iconBg: "bg-[#FFF8E6] text-[#8A5A00]",
      resources: [
        {
          title: "WHO / UNICEF JMP Household Data",
          subtitle: "Drinking water, sanitation, and hygiene data",
          href: "https://washdata.org/data/household"
        },
        {
          title: "UNICEF Pacific Islands",
          subtitle: "Pacific water, sanitation, and relief programs",
          href: "https://www.unicef.org/pacificislands"
        }
      ]
    },
    "job-creation": {
      goal: `Jobs first, then ownership — ${NATIONAL_CONTEXT.annualYouthEnteringJobMarket.toLocaleString()} youth/yr for ~${NATIONAL_CONTEXT.annualFormalJobsCreated.toLocaleString()} formal jobs.`,
      approach: `${metrics.localEmployees.toLocaleString()} local staff plus SR&C-owned pilots (Café, Farming, Makira HER).`,
      image: "/images/real-construction-crew.webp?v=8",
      alt: "SR&C Honiara construction crew standing beside a completed WASH facility and rainwater tank",
      statLabel: "Local Staff Employed",
      statValue: metrics.localEmployees.toLocaleString(),
      icon: Briefcase,
      accentText: "text-[#136F4A]",
      iconBg: "bg-[#EBF4E7] text-[#136F4A]",
      resources: [
        {
          title: "Asian Development Bank — Solomon Islands",
          subtitle: "Economic updates and development data",
          href: "https://www.adb.org/countries/solomon-islands"
        },
        {
          title: "World Bank Open Data — Solomon Islands",
          subtitle: "Labor, poverty, and connectivity data",
          href: "https://data.worldbank.org/country/solomon-islands"
        }
      ]
    }
  };

  // Dedicated 3-pillar hub when visiting /work directly
  if (!pillar) {
    const pillarOrder: PillarId[] = ["education", "basic-human-needs", "job-creation"];
    return (
      <div className="bg-white">
        <InteriorHero
          tone="emerald"
          eyebrow="Our Work"
          title="Three Pillars of Local Self-Reliance"
          maxWidth="6xl"
          align="center"
          summary={`Education, clean water, and local jobs across the Solomon Islands (${metrics.asOfDate}).`}
        >
          <nav className="inline-flex flex-wrap justify-center gap-2" aria-label="Program pillars">
            <Link
              to="/work"
              aria-current="page"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#0D4F8B] px-5 py-2 text-sm font-semibold text-white"
            >
              Overview
            </Link>
            {pillarOrder.map((id) => (
              <Link
                key={id}
                to={`/work/${id}`}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#E3E7EC] bg-white px-5 py-2 text-sm font-medium text-[#0E2A47] hover:border-[#0D4F8B] hover:bg-[#E8F2FC]/50 transition-colors"
              >
                {PILLAR_LABELS[id]}
              </Link>
            ))}
          </nav>
        </InteriorHero>

        {/* Quiet 4-Column Serif Stat Strip */}
        <section
          aria-label="Approved impact summary"
          className="border-b border-[#E3E7EC] bg-[#F8F4E8]/60 py-10 sm:py-12"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 lg:grid-cols-4 lg:px-8 text-center">
            <div>
              <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
                {metrics.peopleServed.toLocaleString()}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
                Total People Helped
              </p>
            </div>
            <div>
              <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
                {metrics.childrenInSchool.toLocaleString()}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
                Students in School
              </p>
            </div>
            <div>
              <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
                {metrics.washStationsBuilt.toLocaleString()}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
                WASH Stations Built
              </p>
            </div>
            <div>
              <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
                {metrics.localEmployees.toLocaleString()}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
                Local Staff
              </p>
            </div>
          </div>
        </section>

        {/* Clean 3-Column Pillar Cards */}
        <section aria-label="Program pillar directory" className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="grid gap-8 md:grid-cols-3">
              {pillarOrder.map((id) => {
                const cfg = pillarConfigs[id];
                const Icon = cfg.icon;
                const pillarApprovedCount = fieldEntries.filter(
                  (e) => e.reviewStatus === "approved" && e.pillar === id
                ).length;
                return (
                  <article
                    key={id}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E3E7EC] bg-white shadow-2xs transition-shadow hover:shadow-md"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#F8F4E8]">
                      <img
                        src={cfg.image}
                        alt={cfg.alt}
                        width={800}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${cfg.iconBg}`}
                        >
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="text-right">
                          <p className="font-serif-display text-xl font-bold tabular-nums text-[#0E2A47]">
                            {cfg.statValue}
                          </p>
                          <p className="text-[11px] font-medium text-[#526273]">{cfg.statLabel}</p>
                        </div>
                      </div>

                      <h2 className="mt-5 font-serif-display text-2xl font-bold text-[#0E2A47]">
                        {PILLAR_LABELS[id]}
                      </h2>
                      <p className="mt-2 text-sm font-medium text-[#0E2A47]">{cfg.goal}</p>
                      <p className="mt-2 text-sm leading-relaxed text-[#526273]">{cfg.approach}</p>

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#E3E7EC] pt-4 mt-6 text-xs">
                        <span className="text-[#526273] tabular-nums">
                          {pillarApprovedCount} approved{" "}
                          {pillarApprovedCount === 1 ? "report" : "reports"}
                        </span>
                        <Link
                          to={`/work/${id}`}
                          className={`inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold ${cfg.accentText} hover:underline`}
                        >
                          <span>Explore {PILLAR_LABELS[id].toLowerCase()}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Compact Full-Width Conversion Banner */}
        <section className="border-t border-[#CFE0F2] bg-[#E8F2FC] pt-12 pb-20">
          <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47] sm:text-3xl">
                Inspect verified sites on the map
              </h2>
              <p className="mt-1 text-sm sm:text-base text-[#526273]">
                Every total comes from admin-approved field reports.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/impact-map"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0D4F8B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] transition-colors"
              >
                <span>Open Impact Map</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/businesses"
                className="inline-flex min-h-[46px] items-center rounded-full border border-[#CFE0F2] bg-white px-6 py-2.5 text-sm font-semibold text-[#0E2A47] hover:bg-[#F8F4E8] transition-colors"
              >
                Our Businesses
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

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
  const details = pillarConfigs[activePillar];

  const alreadyDisplayedPhotos = new Set<string>([details.image]);
  if (activePillar === "basic-human-needs" && !homeRepairWithheld) {
    alreadyDisplayedPhotos.add("/images/real-home-repair-before.webp");
    alreadyDisplayedPhotos.add("/images/real-home-repair-after.webp");
  }

  return (
    <div className="bg-white">
      <InteriorHero
        tone="emerald"
        eyebrow="Our Work"
        title={PILLAR_LABELS[activePillar]}
        maxWidth="6xl"
        align="center"
        summary={`Approved programs and field records (${metrics.asOfDate}).`}
      >
        <nav className="inline-flex flex-wrap justify-center gap-2" aria-label="Program pillars">
          <Link
            to="/work"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#E3E7EC] bg-white px-5 py-2 text-sm font-medium text-[#0E2A47] hover:border-[#0D4F8B] hover:bg-[#E8F2FC]/50 transition-colors"
          >
            All Pillars
          </Link>
          {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((id) => (
            <Link
              key={id}
              to={`/work/${id}`}
              aria-current={activePillar === id ? "page" : undefined}
              className={`inline-flex min-h-[44px] items-center rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                activePillar === id
                  ? "bg-[#0D4F8B] text-white"
                  : "border border-[#E3E7EC] bg-white text-[#0E2A47] hover:border-[#0D4F8B] hover:bg-[#E8F2FC]/50"
              }`}
            >
              {PILLAR_LABELS[id]}
            </Link>
          ))}
        </nav>
      </InteriorHero>

      {/* Clean 2-Column Overview */}
      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <Reveal className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {!allPillarApprovedWithheld ? (
              <div className="overflow-hidden rounded-2xl border border-[#E3E7EC]">
                <img
                  src={details.image}
                  alt={details.alt}
                  width={800}
                  height={598}
                  loading="eager"
                  decoding="async"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-[#E3E7EC] bg-[#F8F4E8] p-6 text-center text-sm text-[#526273]">
                Photos for this focus area are currently withheld following consent withdrawal.
              </div>
            )}

            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
                  Overview
                </p>
                <h2 className="mt-2 font-serif-display text-3xl font-bold text-[#0E2A47]">
                  Program Goal &amp; Field Approach
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#526273]">{details.goal}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#136F4A]">
                  Field Approach
                </p>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#526273]">
                  {details.approach}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-8 border-t border-[#E3E7EC] pt-6">
                <div>
                  <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47]">
                    {approvedEntries.length}
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-[#526273]">
                    Approved reports
                  </p>
                </div>
                <div>
                  <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47]">
                    {totalServed.toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-[#526273]">
                    People served
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {activePillar === "basic-human-needs" && !homeRepairWithheld && (
        <section className="border-t border-[#E3E7EC] bg-[#F8F4E8]/60 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <Reveal>
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#136F4A]">
                    Guadalcanal Field Crew
                  </p>
                  <h2 className="mt-2 font-serif-display text-3xl font-bold text-[#0E2A47]">
                    Home Repair: Before &amp; After
                  </h2>
                  <p className="mt-1.5 text-sm sm:text-base text-[#526273]">
                    Replacing damaged corrugated shelters with elevated, storm-safe homes and clean
                    water tanks.
                  </p>
                </div>
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <figure className="relative overflow-hidden rounded-xl border border-[#E3E7EC] bg-white">
                  <span className="absolute top-3 left-3 z-10 rounded-full bg-[#0E2A47]/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                    Before
                  </span>
                  <img
                    src="/images/real-home-repair-before.webp"
                    alt="Leaning corrugated iron structure before SR&C structural home repair"
                    width={900}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <figcaption className="px-5 py-3.5 text-xs font-medium text-[#526273]">
                    Before — Damaged tin shelter exposed to heavy rain and storms
                  </figcaption>
                </figure>

                <figure className="relative overflow-hidden rounded-xl border border-[#E3E7EC] bg-white">
                  <span className="absolute top-3 left-3 z-10 rounded-full bg-[#136F4A]/95 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                    After
                  </span>
                  <img
                    src="/images/real-home-repair-after.webp"
                    alt="Completed blue elevated cyclone-safe home with covered porch and rainwater tank"
                    width={900}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <figcaption className="px-5 py-3.5 text-xs font-medium text-[#136F4A]">
                    After — Elevated cyclone-resilient home with covered porch &amp; rainwater tank
                  </figcaption>
                </figure>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Field Records */}
      <section className="border-t border-[#E3E7EC] bg-[#F8F4E8]/60 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
                  Verified Entries
                </p>
                <h2 className="mt-2 font-serif-display text-3xl font-bold text-[#0E2A47]">
                  Field Records
                </h2>
              </div>
              <Link
                to={`/contact?pillar=${activePillar}&source=/work/${activePillar}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0D4F8B] hover:underline"
              >
                <span>Support this pillar</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {entries.length === 0 ? (
              <div className="mt-8 rounded-xl border border-[#E3E7EC] bg-white p-8 text-center text-sm text-[#526273]">
                No public field records are currently visible for this pillar.
              </div>
            ) : (
              <div
                className={`mt-8 grid gap-6 ${
                  entries.length >= 3
                    ? "md:grid-cols-2 xl:grid-cols-3"
                    : entries.length === 2
                      ? "md:grid-cols-2"
                      : "max-w-3xl"
                }`}
              >
                {entries.map((entry) => {
                  const showUniquePhoto =
                    Boolean(entry.photoUrl) && !alreadyDisplayedPhotos.has(entry.photoUrl!);
                  return (
                    <article
                      key={entry.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-[#E3E7EC] bg-white shadow-2xs transition-shadow hover:shadow-md"
                    >
                      <div className="p-6">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-lg font-bold text-[#0E2A47]">
                            {entry.projectOrBusiness}
                          </h3>
                          <span className="text-xs text-[#526273] tabular-nums">
                            {entry.siteName} · {entry.date}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-[#526273]">{entry.note}</p>
                        <div className="mt-4 flex flex-wrap gap-4 border-t border-[#E3E7EC] pt-3 text-xs text-[#526273] tabular-nums">
                          <span>
                            {entry.peopleServed > 0 ? (
                              <>
                                People served:{" "}
                                <strong className="text-[#0E2A47]">
                                  {entry.peopleServed.toLocaleString()}
                                </strong>
                              </>
                            ) : (
                              <>
                                Stage: <strong className="text-[#0E2A47]">Pre-launch pilot</strong>
                              </>
                            )}
                          </span>
                          {entry.consentPersonName && <span>Team: {entry.consentPersonName}</span>}
                          <span className="ml-auto font-semibold text-[#0D4F8B]">{entry.id}</span>
                        </div>
                      </div>

                      {showUniquePhoto && entry.photoUrl && (
                        <div className="overflow-hidden">
                          <img
                            src={entry.photoUrl}
                            alt={entry.photoAlt ?? entry.projectOrBusiness}
                            width={800}
                            height={598}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* External Sources */}
      <section className="border-t border-[#E3E7EC] bg-white pt-14 pb-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47]">External Sources</h2>
          <p className="mt-1 text-sm text-[#526273]">
            Official government and multilateral data.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {details.resources.map((res) => (
              <a
                key={res.href + res.title}
                href={res.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[44px] items-start justify-between gap-4 rounded-xl border border-[#E3E7EC] bg-white p-5 transition-colors hover:border-[#0D4F8B]"
              >
                <div>
                  <p className="text-sm font-bold text-[#0E2A47] group-hover:text-[#0D4F8B] transition-colors">
                    {res.title}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#526273]">{res.subtitle}</p>
                </div>
                <ExternalLink
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#526273] group-hover:text-[#0D4F8B]"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
