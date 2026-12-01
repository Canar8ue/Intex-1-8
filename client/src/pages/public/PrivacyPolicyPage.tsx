export function PrivacyPolicyPage() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 space-y-8">
        <header className="border-b border-[#E2E8EE] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
            Privacy &amp; Consent
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#111820] sm:text-4xl">
            Privacy &amp; Consent Policy
          </h1>
          <p className="mt-2 text-sm text-[#4E5D6C]">
            Effective November 2026 · Solomon Rise &amp; Care Association
          </p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-[#4E5D6C]">
          <h2 className="text-lg font-bold text-[#111820]">Minimal Data Collection</h2>
          <p>
            SRCA collects only the contact and partnership fields required to respond to inquiries
            and coordinate verified field programs across the Solomon Islands and U.S. partner
            network.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4E5D6C]">
          <h2 className="text-lg font-bold text-[#111820]">
            Beneficiary &amp; Minor Photo Consent
          </h2>
          <p>
            Every published story or photograph carries an explicit consent timestamp and named
            consent record. Photos depicting minors require documented guardian consent. Consent can
            be withdrawn at any time by SRCA staff, immediately removing the item from public pages.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4E5D6C]">
          <h2 className="text-lg font-bold text-[#111820]">AI Processing Safeguards</h2>
          <p>
            Staff-assisted AI triage and reply drafting never receive beneficiary personal
            information or unconsented photos. Human staff review and approve all AI-assisted
            replies and donor updates before external delivery.
          </p>
        </section>
      </div>
    </div>
  );
}
