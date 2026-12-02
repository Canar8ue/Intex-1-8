import { usePrototype } from "../../context/PrototypeContext";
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
  const leaders: LeaderCard[] = [
    {
      name: "Corey & Janis Lindley",
      role: "Co-Founders & Directors, Orchard Charities · Client Sponsors",
      email: "partnerships@solomonriseandcare.com",
      detail:
        "Corey served as CFO & CEO of dōTERRA and CFO of Nu Skin (NYSE: NUS); Janis founded Bridle Up Hope Mapleton and Hope4Orem. Founded SRCA during their 18-month Solomon Islands mission.",
      photo: "/images/team-corey-janis.webp",
      initials: "CJ",
      badgeTone: "bg-[#E8F0F8] text-[#0F4477]"
    },
    {
      name: "Devin Lindley",
      role: "Advisory Board · CFO, Skill Struck",
      email: "contact@solomonriseandcare.com",
      detail:
        "CFO & Treasurer at Skill Struck; former VP at Orchard Ventures; BYU BS Accounting & Wharton MBA '24 (Director's List).",
      initials: "DL",
      badgeTone: "bg-[#E8F0F8] text-[#0F4477]"
    },
    {
      name: "Honiara Operations Team",
      role: `${metrics.localEmployees} Local Employees · Guadalcanal`,
      email: "field@solomonriseandcare.com",
      detail: "Local Church members and field officers running WASH builds, school aid, and home repair crews.",
      photo: "/images/team-honiara-officers.webp",
      initials: "HO",
      badgeTone: "bg-[#E8F4EE] text-[#175C3E]"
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
    <div className="bg-white">
      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-14 sm:px-6 lg:px-8 xl:px-12 xl:py-16 space-y-16">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
            {SRCA_ORGANIZATION.registration} · “{SRCA_ORGANIZATION.motto}”
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            About SRCA
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
            <strong className="font-semibold text-[#111820]">
              Dignity, faith, and self-reliance.
            </strong>{" "}
            Founded in {SRCA_PROGRAM_BASELINE.foundedYear} after Corey &amp; Janis Lindley&apos;s
            18-month Solomon Islands mission, SRCA employs{" "}
            {SRCA_PROGRAM_BASELINE.localEmployees} local staff from Honiara ({SRCA_ORGANIZATION.physicalAddress}),
            funded primarily by {ORCHARD_CHARITIES_990PF.name}.
          </p>
        </header>

        <figure className="space-y-3">
          <img
            src="/images/real-honiara-team.webp?v=8"
            width={1120}
            height={700}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            alt="Solomon Rise and Care Association Honiara operations team at the Ace Compound office"
            className="mx-auto aspect-[16/10] w-full max-w-5xl xl:max-w-6xl rounded-2xl object-cover shadow-xs"
          />
          <figcaption className="text-center text-xs text-[#4E5D6C]">
            SR&amp;C Honiara operations office · {SRCA_ORGANIZATION.physicalAddress}.
          </figcaption>
        </figure>

        <section className="grid gap-6 xl:gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 xl:p-7">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F4477]">Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">
              Bridge need and opportunity across the Solomon Islands with dignity, faith, and
              self-reliance.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 xl:p-7">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#175C3E]">
              Who We Serve
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">
              Latter-day Saints in the Solomon Islands, and neighbors as local Church leaders
              direct.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 xl:p-7">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F4477]">
              How Needs Are Found
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">
              Local Church leaders, Relief Society sisters, and ministering teams identify families
              in need.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 xl:p-7">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#175C3E]">
              How It&apos;s Run
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">
              Local Honiara staff funded mainly by Orchard Charities, building toward
              self-sustaining pilots.
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-[#E2E8EE] bg-white p-7">
          <h2 className="text-2xl font-bold text-[#111820]">Partners &amp; Ecosystem</h2>
          <ul className="mt-4 divide-y divide-[#E2E8EE] text-sm text-[#4E5D6C]">
            {partners.map((p) => (
              <li key={p} className="py-3 first:pt-0 last:pb-0 font-medium text-[#111820]">
                {p}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#111820]">Leadership, Advisors &amp; Contacts</h2>
          <div className="mt-6 grid gap-5 xl:gap-7 sm:grid-cols-2">
            {leaders.map((leader) => (
              <div
                key={leader.name}
                className="flex items-start gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-5 xl:p-7"
              >
                {leader.photo ? (
                  <img
                    src={leader.photo}
                    alt={leader.name}
                    width={160}
                    height={160}
                    loading="lazy"
                    decoding="async"
                    className="h-14 w-14 shrink-0 rounded-full object-cover border border-[#E2E8EE]"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#E2E8EE] text-sm font-bold tracking-wide ${leader.badgeTone}`}
                  >
                    {leader.initials}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-[#111820]">{leader.name}</p>
                  <p className="text-xs font-medium text-[#0F4477]">{leader.role}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4E5D6C]">{leader.detail}</p>
                  <a
                    href={`mailto:${leader.email}`}
                    className="mt-1.5 block truncate text-xs font-medium text-[#0F4477] hover:underline"
                  >
                    {leader.email}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
