import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { MEHRD_SCHOOL_FEE_CAPS } from "../../data/solomonStatsData";
import { ShareMessageBand } from "../../components/public/ShareMessageBand";
import { InteriorHero } from "../../components/public/InteriorHero";
import { Reveal } from "../../components/ui/MotionPrimitives";

export function GetInvolvedPage() {
  const paths = [
    {
      title: "Individual Donors",
      description: "Fund school fees, home water stations, and steady local wages.",
      contactName: "Corey & Janis Lindley",
      contactEmail: "partnerships@solomonriseandcare.com",
      primaryCta: "Donate",
      primaryTo: "/donate",
      secondaryCta: "Ask a question",
      secondaryTo: "/contact?type=donor&source=/get-involved"
    },
    {
      title: "Foundations & Grantmakers",
      description: "Review public 990-PF filings or discuss a direct program grant.",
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
        "Build a Solomon Islands field project with a local lead and milestone funding.",
      contactName: "Austin Pence & Tanner Abbott",
      contactEmail: "universities@solomonriseandcare.com",
      primaryCta: "Browse open projects",
      primaryTo: "/university-board",
      secondaryCta: "Contact our team",
      secondaryTo: "/contact?type=university&source=/get-involved"
    },
    {
      title: "Businesses, Mentors & Volunteers",
      description: "Mentor local staff or partner with our Honiara café, farm, and Makira pilots.",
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
    <div className="bg-white">
      <InteriorHero
        tone="navy"
        title="Get Involved"
        maxWidth="6xl"
        align="center"
        summary="Four direct ways to support education, clean water, and local jobs."
      />

      {/* Pathways Grid */}
      <section aria-label="Ways to get involved" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
              {paths.map((item) => (
                <article
                  key={item.title}
                  className="flex flex-col justify-between rounded-xl border border-[#E3E7EC] bg-white p-7 sm:p-8 shadow-2xs transition-shadow hover:shadow-md"
                >
                  <div>
                    <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47]">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#526273]">
                      {item.description}
                    </p>
                    <p className="mt-5 text-xs text-[#526273]">
                      <span className="font-semibold text-[#0E2A47]">{item.contactName}</span> ·{" "}
                      <a
                        href={`mailto:${item.contactEmail}`}
                        className="inline-flex items-center gap-1 font-medium text-[#0D4F8B] hover:underline"
                      >
                        <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{item.contactEmail}</span>
                      </a>
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#E3E7EC] pt-5">
                    <Link
                      to={item.primaryTo}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-[#0D4F8B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#093B6A] transition-colors"
                    >
                      {item.primaryCta}
                    </Link>
                    <Link
                      to={item.secondaryTo}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-[#E3E7EC] bg-white px-5 py-2.5 text-xs font-semibold text-[#0E2A47] hover:bg-[#F8F4E8] transition-colors"
                    >
                      {item.secondaryCta}
                    </Link>
                    {"tertiaryTo" in item && item.tertiaryTo && (
                      <Link
                        to={item.tertiaryTo}
                        className="inline-flex min-h-[44px] items-center text-xs font-semibold text-[#0D4F8B] hover:underline"
                      >
                        {item.tertiaryCta}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* School Fee Benchmark Band */}
      <section className="border-t border-[#E3E7EC] bg-[#F8F4E8]/60 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-6 lg:px-8">
          <Reveal className="space-y-8">
            <div className="max-w-2xl">
              <h2 className="font-serif-display text-3xl font-bold text-[#0E2A47]">
                What a Year of School Costs in Honiara
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#526273]">
                Official Solomon Islands government school fee caps (
                {MEHRD_SCHOOL_FEE_CAPS.exchangeRateNote}).
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              {MEHRD_SCHOOL_FEE_CAPS.caps.map((cap) => (
                <div
                  key={cap.level}
                  className="rounded-xl border border-[#E3E7EC] bg-white p-6 shadow-2xs"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#526273]">
                    {cap.level}
                  </p>
                  <p className="mt-2 font-serif-display text-3xl font-bold tabular-nums text-[#0E2A47]">
                    ~${cap.approxUsdPerYear} USD
                  </p>
                  <p className="mt-1 text-xs text-[#526273] tabular-nums">
                    SBD ${cap.sbdPerYear.toLocaleString()} / year
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-4 border-t border-[#E3E7EC] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#526273]">
                Source: {MEHRD_SCHOOL_FEE_CAPS.sourceLabel}
              </p>
              <Link
                to="/donate"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#0D4F8B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] transition-colors"
              >
                Donate now
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Full-Width Zero-Cost Share Band */}
      <div className="pb-10 bg-[#E8F2FC]/65">
        <ShareMessageBand
          variant="section"
          eyebrow=""
          heading="Share Our Message"
          lead=""
          body=""
        />
      </div>
    </div>
  );
}
