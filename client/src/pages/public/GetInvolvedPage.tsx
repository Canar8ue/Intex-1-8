import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import {
  MEHRD_SCHOOL_FEE_CAPS,
  ORCHARD_CHARITIES_990PF
} from "../../data/solomonStatsData";
import { ShareMessageBand } from "../../components/public/ShareMessageBand";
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
    <div className="bg-[#FAF7F0]">
      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-14 sm:px-6 lg:px-8 xl:px-12 xl:py-16 space-y-12">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            Get Involved
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            Choose how you want to support education, clean water, and local jobs in the Solomon Islands.
          </p>
        </header>

        <Reveal>
          <section aria-label="Ways to get involved" className="grid gap-6 md:grid-cols-2 xl:gap-8">
            {paths.map((item) => (
              <article
                key={item.title}
                className="srca-card srca-card-hover flex flex-col justify-between rounded-2xl p-6 xl:p-8"
              >
                <div>
                  <h2 className="text-xl font-bold text-[#111820]">{item.title}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4E5D6C]">{item.description}</p>
                  <p className="mt-4 text-xs text-[#4E5D6C]">
                    <span className="font-semibold text-[#111820]">Contact:</span>{" "}
                    {item.contactName} ·{" "}
                    <a
                      href={`mailto:${item.contactEmail}`}
                      className="inline-flex items-center gap-1 font-medium text-[#0F4477] hover:underline"
                    >
                      <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{item.contactEmail}</span>
                    </a>
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-[#E4DDD0]">
                  <Link
                    to={item.primaryTo}
                    className="inline-flex rounded-full bg-[#0F4477] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B335A] transition-colors"
                  >
                    {item.primaryCta}
                  </Link>
                  <Link
                    to={item.secondaryTo}
                    className="inline-flex rounded-full border border-[#E4DDD0] bg-white px-5 py-2.5 text-xs font-semibold text-[#111820] hover:bg-[#FAF7F0] transition-colors"
                  >
                    {item.secondaryCta}
                  </Link>
                  {"tertiaryTo" in item && item.tertiaryTo && (
                    <Link
                      to={item.tertiaryTo}
                      className="text-xs font-semibold text-[#0F4477] hover:underline"
                    >
                      {item.tertiaryCta}
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </section>
        </Reveal>

        <Reveal>
          <section className="rounded-2xl border border-[#CDDCEB] bg-[#E9F0F6] p-7 sm:p-9 space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-[#111820]">
                What a Year of School Costs in Honiara
              </h2>
              <p className="mt-1.5 text-sm text-[#4E5D6C]">
                Official Solomon Islands government school fee limits ({MEHRD_SCHOOL_FEE_CAPS.exchangeRateNote}).
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {MEHRD_SCHOOL_FEE_CAPS.caps.map((cap) => (
                <div
                  key={cap.level}
                  className="srca-card rounded-xl p-4"
                >
                  <p className="text-xs font-medium text-[#4E5D6C]">{cap.level}</p>
                  <p className="mt-1 text-2xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                    ~${cap.approxUsdPerYear} USD
                  </p>
                  <p className="mt-0.5 text-xs text-[#4E5D6C] tabular-nums">
                    SBD ${cap.sbdPerYear.toLocaleString()} per year
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-[#CDDCEB] pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#4E5D6C]">
                Source: {MEHRD_SCHOOL_FEE_CAPS.sourceLabel}
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/donate"
                  className="inline-flex rounded-full bg-[#0F4477] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B335A] transition-colors"
                >
                  Donate now
                </Link>
                <Link
                  to="/accountability"
                  className="text-xs font-semibold text-[#0F4477] hover:underline"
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
