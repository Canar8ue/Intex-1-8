import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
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
    <div className="bg-[#FAF7F0]">
      {/* Act 1: Origin & Purpose */}
      <section className="bg-[#FAF7F0] py-16 sm:py-22 border-b border-[#E4DDD0]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 xl:px-12 space-y-12">
          <Reveal>
            <header className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
                {SRCA_ORGANIZATION.registration} · “{SRCA_ORGANIZATION.motto}”
              </p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.25rem] leading-[1.08]">
                Opportunity with dignity across the islands.
              </h1>
              <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#4E5D6C] max-w-[62ch]">
                Founded in {SRCA_PROGRAM_BASELINE.foundedYear} after Corey &amp; Janis Lindley&apos;s
                18-month Solomon Islands mission, Solomon Rise &amp; Care Association employs{" "}
                <strong className="font-semibold text-[#111820]">
                  {SRCA_PROGRAM_BASELINE.localEmployees} local staff
                </strong>{" "}
                from Honiara ({SRCA_ORGANIZATION.physicalAddress}), funded primarily by{" "}
                {ORCHARD_CHARITIES_990PF.name}.
              </p>
            </header>
          </Reveal>

          <Reveal delay={1}>
            <figure className="space-y-3">
              <div className="srca-card overflow-hidden rounded-3xl">
                <img
                  src="/images/real-honiara-team.webp?v=8"
                  width={1120}
                  height={700}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  alt="Solomon Rise and Care Association Honiara operations team at the Ace Compound office"
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
              <figcaption className="text-xs text-[#4E5D6C]">
                SR&amp;C Honiara operations office · {SRCA_ORGANIZATION.physicalAddress}.
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* Act 2: How We Work (Calm Borderless 2x2 Typographic Grid) */}
      <section className="bg-white py-16 sm:py-22 border-b border-[#E4DDD0]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 xl:px-12">
          <Reveal>
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
                How our work stays local
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#4E5D6C]">
                Every program starts with trusted neighborhood leadership and builds toward durable local ownership.
              </p>
            </div>
          </Reveal>

          <Reveal delay={1} className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2 border-t border-[#E4DDD0] pt-10">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#0F4477]">Mission</h3>
              <p className="mt-2.5 text-base leading-relaxed text-[#111820] max-w-[46ch]">
                Bridge need and opportunity across the Solomon Islands with dignity, faith, and
                self-reliance.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#175C3E]">
                Who We Serve
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-[#111820] max-w-[46ch]">
                Latter-day Saints in the Solomon Islands, and neighbors as local Church leaders
                direct.
              </p>
            </div>
            <div className="border-t border-[#E4DDD0] pt-8">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#0F4477]">
                How Needs Are Found
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-[#111820] max-w-[46ch]">
                Local Church leaders, Relief Society sisters, and ministering teams identify families
                in need.
              </p>
            </div>
            <div className="border-t border-[#E4DDD0] pt-8">
              <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#175C3E]">
                How It&apos;s Run
              </h3>
              <p className="mt-2.5 text-base leading-relaxed text-[#111820] max-w-[46ch]">
                Local Honiara staff funded mainly by Orchard Charities, building toward
                self-sustaining pilots.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Act 3: People Behind the Work & Restrained Live Impact */}
      <section className="bg-[#EEF4F0] py-16 sm:py-22 border-b border-[#DCE6DF]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 xl:px-12 space-y-16">
          {/* Editorial Spotlight: Co-Founders & Honiara Team */}
          <Reveal className="grid gap-10 lg:grid-cols-2 lg:gap-12">
            <article className="srca-card overflow-hidden rounded-3xl flex flex-col sm:flex-row lg:flex-col xl:flex-row">
              <img
                src={founders.photo}
                alt={founders.name}
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
                className="h-56 w-full sm:w-48 lg:w-full xl:w-48 shrink-0 object-cover"
              />
              <div className="p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F4477]">
                    {founders.role}
                  </p>
                  <h2 className="mt-1.5 text-xl font-bold text-[#111820]">{founders.name}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4E5D6C]">{founders.detail}</p>
                </div>
                <a
                  href={`mailto:${founders.email}`}
                  className="mt-4 inline-block text-xs font-semibold text-[#0F4477] hover:underline"
                >
                  {founders.email}
                </a>
              </div>
            </article>

            <article className="srca-card overflow-hidden rounded-3xl flex flex-col sm:flex-row lg:flex-col xl:flex-row">
              <img
                src={honiaraTeam.photo}
                alt={honiaraTeam.name}
                width={320}
                height={320}
                loading="lazy"
                decoding="async"
                className="h-56 w-full sm:w-48 lg:w-full xl:w-48 shrink-0 object-cover"
              />
              <div className="p-6 sm:p-7 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#175C3E]">
                    {honiaraTeam.role}
                  </p>
                  <h2 className="mt-1.5 text-xl font-bold text-[#111820]">{honiaraTeam.name}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4E5D6C]">
                    {honiaraTeam.detail}
                  </p>
                </div>
                <a
                  href={`mailto:${honiaraTeam.email}`}
                  className="mt-4 inline-block text-xs font-semibold text-[#0F4477] hover:underline"
                >
                  {honiaraTeam.email}
                </a>
              </div>
            </article>
          </Reveal>

          {/* Restrained 3-Stat Typographic Callout */}
          <Reveal className="border-y border-[#CBDAD0] py-10">
            <div className="grid gap-8 sm:grid-cols-3 text-center">
              <div>
                <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl">
                  <CountUpNumber value={metrics.localEmployees} />
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4E5D6C]">
                  Local Honiara Staff
                </p>
              </div>
              <div>
                <p className="text-4xl font-bold font-serif-display tabular-nums text-[#0F4477] sm:text-5xl">
                  <CountUpNumber value={metrics.childrenInSchool} />
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4E5D6C]">
                  Students Kept in School
                </p>
              </div>
              <div>
                <p className="text-4xl font-bold font-serif-display tabular-nums text-[#175C3E] sm:text-5xl">
                  <CountUpNumber value={metrics.washPeopleServed} suffix="+" />
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#4E5D6C]">
                  People with Clean Water
                </p>
              </div>
            </div>
          </Reveal>

          {/* Additional Advisors & Engineering Contacts */}
          <Reveal>
            <h2 className="text-2xl font-bold text-[#111820]">Advisory &amp; University Desk</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {additionalLeads.map((leader) => (
                <div
                  key={leader.name}
                  className="srca-card flex items-start gap-4 rounded-2xl p-6"
                >
                  <div
                    aria-hidden="true"
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E4DDD0] text-sm font-bold tracking-wide ${leader.badgeTone}`}
                  >
                    {leader.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-[#111820]">{leader.name}</p>
                    <p className="text-xs font-medium text-[#0F4477]">{leader.role}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#4E5D6C]">{leader.detail}</p>
                    <a
                      href={`mailto:${leader.email}`}
                      className="mt-2 block truncate text-xs font-semibold text-[#0F4477] hover:underline"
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

      {/* Act 4: Partners & Pathways Forward */}
      <section className="bg-[#FAF7F0] py-16 sm:py-22">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 xl:px-12">
          <Reveal className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div>
              <h2 className="text-3xl font-bold text-[#111820]">Partners &amp; Ecosystem</h2>
              <ul className="mt-6 divide-y divide-[#E4DDD0] border-y border-[#E4DDD0] text-sm">
                {partners.map((p) => (
                  <li key={p} className="py-4 font-medium text-[#111820]">
                    {p}
                  </li>
                ))}
              </ul>
            </div>

            <div className="srca-card rounded-3xl p-8 space-y-4">
              <h2 className="text-2xl font-bold text-[#111820]">
                Build experience. Create lasting opportunity.
              </h2>
              <p className="text-sm leading-relaxed text-[#4E5D6C]">
                Jobs come before independent business ownership. Partner with our Honiara staff,
                support school fees and WASH builds, or sponsor a university team milestone.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  to="/get-involved"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0B335A] transition-colors"
                >
                  Build alongside us
                </Link>
                <Link
                  to="/accountability"
                  className="srca-link-underline text-sm font-semibold text-[#0F4477]"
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
