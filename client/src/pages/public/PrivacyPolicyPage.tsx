export function PrivacyPolicyPage() {
  return (
    <div className="bg-[#FAF7F0]">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 xl:py-16 space-y-8">
        <header className="border-b border-[#E4DDD0] pb-6">
          <h1 className="text-3xl font-bold text-[#111820] sm:text-4xl">
            Privacy &amp; Consent Policy
          </h1>
          <p className="mt-2 text-sm text-[#4E5D6C]">
            Effective November 2026 · Solomon Rise &amp; Care Association
          </p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-[#4E5D6C]">
          <h2 className="text-lg font-bold text-[#111820]">Minimal Data Collection</h2>
          <p>
            SRCA collects only the contact details needed to answer inquiries and coordinate
            verified programs.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4E5D6C]">
          <h2 className="text-lg font-bold text-[#111820]">
            Beneficiary &amp; Minor Photo Consent
          </h2>
          <p>
            Published stories and photos require documented consent (guardian consent for minors)
            and can be withdrawn immediately at any time.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4E5D6C]">
          <h2 className="text-lg font-bold text-[#111820]">AI Processing Safeguards</h2>
          <p>
            Staff AI tools never receive beneficiary personal data or unconsented photos. Human
            staff review all replies before delivery.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4E5D6C]">
          <h2 className="text-lg font-bold text-[#111820]">Essential &amp; Preference Cookies</h2>
          <p>
            SRCA uses HttpOnly, SameSite=Lax session cookies (<code>srca_session</code> and{" "}
            <code>srca_field_session</code>) strictly for staff and field authentication, plus an
            optional preference cookie (<code>srca_cookie_consent</code>) to remember your banner
            choice. No advertising or third-party tracking cookies are used.
          </p>
        </section>
      </div>
    </div>
  );
}
