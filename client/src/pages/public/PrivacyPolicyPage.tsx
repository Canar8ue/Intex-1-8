import { Link } from "react-router-dom";
import { Shield } from "lucide-react";
import { InteriorHero } from "../../components/public/InteriorHero";
import { ORCHARD_CHARITIES_990PF, SRCA_ORGANIZATION } from "../../data/solomonStatsData";

const TOC_ITEMS = [
  { id: "collection", label: "Data We Collect" },
  { id: "no-sale", label: "No Sale or Ad Tracking" },
  { id: "children", label: "Minors & Photo Consent" },
  { id: "state-rights", label: "Your Privacy Rights" },
  { id: "communications", label: "Communications & AI Safeguards" },
  { id: "cookies-contact", label: "Cookies & Contact" }
];

export function PrivacyPolicyPage() {
  return (
    <div className="bg-white pb-24">
      <InteriorHero
        tone="navy"
        eyebrow="Solomon Rise & Care · Legal"
        title="Privacy & Consent Policy"
        maxWidth="4xl"
        align="left"
        icon={<Shield className="h-7 w-7" />}
        summary="Effective November 2026 · Solomon Rise & Care Association & Orchard Charities"
      />

      <div className="mx-auto max-w-4xl px-6 lg:px-8 pt-10 space-y-10">
        <p className="border-b border-[#E3E7EC] pb-8 text-base sm:text-lg leading-relaxed text-[#526273]">
          Solomon Rise &amp; Care Association and our U.S. funding partner,{" "}
          {ORCHARD_CHARITIES_990PF.name}, believe that the families we serve and the donors who
          support our work deserve clear, plain-language transparency about how personal information
          is collected, used, and protected.
        </p>

        {/* Table of Contents */}
        <nav
          aria-label="Table of contents"
          className="rounded-xl border border-[#E3E7EC] bg-[#F8F4E8]/60 p-6 sm:p-7"
        >
          <h2 className="text-base font-bold text-[#0E2A47]">Table of Contents</h2>
          <ol className="mt-4 list-decimal list-inside space-y-2 text-sm text-[#526273]">
            {TOC_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="font-medium text-[#0D4F8B] hover:underline underline-offset-2"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Policy Sections */}
        <div className="space-y-10 pt-2">
          <section
            id="collection"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              Notice at Collection &amp; Data Minimization
            </h2>
            <p>
              We collect only the personal information you voluntarily submit through our Contact,
              Donation Pledge, Major-Gift Callback, or University Project Board forms (such as name,
              email address, optional phone number, organization, and inquiry message). We do not
              collect payment card numbers or Social Security numbers on this website. Inquiry
              records are reviewed annually and deleted earlier upon request.
            </p>
            <p>
              <strong className="font-semibold text-[#0E2A47]">Service providers:</strong> Site
              infrastructure and email delivery run on Amazon Web Services (U.S.{" "}
              <code>us-east-2</code> Region), Amazon SES, and Cloudflare for HTTPS security and
              privacy-first aggregate performance metrics.
            </p>
          </section>

          <section
            id="no-sale"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              No Sale or Sharing &amp; Global Privacy Control (GPC)
            </h2>
            <p>
              We <strong className="font-semibold text-[#0E2A47]">never sell or share</strong>{" "}
              personal information for money or cross-context behavioral advertising, and we do not
              run third-party ad trackers. Our site and API automatically detect and honor browser{" "}
              <strong className="font-semibold text-[#0E2A47]">
                Global Privacy Control (<code>Sec-GPC</code>)
              </strong>{" "}
              opt-out signals by restricting cookies strictly to essential operation.
            </p>
          </section>

          <section
            id="children"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              Children&apos;s Privacy (COPPA) &amp; Beneficiary Photo Consent
            </h2>
            <p>
              In compliance with the U.S. Children&apos;s Online Privacy Protection Act (COPPA, 15
              U.S.C. § 6501), this website and its online forms are{" "}
              <strong className="font-semibold text-[#0E2A47]">
                not directed to children under 13
              </strong>
              , and we do not knowingly collect online personal information from children under 13.
              If you believe a child under 13 submitted information online, email us for immediate
              deletion.
            </p>
            <p>
              For on-island program documentation in the Solomon Islands, any published photograph
              or story requires documented consent (with verifiable parent or guardian consent for
              minors). Consent can be withdrawn at any time—immediately returning HTTP 403 on media
              assets and redacting personal narratives while preserving aggregate program totals.
            </p>
          </section>

          <section
            id="state-rights"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              U.S. State Privacy Rights (Utah UCPA, California CCPA/CPRA &amp; Other States)
            </h2>
            <p>
              Residents of Utah, California, Colorado, Connecticut, Virginia, Texas, and other U.S.
              states with privacy statutes have the right to know what personal information we hold,
              request access or portability, request correction or deletion, and opt out of
              communications without discrimination. We verify and fulfill privacy requests within{" "}
              <strong className="font-semibold text-[#0E2A47]">15 business days</strong>.
            </p>
          </section>

          <section
            id="communications"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              Email (CAN-SPAM), Phone Callbacks (TCPA) &amp; AI Safeguards
            </h2>
            <p>
              When you opt in to updates or request a major-gift phone/email callback, you consent
              to communication from SRCA and {ORCHARD_CHARITIES_990PF.name} regarding your request.
              You may opt out anytime by replying &ldquo;Unsubscribe&rdquo; or &ldquo;STOP&rdquo;,
              or by emailing{" "}
              <a
                href="mailto:contact@solomonriseandcare.com?subject=Opt-Out%20Request"
                className="font-semibold text-[#0D4F8B] underline"
              >
                contact@solomonriseandcare.com
              </a>
              . Staff AI triage tools never receive beneficiary personal data or unconsented photos,
              and staff review every external reply before sending.
            </p>
          </section>

          <section
            id="cookies-contact"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              Essential Cookies &amp; Contact
            </h2>
            <p>
              HttpOnly session cookies (<code>srca_session</code>, <code>srca_field_session</code>)
              handle staff authentication and <code>srca_cookie_consent</code> stores your
              preference choice. To withdraw photo consent or exercise any U.S. privacy right, email{" "}
              <a
                href="mailto:contact@solomonriseandcare.com?subject=Privacy%20or%20Consent%20Request"
                className="font-semibold text-[#0D4F8B] underline"
              >
                contact@solomonriseandcare.com
              </a>{" "}
              or use our{" "}
              <Link to="/contact" className="font-semibold text-[#0D4F8B] underline">
                contact form
              </Link>
              .
            </p>
            <p className="text-xs text-[#526273] pt-1">
              Physical Contacts: {SRCA_ORGANIZATION.legalName} ({SRCA_ORGANIZATION.physicalAddress})
              · U.S. Partner: {ORCHARD_CHARITIES_990PF.name} (EIN {ORCHARD_CHARITIES_990PF.ein},{" "}
              {ORCHARD_CHARITIES_990PF.cityState}).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
