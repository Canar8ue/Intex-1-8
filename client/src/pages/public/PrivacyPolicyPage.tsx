export function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-6">
      <h1 className="text-3xl font-bold text-[#141615]">Privacy &amp; Consent Policy</h1>
      <p className="text-sm text-[#4B5552]">Effective November 2026 · Solomon Rise &amp; Care Association</p>

      <section className="space-y-2 text-sm leading-relaxed text-[#4B5552]">
        <h2 className="text-lg font-semibold text-[#141615]">1. Minimal Data Collection</h2>
        <p>
          SRCA collects only the contact and partnership fields required to respond to inquiries and
          coordinate verified field programs across the Solomon Islands and U.S. partner network.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-[#4B5552]">
        <h2 className="text-lg font-semibold text-[#141615]">2. Beneficiary &amp; Minor Photo Consent</h2>
        <p>
          Every published story or photograph carries an explicit consent timestamp and named
          consent record. Photos depicting minors require documented guardian consent. Consent can be
          withdrawn at any time by SRCA staff, immediately removing the item from public pages.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-[#4B5552]">
        <h2 className="text-lg font-semibold text-[#141615]">3. AI Processing Safeguards</h2>
        <p>
          Staff-assisted AI triage and reply drafting never receive beneficiary personal
          information or unconsented photos. Human staff review and approve all AI-assisted replies
          and donor updates before external delivery.
        </p>
      </section>
    </div>
  );
}
