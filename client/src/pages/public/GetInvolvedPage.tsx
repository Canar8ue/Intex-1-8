import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import {
  MEHRD_SCHOOL_FEE_CAPS,
  ORCHARD_CHARITIES_990PF
} from "../../data/solomonStatsData";
import { ShareMessageBand } from "../../components/public/ShareMessageBand";
import { InteriorHero } from "../../components/public/InteriorHero";
import { Reveal } from "../../components/ui/MotionPrimitives";

export function GetInvolvedPage() {
  const { metrics } = usePrototype();

  const paths = [
    {
      title: "Individual Donors",
      description: `Fund school fees for ${metrics.childrenInSchool} students, home water stations (${metrics.washStationsBuilt} built), and local paychecks.`,
      contactName: "Corey & Janis Lindley",
      contactEmail: "partnerships@solomonriseandcare.com",
      primaryCta: "Donate",
      primaryTo: "/donate",
      secondaryCta: "Ask a question",
      secondaryTo: "/contact?type=donor&source=/get-involved"
    },
    {
      title: "Foundations & Grantmakers",
      description: `Review Orchard Charities IRS 990-PF filings (${ORCHARD_CHARITIES_990PF.threeYearSummary.directGrantPct}% direct grants) or discuss a grant.`,
      contactName: "Devin Lindley",
      contactEmail: "contact@solomonriseandcare.com",
      primaryCta: "View 990-PF Filings",
      primaryTo: "/accountability",
      secondaryCta: "Submit a grant inquiry",
      secondaryTo: "/contact?type=funder&source=/get-involved"
    },
    {
      title: "Universities & Student Teams",
      description:
        "Apply to build a real Solomon Islands field project with a local lead and milestone funding.",
      contactName: "Austin Pence & Tanner Abbott",
      contactEmail: "universities@solomonriseandcare.com",
      primaryCta: "Browse open projects",
      primaryTo: "/university-board",
      secondaryCta: "Contact our team",
      secondaryTo: "/contact?type=university&source=/get-involved"
    },
    {
      title: "Businesses, Mentors & Volunteers",
      description: `Mentor our ${metrics.localEmployees} local staff or partner with our Honiara café, farming, and women's pilots.`,
      contactName: "SR&C Honiara Office",
      contactEmail: "field@solomonriseandcare.com",
      primaryCta: "Explore our businesses",
      primaryTo: "/businesses",
      secondaryCta: "Partner as a business",
      secondaryTo: "/contact?type=business&source=/get-involved",
      tertiaryCta: "Volunteer or mentor",
      tertiaryTo: "/contact?type=volunteer%2Fmentor&source=/get-involved"
    }
  ];

  return (
    <div className="bg-[#F8F4E8] pb-20">
      <InteriorHero
        tone="navy"
        eyebrow="Partner With Us"
        title="Get Involved"
        summary="Choose how you want to support education, clean water, and local jobs in the Solomon Islands."
        photoSrc="/images/hero-solomon-community-sm.webp?v=8"
        photoAlt="Solomon Islands coastal community"
      />

      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-12 sm:px-6 lg:px-8 xl:px-12 space-y-12">

        <Reveal>
          <section aria-label="Ways to get involved" className="grid gap-6 md:grid-cols-2 xl:gap-8">
            {paths.map((item, idx) => {
              const borderColors = [
                "border-t-[#0D4F8B]",
                "border-t-[#136F4A]",
                "border-t-[#F5C423]",
                "border-t-[#B83B28]"
              ];
              return (
              <article
                key={item.title}
                className={`srca-card srca-card-hover flex flex-col justify-between rounded-2xl border-t-4 ${borderColors[idx % borderColors.length]} p-6 xl:p-8`}
              >
                <div>
                  <h2 className="text-xl font-bold text-[#0E2A47]">{item.title}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#526273]">{item.description}</p>
                  <p className="mt-4 text-xs text-[#526273]">
                    <span className="font-semibold text-[#0E2A47]">Contact:</span>{" "}
                    {item.contactName} ·{" "}
                    <a
                      href={`mailto:${item.contactEmail}`}
                      className="inline-flex items-center gap-1 font-medium text-[#0D4F8B] hover:underline"
                    >
                      <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{item.contactEmail}</span>
                    </a>
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-[#E3E7EC]">
                  <Link
                    to={item.primaryTo}
                    className="inline-flex rounded-full bg-[#0D4F8B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#093B6A] transition-colors"
                  >
                    {item.primaryCta}
                  </Link>
                  <Link
                    to={item.secondaryTo}
                    className="inline-flex rounded-full border border-[#E3E7EC] bg-white px-5 py-2.5 text-xs font-semibold text-[#0E2A47] hover:bg-[#F8F4E8] transition-colors"
                  >
                    {item.secondaryCta}
                  </Link>
                  {"tertiaryTo" in item && item.tertiaryTo && (
                    <Link
                      to={item.tertiaryTo}
                      className="text-xs font-semibold text-[#0D4F8B] hover:underline"
                    >
                      {item.tertiaryCta}
                    </Link>
                  )}
                </div>
              </article>
            );})}
          </section>
        </Reveal>

        <Reveal>
          <section className="rounded-2xl border border-[#CFE0F2] bg-[#E8F2FC] p-7 sm:p-9 space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-[#0E2A47]">
                What a Year of School Costs in Honiara
              </h2>
              <p className="mt-1.5 text-sm text-[#526273]">
                Official Solomon Islands government school fee limits ({MEHRD_SCHOOL_FEE_CAPS.exchangeRateNote}).
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {MEHRD_SCHOOL_FEE_CAPS.caps.map((cap) => (
                <div
                  key={cap.level}
                  className="srca-card rounded-xl p-4"
                >
                  <p className="text-xs font-medium text-[#526273]">{cap.level}</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-[#0D4F8B]">
                    ~${cap.approxUsdPerYear} USD
                  </p>
                  <p className="mt-0.5 text-xs text-[#526273] tabular-nums">
                    SBD ${cap.sbdPerYear.toLocaleString()} per year
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-[#CFE0F2] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#526273]">
                Source: {MEHRD_SCHOOL_FEE_CAPS.sourceLabel}
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/donate"
                  className="inline-flex rounded-full bg-[#0D4F8B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#093B6A] transition-colors"
                >
                  Donate now
                </Link>
                <Link
                  to="/accountability"
                  className="text-xs font-semibold text-[#0D4F8B] hover:underline"
                >
                  990-PF Filings
                </Link>
              </div>
            </div>
          </section>
        </Reveal>

        <ShareMessageBand variant="card" />
      </div>
    </div>
  );
}
