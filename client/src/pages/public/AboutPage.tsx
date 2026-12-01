export function AboutPage() {
  const leaders = [
    {
      name: "Samuel Kere",
      role: "In-Country Operations Director (Honiara)",
      email: "samuel.kere@solomonriseandcare.com",
      photo: "/images/team-samuel.webp"
    },
    {
      name: "Doreen Lilo",
      role: "Western Province Field Coordinator",
      email: "doreen.lilo@solomonriseandcare.com",
      photo: "/images/team-doreen.webp"
    },
    {
      name: "Tanner Abbott",
      role: "U.S. Board & Partner Liaison",
      email: "tanner@solomonriseandcare.com",
      photo: "/images/team-tanner.webp"
    },
    {
      name: "Austin Pence",
      role: "University Partnerships Coordinator",
      email: "austin@solomonriseandcare.com",
      photo: "/images/team-austin.webp"
    }
  ];

  const partners = [
    "BYU Information Systems Capstone Teams",
    "Pacific Resilience Foundation (Grant Review)",
    "Honiara Technical Trades Guild",
    "Malaita Provincial School Network"
  ];

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
            About SRCA
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            Built in the Solomon Islands for lasting community capacity.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
            Established in 2025 by founders serving in the Solomon Islands, Solomon Rise &amp; Care
            Association now employs roughly 115 staff across Guadalcanal, Malaita, Western Province,
            and Isabel.
          </p>
        </header>

        <img
          src="/images/about-islands-coast.webp"
          width={1200}
          height={514}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          alt="Sunrise over lush emerald hills and calm coastal lagoon in the Solomon Islands"
          className="aspect-[21/9] w-full rounded-2xl object-cover shadow-xs"
        />

        <section className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-7">
            <h2 className="text-2xl font-bold text-[#111820]">Legal Status &amp; Stewardship</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#4E5D6C]">
              <li>Registered charitable association operating in the Solomon Islands since 2025.</li>
              <li>Full organizational ownership of domain, cloud infrastructure, and field data.</li>
              <li>Explicit photo and story consent policy with guardian verification for minors.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-[#E2E8EE] bg-white p-7">
            <h2 className="text-2xl font-bold text-[#111820]">Current Partners</h2>
            <ul className="mt-4 divide-y divide-[#E2E8EE] text-sm text-[#4E5D6C]">
              {partners.map((p) => (
                <li key={p} className="py-3 first:pt-0 last:pb-0 font-medium text-[#111820]">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-[#111820]">Board &amp; Named Contacts</h2>
          <p className="mt-1 text-sm text-[#4E5D6C]">
            Direct points of contact in Honiara, Western Province, and the United States.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {leaders.map((leader) => (
              <div
                key={leader.email}
                className="flex items-center gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-5"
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
                  <p className="text-xs text-[#4E5D6C]">{leader.role}</p>
                  <p className="mt-1 truncate text-xs font-medium text-[#0F4477]">{leader.email}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
