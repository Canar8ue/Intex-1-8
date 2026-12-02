import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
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
      title: `SRCA Registration (${SRCA_ORGANIZATION.registration})`,
      format: `${SRCA_ORGANIZATION.physicalAddress} · ${SRCA_ORGANIZATION.accountingPolicy}`,
      updated: "Charitable Trust Act",
      href: "/about",
      external: false
    },
    {
      title: "Orchard Charities IRS 990-PF (2022–2024)",
      format: `Public IRS Record · EIN ${ORCHARD_CHARITIES_990PF.ein}`,
      updated: "ProPublica Nonprofit Explorer",
      href: ORCHARD_CHARITIES_990PF.propublicaUrl,
      external: true
    },
    {
      title: `SR&C ${metrics.asOfDate} Program Briefing`,
      format: `${metrics.childrenInSchool} students · ${metrics.washStationsBuilt} WASH · ${metrics.localEmployees} staff`,
      updated: metrics.asOfDate,
      href: "/impact-map#field-reports",
      external: false
    },
    {
      title: "Consent & Privacy Standard",
      format: "Consent-First Architecture",
      updated: metrics.asOfDate,
      href: "/privacy",
      external: false
    }
  ];

  return (
    <div className="bg-[#F8F4E8] pb-20">
      <InteriorHero
        tone="terracotta"
        eyebrow="Accountability"
        title={
          accCms?.publishedHeadline && accCms.publishedHeadline !== "Verified stewardship & public filings."
            ? accCms.publishedHeadline
            : "Stewardship & Public Filings"
        }
        summary={
          accCms?.publishedSummary &&
          accCms.publishedSummary !==
            "Public Orchard Charities IRS 990-PF filings (EIN 87-1167341) and SRCA field records." ? (
            accCms.publishedSummary
          ) : (
            <>
              Primary funder filings: SRCA (est. {SRCA_PROGRAM_BASELINE.foundedYear}) is primarily
              funded by {ORCHARD_CHARITIES_990PF.name} (501(c)(3), {ORCHARD_CHARITIES_990PF.cityState}).
              Public IRS Form 990-PF records are below.
            </>
          )
        }
        photoSrc="/images/real-womens-cafe-team.webp"
        photoAlt="SR&C Honiara enterprise and field leadership team"
      />

      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-12 sm:px-6 lg:px-8 xl:px-12 xl:py-14 space-y-12">
        <Reveal className="grid gap-10 xl:gap-12 lg:grid-cols-[0.95fr_1.25fr] xl:grid-cols-[0.9fr_1.3fr] items-start">
          <div className="rounded-2xl border border-[#CFE0F2] bg-[#E8F2FC] p-6 space-y-5 shadow-xs">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#0D4F8B]">
                EIN {ORCHARD_CHARITIES_990PF.ein} · {latest.taxYear} IRS Form 990-PF
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-[#0E2A47]">
                {ORCHARD_CHARITIES_990PF.name} Disbursement Ratio
              </h2>
            </div>

            <div className="space-y-4 rounded-xl border border-[#CFE0F2] bg-white p-4">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[#0E2A47]">
                  <span>Direct Charitable Grants Paid</span>
                  <span className="tabular-nums font-bold text-[#0D4F8B]">
                    {latest.directGrantPct}% (${latest.grantsPaidUsd.toLocaleString()})
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#DCE6F0]">
                  <div
                    className="srca-bar-x-reveal h-2.5 rounded-full bg-[#0D4F8B]"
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
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#DCE6F0]">
                  <div
                    className="h-2.5 rounded-full bg-[#F5C423]"
                    style={{ width: `${latestAdminPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-[#CFE0F2] pt-4 space-y-1.5 text-xs text-[#384B5E] leading-relaxed">
              <p>
                <strong className="text-[#0E2A47]">3-yr total (2022–2024):</strong> $
                {ORCHARD_CHARITIES_990PF.threeYearSummary.grantsPaidUsd.toLocaleString()} of $
                {ORCHARD_CHARITIES_990PF.threeYearSummary.totalExpensesUsd.toLocaleString()} in
                grants ({ORCHARD_CHARITIES_990PF.threeYearSummary.directGrantPct}%).
              </p>
              <p>
                Directors: {ORCHARD_CHARITIES_990PF.directors} (IRS ruling{" "}
                {ORCHARD_CHARITIES_990PF.rulingDate}). Multi-cause private foundation (also backing
                UVU, Stella H. Oaks, Huntsman Mental Health, and Mama Baby International) with no
                standalone site; SRCA audit forthcoming.
              </p>
            </div>
          </div>

          <div className="srca-card overflow-x-auto rounded-2xl">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0E2A47] text-xs uppercase tracking-wider text-white">
                <tr>
                  <th className="px-4 py-3.5">Tax Year</th>
                  <th className="px-4 py-3.5 text-right">Revenue</th>
                  <th className="px-4 py-3.5 text-right">Total Expenses</th>
                  <th className="px-4 py-3.5 text-right">Grants Paid</th>
                  <th className="px-4 py-3.5 text-right">Direct %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3E7EC]">
                {ORCHARD_CHARITIES_990PF.filings.map((row) => (
                  <tr key={row.taxYear} className="hover:bg-[#F8F4E8]/60">
                    <td className="px-4 py-4 font-bold text-[#0E2A47] tabular-nums">
                      FY {row.taxYear}
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums text-[#526273]">
                      ${row.revenueUsd.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums text-[#526273]">
                      ${row.totalExpensesUsd.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums font-semibold text-[#0E2A47]">
                      ${row.grantsPaidUsd.toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-right tabular-nums font-extrabold text-[#0D4F8B]">
                      {row.directGrantPct}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        <Reveal className="srca-card rounded-2xl p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold text-[#0E2A47]">Public Filings &amp; Governance</h2>
          <div className="mt-4 divide-y divide-[#E3E7EC] border-t border-[#E3E7EC]">
            {documents.map((doc) => (
              <div
                key={doc.title}
                className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-bold text-[#0E2A47]">{doc.title}</p>
                  <p className="mt-0.5 text-xs text-[#526273]">
                    {doc.format} · {doc.updated}
                  </p>
                </div>
                {doc.external ? (
                  <a
                    href={doc.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0D4F8B] hover:underline"
                  >
                    <span>View ProPublica 990-PF</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <Link to={doc.href} className="text-sm font-bold text-[#0D4F8B] hover:underline">
                    View details
                  </Link>
                )}
              </div>
            ))}
          </div>
        </Reveal>

        <p className="text-sm text-[#526273]">
          Need a funder packet?{" "}
          <Link to="/contact?type=funder" className="font-bold text-[#0D4F8B] underline">
            Contact us
          </Link>{" "}
          ·{" "}
          <Link to="/privacy" className="font-bold text-[#0D4F8B] underline">
            Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  );
}
