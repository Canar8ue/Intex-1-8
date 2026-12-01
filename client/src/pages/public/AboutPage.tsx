import { ORCHARD_CHARITIES_990PF, SRCA_PROGRAM_BASELINE } from "../../data/solomonStatsData";

export function AboutPage() {
  const leaders = [
    {
      name: "Corey Lindley",
      role: "Co-Founder, Orchard Charities · Client Sponsor",
      email: "partnerships@solomonriseandcare.com",
      detail:
        "Former CFO/CEO across Nu Skin & dōTERRA (30+ yrs direct selling; started at Deloitte in 1987); served a Church mission in the Solomon Islands.",
      photo: "/images/team-samuel.webp"
    },
    {
      name: "Devin Lindley",
      role: "Advisory Board · CFO, Skill Struck",
      email: "contact@solomonriseandcare.com",
      detail:
        "BYU BS in Accounting, Wharton MBA; background in investment banking, private equity, venture investing, and K-12 CS education.",
      photo: "/images/team-tanner.webp"
    },
    {
      name: "Honiara Operations Team",
      role: `${SRCA_PROGRAM_BASELINE.localEmployees} Local Employees · Guadalcanal`,
      email: "field@solomonriseandcare.com",
      detail:
        "All members of the Church in the Solomon Islands, including local priesthood leaders coordinating WASH builds, school fees, and workshops.",
      photo: "/images/team-doreen.webp"
    },
    {
      name: "Tanner Abbott & Austin Pence",
      role: "BYU IS Engineering & University Desk",
      email: "universities@solomonriseandcare.com",
      detail:
        "BYU Information Systems team partnering with SRCA on low-bandwidth field capture, governance portals, and university challenges.",
      photo: "/images/team-austin.webp"
    }
  ];

  const partners = [
    "Orchard Charities (501(c)(3) Private Foundation · Orem, Utah)",
    "Local Church Leaders, Relief Society Sisters & Ministering Teams (Honiara)",
    "Authorized Church P-13 Education Fund & BYU Pathway Mentors",
    "World Vision Solomon Islands (Makira HER Project Scoping)",
    "Brigham Young University Information Systems Teams"
  ];

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
            About SRCA · Founded {SRCA_PROGRAM_BASELINE.foundedYear}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            Bridging the gap between need and opportunity with dignity, faith, and self-reliance.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
            Established in {SRCA_PROGRAM_BASELINE.foundedYear} by a couple serving a mission in the
            Solomon Islands, Solomon Rise &amp; Care Association now employs{" "}
            {SRCA_PROGRAM_BASELINE.localEmployees} local team members in Honiara funded primarily by{" "}
            {ORCHARD_CHARITIES_990PF.name}.
          </p>
        </header>

        <figure className="space-y-3">
          <img
            src="/images/real-honiara-team.webp"
            width={800}
            height={598}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            alt="Solomon Rise & Care Association Honiara local team with Corey Lindley inside the operations office"
            className="mx-auto aspect-[16/10] w-full max-w-4xl rounded-2xl object-cover shadow-xs"
          />
          <figcaption className="text-center text-xs text-[#4E5D6C]">
            SR&amp;C local Honiara team with Corey Lindley — Solomon Rise &amp; Care Association
            client brief, November 2026.
          </figcaption>
        </figure>

        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F4477]">Mission</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">
              Uplift families in the Solomon Islands by bridging the gap between need and
              opportunity, with dignity, faith, and self-reliance.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#175C3E]">
              Who We Serve
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">
              Members of The Church of Jesus Christ of Latter-day Saints in the Solomon Islands, and
              others in the community when Church leaders direct.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#0F4477]">
              How Needs Are Found
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">
              Local Church leaders, Relief Society sisters, and ministering visits identify the
              families most in need.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#175C3E]">
              How It&apos;s Run
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">
              A local team based in Honiara funded mainly by Orchard Charities to date, expanding its
              donor base and self-sustaining pilot enterprises.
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
          <p className="mt-1 text-sm text-[#4E5D6C]">
            Verified client leadership from the Fall 2026 INTEX kickoff brief and Honiara team.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {leaders.map((leader) => (
              <div
                key={leader.name}
                className="flex items-start gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-5"
              >
                <img
                  src={leader.photo}
                  alt={leader.name}
                  width={160}
                  height={160}
                  loading="lazy"
                  decoding="async"
                  className="h-14 w-14 shrink-0 rounded-full object-cover border border-[#E2E8EE]"
                />
                <div className="min-w-0">
                  <p className="font-bold text-[#111820]">{leader.name}</p>
                  <p className="text-xs font-medium text-[#0F4477]">{leader.role}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4E5D6C]">{leader.detail}</p>
                  <p className="mt-1.5 truncate text-xs font-medium text-[#0F4477]">
                    {leader.email}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
