import { Link } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { SRCA_BUSINESSES } from "../../data/mockSrcaData";
import { NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { InteriorHero } from "../../components/public/InteriorHero";
import { Reveal } from "../../components/ui/MotionPrimitives";

export function BusinessesPage() {
  const { fieldEntries, metrics } = usePrototype();

  return (
    <div className="bg-white">
      <InteriorHero
        tone="navy"
        eyebrow="Job Creation"
        title="SR&C-Owned Business Pilots"
        maxWidth="6xl"
        align="center"
        summary={`Jobs first, then ownership — ${metrics.localEmployees} local staff building experience inside SR&C pilots.`}
      />

      {/* Quiet 3-Column Serif Stat Strip */}
      <section className="border-b border-[#E3E7EC] bg-[#F8F4E8]/60 py-10 sm:py-12">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 md:grid-cols-3 lg:px-8 text-center">
          <div>
            <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
              {metrics.microloansIssuedMin}+
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
              Past Microloans Studied
            </p>
          </div>
          <div>
            <p className="font-serif-display text-3xl font-bold tabular-nums text-[#0E2A47] sm:text-4xl lg:text-5xl">
              ~{NATIONAL_CONTEXT.annualYouthEnteringJobMarket.toLocaleString()} for ~
              {NATIONAL_CONTEXT.annualFormalJobsCreated.toLocaleString()}
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
              Annual Youth vs. Formal Jobs
            </p>
          </div>
          <div>
            <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
              {metrics.localEmployees}
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
              Local Honiara Employees
            </p>
          </div>
        </div>
      </section>

      {/* Alternating Clean 2-Column Editorial Pilot Sections */}
      <div>
        {SRCA_BUSINESSES.map((biz, idx) => {
          const linkedEntry = fieldEntries.find((e) => e.id === biz.sourceEntryId);
          const showPhoto = Boolean(biz.photoUrl) && !linkedEntry?.consentWithdrawn;
          const isTinted = idx % 2 === 1;
          return (
            <section
              key={biz.id}
              className={`py-16 sm:py-20 ${
                isTinted ? "border-y border-[#E3E7EC] bg-[#F8F4E8]/60" : "bg-white"
              }`}
            >
              <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <Reveal>
                  <article className="grid gap-10 lg:grid-cols-2 lg:gap-16 lg:items-center">
                    <div className={idx % 2 === 1 ? "lg:order-2" : ""}>
                      {showPhoto ? (
                        <div className="overflow-hidden rounded-2xl border border-[#E3E7EC] bg-white">
                          <img
                            src={biz.photoUrl}
                            alt={biz.photoAlt ?? biz.name}
                            width={800}
                            height={598}
                            loading={idx === 0 ? "eager" : "lazy"}
                            decoding="async"
                            className="aspect-[4/3] w-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-[#E3E7EC] bg-[#F8F4E8] p-6 text-center text-xs text-[#526273]">
                          Photo withheld following consent withdrawal.
                        </div>
                      )}
                    </div>

                    <div className={`space-y-6 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                      <div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#526273]">
                          <span className="font-semibold uppercase tracking-[0.18em] text-[#0D4F8B]">
                            {biz.province}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{biz.startedDate}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">Source {biz.sourceEntryId}</span>
                        </div>
                        <h2 className="mt-2.5 font-serif-display text-3xl font-bold text-[#0E2A47] sm:text-4xl">
                          {biz.name}
                        </h2>
                        <p className="mt-3 text-base leading-relaxed text-[#526273]">{biz.summary}</p>
                      </div>

                      <div className="rounded-xl border border-[#E3E7EC] bg-white p-6 space-y-5 shadow-2xs">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526273]">
                              Pilot Status
                            </p>
                            <p className="mt-1 text-sm font-bold text-[#0E2A47]">
                              {biz.pilotStage ?? "Active 6-Month Pilot"}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526273]">
                              Lead Team &amp; Partner
                            </p>
                            <p className="mt-1 text-sm font-bold text-[#136F4A]">
                              {biz.leadTeam ?? "SR&C Honiara Team"}
                            </p>
                          </div>
                        </div>

                        <div className="border-t border-[#E3E7EC] pt-4 space-y-2.5">
                          <div className="grid grid-cols-3 gap-2.5 text-[11px] font-medium">
                            {["Scoping", "6-Month Pilot", "Local Spin-Out"].map((stage, sIdx) => {
                              const active = sIdx + 1 <= biz.stageStep;
                              return (
                                <div key={stage} className="space-y-1.5">
                                  <div
                                    className={`h-1.5 rounded-full ${
                                      active ? "bg-[#0D4F8B]" : "bg-[#E3E7EC]"
                                    }`}
                                  />
                                  <span
                                    className={
                                      active ? "text-[#0D4F8B] font-semibold" : "text-[#526273]"
                                    }
                                  >
                                    {stage}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                          <p className="text-xs text-[#526273]">
                            Source: {biz.sourceCitation ?? `SR&C ${metrics.asOfDate} Field Report`}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              </div>
            </section>
          );
        })}
      </div>

      {/* Compact Full-Width Conversion Banner */}
      <section className="border-t border-[#CFE0F2] bg-[#E8F2FC] pt-12 pb-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47] sm:text-3xl">
              Pitch a social enterprise
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#526273]">
              Mentor a local crew or partner with Honiara staff on a new business pilot.
            </p>
          </div>
          <Link
            to="/contact?type=business&source=/businesses"
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full bg-[#0D4F8B] px-7 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] transition-colors"
          >
            Partner with us
          </Link>
        </div>
      </section>
    </div>
  );
}
