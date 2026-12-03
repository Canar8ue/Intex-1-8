import { Link } from "react-router-dom";
import { Scale } from "lucide-react";
import { InteriorHero } from "../../components/public/InteriorHero";
import { ORCHARD_CHARITIES_990PF, SRCA_ORGANIZATION } from "../../data/solomonStatsData";

const TOC_ITEMS = [
  { id: "structure", label: "Legal Structure & Deductibility" },
  { id: "no-advice", label: "Educational Information Only" },
  { id: "receipts", label: "Written Tax Receipts" },
  { id: "ip", label: "Media & Intellectual Property" },
  { id: "governing-law", label: "External Links & Governing Law" }
];

export function TermsPage() {
  return (
    <div className="bg-white pb-24">
      <InteriorHero
        tone="navy"
        eyebrow="Solomon Rise & Care · Legal"
        title="Terms of Use & Legal Disclaimers"
        maxWidth="4xl"
        align="left"
        icon={<Scale className="h-7 w-7" />}
        summary="Effective November 2026 · Solomon Rise & Care Association & Orchard Charities"
      />

      <div className="mx-auto max-w-4xl px-6 lg:px-8 pt-10 space-y-10">
        <p className="border-b border-[#E3E7EC] pb-8 text-base sm:text-lg leading-relaxed text-[#526273]">
          These terms explain the legal relationship between {SRCA_ORGANIZATION.legalName} in the
          Solomon Islands and {ORCHARD_CHARITIES_990PF.name} in the United States, along with tax
          acknowledgment rules and acceptable use of this site.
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

        <div className="space-y-10 pt-2">
          <section
            id="structure"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              Two-Entity Legal Structure &amp; U.S. Tax Deductibility
            </h2>
            <p>
              This website presents the humanitarian work of{" "}
              <strong className="font-semibold text-[#0E2A47]">
                {SRCA_ORGANIZATION.legalName}
              </strong>{" "}
              ({SRCA_ORGANIZATION.registration}, Honiara, Solomon Islands) alongside its U.S.
              charitable funding partner,{" "}
              <strong className="font-semibold text-[#0E2A47]">
                {ORCHARD_CHARITIES_990PF.name}
              </strong>{" "}
              (a U.S. IRS 501(c)(3) private foundation, EIN {ORCHARD_CHARITIES_990PF.ein}, based in{" "}
              {ORCHARD_CHARITIES_990PF.cityState}). U.S. federal income tax deductions are available
              only for qualified charitable contributions made directly to{" "}
              {ORCHARD_CHARITIES_990PF.name} in accordance with Internal Revenue Code § 170. Direct
              transfers to foreign charitable trusts are generally not U.S. tax-deductible.
            </p>
          </section>

          <section
            id="no-advice"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              No Tax, Legal, or Investment Advice
            </h2>
            <p>
              Information on this site regarding charitable pledges, wire transfers, Donor-Advised
              Funds (DAFs), Qualified Charitable Distributions (IRAs), appreciated securities, real
              estate, precious metals, fine art, and{" "}
              <strong className="font-semibold text-[#0E2A47]">IRS Form 8283</strong> is provided
              for general educational purposes only and does not constitute tax, legal, accounting,
              or investment advice. Donors should consult their own qualified CPA, tax advisor, or
              legal counsel regarding deductibility limits, valuation, and appraisal rules.
            </p>
          </section>

          <section
            id="receipts"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              No Goods or Services &amp; Written Receipts (IRC § 170(f)(8))
            </h2>
            <p>
              Unless explicitly stated in writing, no goods or services are provided in exchange for
              charitable contributions. {ORCHARD_CHARITIES_990PF.name} issues contemporaneous
              written tax acknowledgments for qualified gifts in compliance with IRC § 170(f)(8).
              Submitting a pledge or callback form on this website does not charge a payment card or
              create a binding financial obligation.
            </p>
          </section>

          <section
            id="ip"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              Intellectual Property &amp; Consented Media
            </h2>
            <p>
              Site text, brand marks, and field photography are owned by or licensed to SRCA. Photos
              of community members and students are published strictly under documented, revocable
              consent (including guardian consent for minors) and may not be downloaded, scraped, or
              redistributed without prior written permission.
            </p>
          </section>

          <section
            id="governing-law"
            className="scroll-mt-24 border-l-2 border-[#E3E7EC] pl-6 sm:pl-8 space-y-3 text-sm sm:text-base leading-relaxed text-[#526273]"
          >
            <h2 className="font-serif-display text-xl sm:text-2xl font-bold text-[#0E2A47]">
              External Links, Acceptable Use &amp; Governing Law
            </h2>
            <p>
              Links to external government, multilateral, and public-filing websites (such as
              ProPublica Nonprofit Explorer, the World Bank, UNICEF, and Solomon Islands ministries)
              are provided for verification and transparency; SRCA does not control third-party
              content. Users agree not to attempt unauthorized access, automated scraping, or
              disruption of this service. U.S. donor interactions with{" "}
              {ORCHARD_CHARITIES_990PF.name} are governed by applicable U.S. federal and State of
              Utah law; on-island trust operations are governed by the laws of the Solomon Islands.
            </p>
            <p className="pt-1">
              Questions? Review our{" "}
              <Link to="/privacy" className="font-semibold text-[#0D4F8B] underline">
                Privacy Policy
              </Link>
              ,{" "}
              <Link to="/accountability" className="font-semibold text-[#0D4F8B] underline">
                Accountability &amp; 990-PF Filings
              </Link>
              , or{" "}
              <Link to="/accessibility" className="font-semibold text-[#0D4F8B] underline">
                Accessibility Statement
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
