export function AboutPage() {
  const leaders = [
    { name: "Samuel Kere", role: "In-Country Operations Director (Honiara)", email: "samuel.kere@solomonriseandcare.com" },
    { name: "Tanner Abbott", role: "U.S. Board & Partner Liaison", email: "tanner@solomonriseandcare.com" },
    { name: "Doreen Lilo", role: "Western Province Field Coordinator", email: "doreen.lilo@solomonriseandcare.com" }
  ];

  const partners = [
    "BYU Information Systems Capstone Teams",
    "Pacific Resilience Foundation (Grant Review)",
    "Honiara Technical Trades Guild",
    "Malaita Provincial School Network"
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-12">
      <header className="border-b border-[#DCDFD9] pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0E5A58]">About SRCA</p>
        <h1 className="mt-2 text-3xl font-bold text-[#141615] sm:text-4xl">
          Built in the Solomon Islands for lasting community capacity.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#4B5552]">
          Established in 2025 by founders serving in the Solomon Islands, Solomon Rise &amp; Care
          Association now employs approximately 115 staff across Guadalcanal, Malaita, Western
          Province, and Isabel.
        </p>
      </header>

      <section className="grid gap-8 md:grid-cols-2">
        <div className="rounded-lg border border-[#DCDFD9] bg-[#F7F7F5] p-6">
          <h2 className="text-xl font-bold text-[#141615]">Legal Status &amp; Stewardship</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#4B5552]">
            <li>Registered charitable association operating in the Solomon Islands (est. 2025).</li>
            <li>Direct ownership of domain, AWS cloud infrastructure, and field data records.</li>
            <li>Explicit photo and story consent policy with guardian verification for minors.</li>
          </ul>
        </div>

        <div className="rounded-lg border border-[#DCDFD9] bg-white p-6">
          <h2 className="text-xl font-bold text-[#141615]">Current Partners</h2>
          <ul className="mt-3 space-y-2 text-sm text-[#4B5552]">
            {partners.map((p) => (
              <li key={p} className="border-b border-[#EFEFEA] pb-2 last:border-b-0">
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-[#141615]">Board &amp; Named Contacts</h2>
        <div className="mt-4 divide-y divide-[#DCDFD9] border-y border-[#DCDFD9]">
          {leaders.map((leader) => (
            <div
              key={leader.email}
              className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-semibold text-[#141615]">{leader.name}</p>
                <p className="text-sm text-[#4B5552]">{leader.role}</p>
              </div>
              <span className="text-sm font-medium text-[#0E5A58]">{leader.email}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
