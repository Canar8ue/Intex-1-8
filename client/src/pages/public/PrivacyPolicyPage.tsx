import { InteriorHero } from "../../components/public/InteriorHero";

export function PrivacyPolicyPage() {
  return (
    <div className="bg-[#F8F4E8] pb-20">
      <InteriorHero
        tone="navy"
        eyebrow="Governance"
        title="Privacy & Consent Policy"
        summary="Effective November 2026 · Solomon Rise & Care Association"
      />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <section className="srca-card rounded-2xl p-6 sm:p-7 space-y-2 text-sm leading-relaxed text-[#526273]">
          <h2 className="text-lg font-bold text-[#0E2A47]">Minimal Data Collection</h2>
          <p>
            SRCA collects only the contact details needed to answer inquiries and coordinate
            verified programs.
          </p>
        </section>

        <section className="srca-card rounded-2xl p-6 sm:p-7 space-y-2 text-sm leading-relaxed text-[#526273]">
          <h2 className="text-lg font-bold text-[#0E2A47]">
            Beneficiary &amp; Minor Photo Consent
          </h2>
          <p>
            Published stories and photos require documented consent (guardian consent for minors)
            and can be withdrawn immediately at any time.
          </p>
        </section>

        <section className="srca-card rounded-2xl p-6 sm:p-7 space-y-2 text-sm leading-relaxed text-[#526273]">
          <h2 className="text-lg font-bold text-[#0E2A47]">AI Processing Safeguards</h2>
          <p>
            Staff AI tools never receive beneficiary personal data or unconsented photos. Human
            staff review all replies before delivery.
          </p>
        </section>

        <section className="srca-card rounded-2xl p-6 sm:p-7 space-y-2 text-sm leading-relaxed text-[#526273]">
          <h2 className="text-lg font-bold text-[#0E2A47]">Essential &amp; Preference Cookies</h2>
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
