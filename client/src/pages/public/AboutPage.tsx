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
    role: "Co-Founders & Directors, Orchard Charities",
    email: "partnerships@solomonriseandcare.com",
    detail:
      "Former dōTERRA CEO/CFO and Nu Skin CFO; founder of Bridle Up Hope Mapleton. Started SRCA after an 18-month Solomon Islands mission.",
    photo: "/images/team-corey-janis.webp"
  };

  const honiaraTeam = {
    name: "Honiara Operations Team",
    role: `${metrics.localEmployees} Local Staff · Guadalcanal`,
    email: "field@solomonriseandcare.com",
    detail:
      "Local officers running WASH builds, school aid, and home repair crews across Guadalcanal and outer islands.",
    photo: "/images/team-honiara-officers.webp"
  };

  const additionalLeads: LeaderCard[] = [
    {
      name: "Devin Lindley",
      role: "Advisory Board · CFO, Skill Struck",
      email: "contact@solomonriseandcare.com",
      detail: "CFO at Skill Struck; former VP at Orchard Ventures (BYU, Wharton MBA).",
      initials: "DL",
      badgeTone: "bg-[#E8F2FC] text-[#0D4F8B]"
    },
    {
      name: "Tanner Abbott & Austin Pence",
      role: "BYU IS Engineering & University Desk",
      email: "universities@solomonriseandcare.com",
      detail: "Supporting offline field tools and university student projects.",
      initials: "TA",
      badgeTone: "bg-[#EBF4E7] text-[#136F4A]"
    }
  ];

  const partners = [
    "Orchard Charities (501(c)(3) · Orem, Utah)",
    "Local Church Leaders & Relief Society Teams (Honiara)",
    "Church P-13 Education Fund & BYU Pathway",
    "World Vision Solomon Islands (Makira Scoping)",
    "BYU Information Systems"
  ];

  const principles = [
    {
      label: "Mission",
      tone: "text-[#0D4F8B]",
      body: "Bridge need and opportunity with dignity, faith, and self-reliance."
    },
    {
      label: "Who We Serve",
      tone: "text-[#136F4A]",
      body: "Latter-day Saints in the Solomon Islands, and neighbors as local leaders direct."
    },
    {
      label: "How Needs Are Found",
      tone: "text-[#B83B28]",
      body: "Independent Solomon Islands trust partnering with local Church leaders, Relief Society teams, and P-13 education funds."
    },
    {
      label: "How It's Run",
      tone: "text-[#8A5A00]",
      body: "Local Honiara staff funded via Orchard Charities, building self-sustaining pilots."
    }
  ];

  return (
    <div className="bg-white">
      <InteriorHero
        tone="navy"
        eyebrow={`${SRCA_ORGANIZATION.registration} · “${SRCA_ORGANIZATION.motto}”`}
        title="About Solomon Rise & Care"
        maxWidth="6xl"
        align="center"
        summary={`Founded in ${SRCA_PROGRAM_BASELINE.foundedYear} in Honiara by Corey & Janis Lindley. ${metrics.localEmployees.toLocaleString()} local staff funded via ${ORCHARD_CHARITIES_990PF.name}.`}
      />

      {/* Clean 3-Column Quiet Serif KPI Strip */}
      <section className="border-b border-[#E3E7EC] bg-[#F8F4E8]/60 py-10 sm:py-12">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-6 sm:grid-cols-3 lg:px-8 text-center">
          <div>
            <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
              <CountUpNumber value={metrics.localEmployees} />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
              Local Honiara Staff
            </p>
          </div>
          <div>
            <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
              <CountUpNumber value={metrics.childrenInSchool} />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
              Students Kept in School
            </p>
          </div>
          <div>
            <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
              <CountUpNumber value={metrics.washPeopleServed} suffix="+" />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
              People with Clean Water
            </p>
          </div>
        </div>
      </section>

      {/* How Our Work Stays Local */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
              Our Model
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl">
              How our work stays local
            </h2>
          </Reveal>

          <Reveal delay={1} className="mt-8 grid gap-6 md:grid-cols-2">
            {principles.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-[#E3E7EC] bg-white p-7 shadow-2xs"
              >
                <h3 className={`text-xs font-semibold uppercase tracking-[0.18em] ${item.tone}`}>
                  {item.label}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[#0E2A47]">{item.body}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* People Behind the Work */}
      <section className="border-y border-[#E3E7EC] bg-[#F8F4E8]/60 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-6 lg:px-8 space-y-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
              Leadership
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-bold tracking-tight text-[#0E2A47]">
              People behind the work
            </h2>
          </div>

          <Reveal className="grid gap-6 lg:grid-cols-2">
            <article className="overflow-hidden rounded-xl border border-[#E3E7EC] bg-white shadow-2xs flex flex-col sm:flex-row">
              <img
                src={founders.photo}
                alt={founders.name}
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
                className="h-56 w-full sm:h-auto sm:w-44 shrink-0 object-cover"
              />
              <div className="p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0D4F8B]">
                    {founders.role}
                  </p>
                  <h3 className="mt-1.5 text-xl font-bold text-[#0E2A47]">{founders.name}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#526273]">{founders.detail}</p>
                </div>
                <a
                  href={`mailto:${founders.email}`}
                  className="mt-4 inline-block text-xs font-semibold text-[#0D4F8B] hover:underline"
                >
                  {founders.email}
                </a>
              </div>
            </article>

            <article className="overflow-hidden rounded-xl border border-[#E3E7EC] bg-white shadow-2xs flex flex-col sm:flex-row">
              <img
                src={honiaraTeam.photo}
                alt={honiaraTeam.name}
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
                className="h-56 w-full sm:h-auto sm:w-44 shrink-0 object-cover"
              />
              <div className="p-6 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#136F4A]">
                    {honiaraTeam.role}
                  </p>
                  <h3 className="mt-1.5 text-xl font-bold text-[#0E2A47]">{honiaraTeam.name}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#526273]">
                    {honiaraTeam.detail}
                  </p>
                </div>
                <a
                  href={`mailto:${honiaraTeam.email}`}
                  className="mt-4 inline-block text-xs font-semibold text-[#0D4F8B] hover:underline"
                >
                  {honiaraTeam.email}
                </a>
              </div>
            </article>
          </Reveal>

          <Reveal>
            <h3 className="font-serif-display text-2xl font-bold text-[#0E2A47]">
              Advisory &amp; University Desk
            </h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {additionalLeads.map((leader) => (
                <div
                  key={leader.name}
                  className="flex items-start gap-4 rounded-xl border border-[#E3E7EC] bg-white p-6 shadow-2xs"
                >
                  <div
                    aria-hidden="true"
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E3E7EC] text-sm font-bold tracking-wide ${leader.badgeTone}`}
                  >
                    {leader.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-[#0E2A47]">{leader.name}</p>
                    <p className="text-xs font-medium text-[#0D4F8B]">{leader.role}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#526273]">{leader.detail}</p>
                    <a
                      href={`mailto:${leader.email}`}
                      className="mt-2 block truncate text-xs font-semibold text-[#0D4F8B] hover:underline"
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

      {/* Partners & Pathways Forward */}
      <section className="bg-white pt-16 pb-24 sm:pt-20">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
                Community
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-bold text-[#0E2A47]">
                Partners &amp; Ecosystem
              </h2>
              <ul className="mt-6 divide-y divide-[#E3E7EC] border-y border-[#E3E7EC] text-sm">
                {partners.map((p) => (
                  <li key={p} className="py-4 font-medium text-[#0E2A47]">
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[#E3E7EC] bg-[#F8F4E8]/60 p-8 space-y-4">
              <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47]">
                Build lasting opportunity.
              </h2>
              <p className="text-sm leading-relaxed text-[#526273]">
                Fund school fees and WASH builds, mentor a local crew, or sponsor a university team.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/get-involved"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-[#0D4F8B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] transition-colors"
                >
                  Build alongside us
                </Link>
                <Link
                  to="/accountability"
                  className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[#0D4F8B] hover:underline"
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
