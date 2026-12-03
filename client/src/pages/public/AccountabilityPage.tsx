import { Link } from "react-router-dom";
import { Building2, Download, ExternalLink, Heart, Landmark, ShieldCheck } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { InteriorHero } from "../../components/public/InteriorHero";
import { Reveal } from "../../components/ui/MotionPrimitives";
import {
  ORCHARD_CHARITIES_990PF,
  SRCA_ORGANIZATION,
  SRCA_PROGRAM_BASELINE
} from "../../data/solomonStatsData";

export function AccountabilityPage() {
  const { cmsPages, metrics } = usePrototype();
  const accCms = cmsPages.find((p) => p.id === "CMS-ACCOUNTABILITY");
  const latest = ORCHARD_CHARITIES_990PF.filings[0];
  const latestAdminPct = Number((100 - latest.directGrantPct).toFixed(1));

  const documents = [
    {
      title: `SRCA 2026 Donor Stewardship Brief`,
      format: `PDF · 5 KB · Program counts as of ${metrics.asOfDate}`,
      href: "/docs/SRCA-2026-Donor-Stewardship-Brief.pdf",
      kind: "pdf" as const,
      fileName: "SRCA-2026-Donor-Stewardship-Brief.pdf"
    },
    {
      title: "Governance, Verification & Photo Consent Charter",
      format: "PDF · 4 KB · Dual-review publishing, minor protection & withdrawal SLA",
      href: "/docs/SRCA-Governance-and-Consent-Charter.pdf",
      kind: "pdf" as const,
      fileName: "SRCA-Governance-and-Consent-Charter.pdf"
    },
    {
      title: `Charitable Trust Registration Summary (${SRCA_ORGANIZATION.registration})`,
      format: `PDF · 4 KB · ${SRCA_ORGANIZATION.physicalAddress}`,
      href: "/docs/SRCA-Charitable-Trust-Registration-Summary.pdf",
      kind: "pdf" as const,
      fileName: "SRCA-Charitable-Trust-Registration-Summary.pdf"
    },
    {
      title: "Orchard Charities IRS Form 990-PF (2022–2024)",
      format: `Public IRS Record · ProPublica Nonprofit Explorer`,
      href: ORCHARD_CHARITIES_990PF.propublicaUrl,
      kind: "external" as const
    }
  ];

  return (
    <div className="bg-white">
      <InteriorHero
        tone="navy"
        title={
          accCms?.publishedHeadline &&
          accCms.publishedHeadline !== "Verified stewardship & public filings."
            ? accCms.publishedHeadline
            : "Stewardship & Public Filings"
        }
        maxWidth="6xl"
        align="center"
        summary={
          accCms?.publishedSummary &&
          accCms.publishedSummary !==
            "Public Orchard Charities IRS 990-PF filings (EIN 87-1167341) and SRCA field records."
            ? accCms.publishedSummary
            : "Two-entity structure, IRS Form 990-PF history, and downloadable governance charters."
        }
      />

      {/* Section 1: Legal Entity Structure */}
      <section aria-label="Legal entity structure" className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <article className="rounded-xl border border-[#E3E7EC] bg-white p-7 shadow-2xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0D4F8B]">
                <Landmark className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>U.S. Tax-Exempt Funding Partner</span>
              </div>
              <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47]">
                {ORCHARD_CHARITIES_990PF.name} (501(c)(3))
              </h2>
              <p className="text-xs font-medium text-[#526273] tabular-nums">
                EIN {ORCHARD_CHARITIES_990PF.ein} · {ORCHARD_CHARITIES_990PF.cityState} · IRS{" "}
                {ORCHARD_CHARITIES_990PF.rulingDate}
              </p>
              <p className="text-sm leading-relaxed text-[#526273]">
                Issues U.S. tax receipts and IRS Form 8283 sign-off. Multi-cause private foundation;
                filings below cover Orchard Charities while SRCA&apos;s standalone audit is
                forthcoming.
              </p>
            </article>

            <article className="rounded-xl border border-[#E3E7EC] bg-white p-7 shadow-2xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#136F4A]">
                <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>On-Island Operating Trust</span>
              </div>
              <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47]">
                {SRCA_ORGANIZATION.legalName}
              </h2>
              <p className="text-xs font-medium text-[#526273] tabular-nums">
                {SRCA_ORGANIZATION.registration} · Est. {SRCA_PROGRAM_BASELINE.foundedYear} ·
                Honiara
              </p>
              <p className="text-sm leading-relaxed text-[#526273]">
                Local trust running scholarships, WASH builds, home repairs, and business pilots
                with {metrics.localEmployees.toLocaleString()} staff.
              </p>
              <p className="flex items-start gap-2 text-xs leading-relaxed text-[#526273]">
                <ShieldCheck
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#136F4A]"
                  aria-hidden="true"
                />
                <span>
                  {SRCA_ORGANIZATION.accountingPolicy} Admin review &amp; revocable photo consent on
                  every published report.
                </span>
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Section 2: Disbursement Ratio & 990-PF Table */}
      <section className="border-y border-[#E3E7EC] bg-[#F8F4E8]/60 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <Reveal className="grid gap-12 lg:grid-cols-[0.95fr_1.25fr] items-start">
            <div className="space-y-5">
              <h2 className="font-serif-display text-3xl font-bold text-[#0E2A47]">
                FY{latest.taxYear} Disbursement Ratio
              </h2>

              <div className="rounded-xl border border-[#E3E7EC] bg-white p-6 space-y-5 shadow-2xs">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-serif-display text-5xl sm:text-6xl font-extrabold leading-none tabular-nums text-[#0D4F8B]">
                    {latest.directGrantPct}%
                  </span>
                  <span className="text-sm font-bold text-[#0E2A47]">direct to grants</span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-[#0E2A47]">
                    <span>Direct Charitable Grants Paid</span>
                    <span className="tabular-nums font-bold text-[#0D4F8B]">
                      {latest.directGrantPct}% (${latest.grantsPaidUsd.toLocaleString()})
                    </span>
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#E8EEF4]">
                    <div
                      className="srca-bar-x-reveal h-full rounded-full bg-[#0D4F8B]"
                      style={{ width: `${latest.directGrantPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-[#0E2A47]">
                    <span>Administrative &amp; Operating Expenses</span>
                    <span className="tabular-nums font-bold text-[#8A5A00]">
                      {latestAdminPct}% (${latest.adminOperatingUsd.toLocaleString()})
                    </span>
                  </div>
                  <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#E8EEF4]">
                    <div
                      className="h-full rounded-full bg-[#F5C423]"
                      style={{ width: `${latestAdminPct}%` }}
                    />
                  </div>
                </div>

                <p className="border-t border-[#E3E7EC] pt-4 text-xs text-[#526273] leading-relaxed">
                  <strong className="text-[#0E2A47]">3-year average (2022–2024):</strong>{" "}
                  {ORCHARD_CHARITIES_990PF.threeYearSummary.directGrantPct}% direct grants ($
                  {ORCHARD_CHARITIES_990PF.threeYearSummary.grantsPaidUsd.toLocaleString()} of $
                  {ORCHARD_CHARITIES_990PF.threeYearSummary.totalExpensesUsd.toLocaleString()}).
                  Directors: {ORCHARD_CHARITIES_990PF.directors}.
                </p>

                <div className="pt-1">
                  <Link
                    to="/donate"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#0D4F8B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] transition-colors shadow-xs"
                  >
                    <Heart className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Donate with Confidence</span>
                  </Link>
                </div>
              </div>
            </div>

            <div>
              {/* Mobile Stacked Cards */}
              <div className="grid gap-3 sm:hidden">
                {ORCHARD_CHARITIES_990PF.filings.map((row) => (
                  <div
                    key={row.taxYear}
                    className="rounded-xl border border-[#E3E7EC] bg-white p-4 space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between border-b border-[#E3E7EC] pb-2">
                      <span className="text-sm font-bold text-[#0E2A47] tabular-nums">
                        FY {row.taxYear}
                      </span>
                      <span className="rounded-full bg-[#E8F2FC] px-2.5 py-0.5 font-semibold text-[#0D4F8B] tabular-nums">
                        {row.directGrantPct}% Direct
                      </span>
                    </div>
                    <dl className="grid grid-cols-3 gap-2 tabular-nums">
                      <div>
                        <dt className="text-[#526273]">Revenue</dt>
                        <dd className="mt-0.5 font-semibold text-[#0E2A47]">
                          ${row.revenueUsd.toLocaleString()}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#526273]">Expenses</dt>
                        <dd className="mt-0.5 font-semibold text-[#0E2A47]">
                          ${row.totalExpensesUsd.toLocaleString()}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#526273]">Grants Paid</dt>
                        <dd className="mt-0.5 font-bold text-[#0D4F8B]">
                          ${row.grantsPaidUsd.toLocaleString()}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>

              {/* Desktop Semantic Table */}
              <div
                role="region"
                aria-label="Orchard Charities IRS Form 990-PF financial summary"
                tabIndex={0}
                className="hidden sm:block overflow-x-auto rounded-xl border border-[#E3E7EC] bg-white shadow-2xs"
              >
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">
                    Orchard Charities IRS Form 990-PF 3-year revenue, expenses, grants paid, and
                    direct grant percentage
                  </caption>
                  <thead className="border-b border-[#E3E7EC] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-[0.12em] text-[#526273]">
                    <tr>
                      <th scope="col" className="px-5 py-4">
                        Tax Year
                      </th>
                      <th scope="col" className="px-5 py-4 text-right">
                        Revenue
                      </th>
                      <th scope="col" className="px-5 py-4 text-right">
                        Total Expenses
                      </th>
                      <th scope="col" className="px-5 py-4 text-right">
                        Grants Paid
                      </th>
                      <th scope="col" className="px-5 py-4 text-right">
                        Direct %
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E7EC]">
                    {ORCHARD_CHARITIES_990PF.filings.map((row) => (
                      <tr key={row.taxYear} className="hover:bg-[#F8F4E8]/40">
                        <td className="px-5 py-4 font-bold text-[#0E2A47] tabular-nums">
                          FY {row.taxYear}
                        </td>
                        <td className="px-5 py-4 text-right tabular-nums text-[#526273]">
                          ${row.revenueUsd.toLocaleString()}
                        </td>
                        <td className="px-5 py-4 text-right tabular-nums text-[#526273]">
                          ${row.totalExpensesUsd.toLocaleString()}
                        </td>
                        <td className="px-5 py-4 text-right tabular-nums font-semibold text-[#0E2A47]">
                          ${row.grantsPaidUsd.toLocaleString()}
                        </td>
                        <td className="px-5 py-4 text-right tabular-nums font-bold text-[#0D4F8B]">
                          {row.directGrantPct}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 3: Documents & Compliance */}
      <section className="bg-white pt-16 pb-24 sm:pt-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 space-y-14">
          <Reveal>
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <h2 className="font-serif-display text-3xl font-bold text-[#0E2A47]">
                Documents &amp; Public Filings
              </h2>
              <Link
                to="/impact-map#field-reports"
                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#0D4F8B] hover:underline"
              >
                Inspect live field log
              </Link>
            </div>

            <div className="mt-6 divide-y divide-[#E3E7EC] border-y border-[#E3E7EC]">
              {documents.map((doc) => (
                <div
                  key={doc.title}
                  className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="font-semibold text-[#0E2A47]">{doc.title}</p>
                    <p className="mt-0.5 text-xs text-[#526273]">{doc.format}</p>
                  </div>
                  {doc.kind === "external" ? (
                    <a
                      href={doc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[#0D4F8B] bg-white px-5 py-2 text-xs font-semibold text-[#0D4F8B] hover:bg-[#E8F2FC] transition-colors"
                    >
                      <span>View ProPublica 990-PF</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <a
                      href={doc.href}
                      download={doc.fileName}
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-[#0D4F8B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#093B6A] transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download PDF</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </Reveal>

          {/* U.S. Federal & State Nonprofit Compliance Notice */}
          <section
            aria-label="U.S. nonprofit compliance and public inspection"
            className="rounded-xl border border-[#E3E7EC] bg-[#F8F4E8]/50 p-6 sm:p-7 space-y-2.5 text-xs leading-relaxed text-[#526273]"
          >
            <h2 className="text-sm font-bold text-[#0E2A47]">
              U.S. Federal &amp; State Nonprofit Disclosures
            </h2>
            <ul className="space-y-2">
              <li>
                <strong className="font-semibold text-[#0E2A47]">
                  IRS Public Inspection (IRC § 6104(d)):
                </strong>{" "}
                Three most recent Forms 990-PF and 501(c)(3) records are available above and upon
                written request.
              </li>
              <li>
                <strong className="font-semibold text-[#0E2A47]">
                  International Grant Oversight (IRC § 4945(h) &amp; OFAC):
                </strong>{" "}
                {ORCHARD_CHARITIES_990PF.name} maintains written expenditure responsibility and U.S.
                sanctions compliance for grants to {SRCA_ORGANIZATION.legalName}.
              </li>
              <li>
                <strong className="font-semibold text-[#0E2A47]">Accessible Formats:</strong>{" "}
                Request HTML or plain-text alternatives to any filing via{" "}
                <a
                  href="mailto:contact@solomonriseandcare.com"
                  className="font-semibold text-[#0D4F8B] underline"
                >
                  contact@solomonriseandcare.com
                </a>
                .
              </li>
            </ul>
          </section>

          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#526273]">
            <Link
              to="/contact?type=funder"
              className="inline-flex min-h-[44px] items-center font-semibold text-[#0D4F8B] underline"
            >
              Request institutional funder packet
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              to="/privacy"
              className="inline-flex min-h-[44px] items-center font-semibold text-[#0D4F8B] underline"
            >
              Privacy
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              to="/terms"
              className="inline-flex min-h-[44px] items-center font-semibold text-[#0D4F8B] underline"
            >
              Terms
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              to="/accessibility"
              className="inline-flex min-h-[44px] items-center font-semibold text-[#0D4F8B] underline"
            >
              Accessibility
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
