import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { InteriorHero } from "../../components/public/InteriorHero";
import { CountUpNumber, Reveal } from "../../components/ui/MotionPrimitives";
import {
  ORCHARD_CHARITIES_990PF,
  SRCA_ORGANIZATION,
  SRCA_PROGRAM_BASELINE
} from "../../data/solomonStatsData";

interface LeaderCard {
  name: string;
  role: string;
  email: string;
  detail: string;
  photo?: string;
  initials: string;
  badgeTone: string;
}

export function AboutPage() {
  const { metrics } = usePrototype();

  const founders = {
    name: "Corey & Janis Lindley",
    role: "Co-Founders & Directors, Orchard Charities · Client Sponsors",
    email: "partnerships@solomonriseandcare.com",
    detail:
      "Corey served as CFO & CEO of dōTERRA and CFO of Nu Skin (NYSE: NUS); Janis founded Bridle Up Hope Mapleton and Hope4Orem. Founded SRCA during their 18-month Solomon Islands mission.",
    photo: "/images/team-corey-janis.webp"
  };

  const honiaraTeam = {
    name: "Honiara Operations Team",
    role: `${metrics.localEmployees} Local Employees · Guadalcanal`,
    email: "field@solomonriseandcare.com",
    detail:
      "Local Church members and field officers running WASH builds, school aid, and home repair crews across Guadalcanal and outer-island outreach.",
    photo: "/images/team-honiara-officers.webp"
  };

  const additionalLeads: LeaderCard[] = [
    {
      name: "Devin Lindley",
      role: "Advisory Board · CFO, Skill Struck",
      email: "contact@solomonriseandcare.com",
      detail:
        "CFO & Treasurer at Skill Struck; former VP at Orchard Ventures; BYU BS Accounting & Wharton MBA '24 (Director's List).",
      initials: "DL",
      badgeTone: "bg-[#E9F0F6] text-[#0F4477]"
    },
    {
      name: "Tanner Abbott & Austin Pence",
      role: "BYU IS Engineering & University Desk",
      email: "universities@solomonriseandcare.com",
      detail: "BYU IS team supporting offline field capture and university projects.",
      initials: "TA",
      badgeTone: "bg-[#E8F4EE] text-[#175C3E]"
    }
  ];

  const partners = [
    "Orchard Charities (501(c)(3) · Orem, Utah)",
    "Local Church Leaders & Relief Society Teams (Honiara)",
    "Church P-13 Education Fund & BYU Pathway",
    "World Vision Solomon Islands (Makira Scoping)",
    "BYU Information Systems"
  ];

  return (
    <div className="bg-[#F8F4E8]">
      {/* Act 1: Terracotta Hero & Origin */}
      <InteriorHero
        tone="terracotta"
        eyebrow={`${SRCA_ORGANIZATION.registration} · “${SRCA_ORGANIZATION.motto}”`}
        title="Opportunity with dignity across the islands."
        summary={`Founded in ${SRCA_PROGRAM_BASELINE.foundedYear} after Corey & Janis Lindley's 18-month Solomon Islands mission, SRCA employs ${SRCA_PROGRAM_BASELINE.localEmployees} local staff from Honiara (${SRCA_ORGANIZATION.physicalAddress}), funded primarily by ${ORCHARD_CHARITIES_990PF.name}.`}
        photoSrc="/images/real-honiara-team.webp?v=8"
        photoAlt="Solomon Rise and Care Association Honiara operations team at the Ace Compound office"
      />

      {/* Act 2: How We Work (Calm Borderless 2x2 Typographic Grid on Warm Sand) */}
      <section className="bg-[#F8F4E8] py-14 sm:py-18 border-b border-[#E3E7EC]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 xl:px-12">
          <Reveal>
            <div className="max-w-2xl">
              <h2 className="text-3xl font-extrabold tracking-tight text-[#0E2A47] sm:text-4xl">
                How our work stays local
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#526273]">
                Every program starts with trusted neighborhood leadership and builds toward durable local ownership.
              </p>
            </div>
          </Reveal>

          <Reveal delay={1} className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="srca-card rounded-2xl border-t-4 border-t-[#0D4F8B] p-6">
              <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0D4F8B]">Mission</h3>
              <p className="mt-2.5 text-base leading-relaxed text-[#0E2A47]">
                Bridge need and opportunity across the Solomon Islands with dignity, faith, and
                self-reliance.
              </p>
            </div>
            <div className="srca-card rounded-2xl border-t-4 border-t-[#136F4A] p-6">
              <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#136F4A]">
                Who We Serve
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-[#0E2A47]">
                Latter-day Saints in the Solomon Islands, and neighbors as local Church leaders
                direct.
              </p>
            </div>
            <div className="srca-card rounded-2xl border-t-4 border-t-[#B83B28] p-6">
              <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#B83B28]">
                How Needs Are Found
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-[#0E2A47]">
                Local Church leaders, Relief Society sisters, and ministering teams identify families
                in need.
              </p>
            </div>
            <div className="srca-card rounded-2xl border-t-4 border-t-[#8A5A00] p-6">
              <h3 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#8A5A00]">
                How It&apos;s Run
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-[#0E2A47]">
                Local Honiara staff funded mainly by Orchard Charities, building toward
                self-sustaining pilots.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Act 3: People Behind the Work & Restrained Live Impact */}
      <section className="bg-white py-16 sm:py-20 border-b border-[#E3E7EC]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 xl:px-12 space-y-14">
          <Reveal className="grid gap-8 lg:grid-cols-2 lg:gap-10">
            <article className="srca-card overflow-hidden rounded-2xl flex flex-col sm:flex-row">
              <img
                src={founders.photo}
                alt={founders.name}
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
                className="h-56 w-full sm:w-44 shrink-0 object-cover"
              />
              <div className="p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#0D4F8B]">
                    {founders.role}
                  </p>
                  <h2 className="mt-1.5 text-xl font-extrabold text-[#0E2A47]">{founders.name}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#526273]">{founders.detail}</p>
                </div>
                <a
                  href={`mailto:${founders.email}`}
                  className="mt-4 inline-block text-xs font-bold text-[#0D4F8B] hover:underline"
                >
                  {founders.email}
                </a>
              </div>
            </article>

            <article className="srca-card overflow-hidden rounded-2xl flex flex-col sm:flex-row">
              <img
                src={honiaraTeam.photo}
                alt={honiaraTeam.name}
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
                className="h-56 w-full sm:w-44 shrink-0 object-cover"
              />
              <div className="p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#136F4A]">
                    {honiaraTeam.role}
                  </p>
                  <h2 className="mt-1.5 text-xl font-extrabold text-[#0E2A47]">{honiaraTeam.name}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#526273]">
                    {honiaraTeam.detail}
                  </p>
                </div>
                <a
                  href={`mailto:${honiaraTeam.email}`}
                  className="mt-4 inline-block text-xs font-bold text-[#0D4F8B] hover:underline"
                >
                  {honiaraTeam.email}
                </a>
              </div>
            </article>
          </Reveal>

          <Reveal className="rounded-2xl border border-[#E3E7EC] bg-[#F8F4E8] py-8 px-6">
            <div className="grid gap-8 sm:grid-cols-3 text-center">
              <div>
                <p className="text-4xl font-extrabold tabular-nums text-[#0E2A47] sm:text-5xl">
                  <CountUpNumber value={metrics.localEmployees} />
                </p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#526273]">
                  Local Honiara Staff
                </p>
              </div>
              <div>
                <p className="text-4xl font-extrabold tabular-nums text-[#0D4F8B] sm:text-5xl">
                  <CountUpNumber value={metrics.childrenInSchool} />
                </p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#526273]">
                  Students Kept in School
                </p>
              </div>
              <div>
                <p className="text-4xl font-extrabold tabular-nums text-[#136F4A] sm:text-5xl">
                  <CountUpNumber value={metrics.washPeopleServed} suffix="+" />
                </p>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#526273]">
                  People with Clean Water
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <h2 className="text-2xl font-extrabold text-[#0E2A47]">Advisory &amp; University Desk</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {additionalLeads.map((leader) => (
                <div
                  key={leader.name}
                  className="srca-card flex items-start gap-4 rounded-2xl p-6"
                >
                  <div
                    aria-hidden="true"
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E3E7EC] text-sm font-bold tracking-wide ${leader.badgeTone}`}
                  >
                    {leader.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-[#0E2A47]">{leader.name}</p>
                    <p className="text-xs font-semibold text-[#0D4F8B]">{leader.role}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#526273]">{leader.detail}</p>
                    <a
                      href={`mailto:${leader.email}`}
                      className="mt-2 block truncate text-xs font-bold text-[#0D4F8B] hover:underline"
                    >
                      {leader.email}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Act 4: Partners & Pathways Forward (pb-24 for seamless wave) */}
      <section className="bg-[#EBF4E7] pt-16 pb-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 xl:px-12">
          <Reveal className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div>
              <h2 className="text-3xl font-extrabold text-[#0E2A47]">Partners &amp; Ecosystem</h2>
              <ul className="mt-6 divide-y divide-[#C9DFC3] border-y border-[#C9DFC3] text-sm">
                {partners.map((p) => (
                  <li key={p} className="py-4 font-semibold text-[#0E2A47]">
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="srca-card rounded-2xl p-8 space-y-4">
              <h2 className="text-2xl font-extrabold text-[#0E2A47]">
                Build experience. Create lasting opportunity.
              </h2>
              <p className="text-sm leading-relaxed text-[#526273]">
                Jobs come before independent business ownership. Partner with our Honiara staff,
                support school fees and WASH builds, or sponsor a university team milestone.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/get-involved"
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-[#136F4A] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0E5639] transition-colors"
                >
                  Build alongside us
                </Link>
                <Link
                  to="/accountability"
                  className="inline-flex items-center gap-1 text-sm font-bold text-[#0D4F8B] hover:underline"
                >
                  <span>990-PF filings</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
