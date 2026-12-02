import { Link } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { SRCA_BUSINESSES } from "../../data/mockSrcaData";
import { NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { InteriorHero } from "../../components/public/InteriorHero";
import { Reveal } from "../../components/ui/MotionPrimitives";

export function BusinessesPage() {
  const { fieldEntries, metrics } = usePrototype();

  return (
    <div className="bg-[#F8F4E8] pb-20">
      <InteriorHero
        tone="terracotta"
        eyebrow="Job Creation"
        title="SR&C-Owned Business Pilots"
        summary={`A job first, then a business. After ${metrics.microloansIssuedMin}+ microloans, we learned jobs must come before ownership. Our ${metrics.localEmployees} local staff build experience inside SR&C-owned pilots first.`}
        photoSrc="/images/real-construction-crew.webp?v=8"
        photoAlt="SR&C Honiara construction crew beside a completed WASH facility"
      />

      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-12 sm:px-6 lg:px-8 xl:px-12 xl:py-14 space-y-12">
        <Reveal className="srca-card rounded-2xl p-6 sm:p-8 grid gap-6 md:grid-cols-3 text-center">
          <div>
            <p className="text-3xl font-extrabold tabular-nums text-[#0D4F8B]">
              {metrics.microloansIssuedMin}+
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#526273]">
              Past Microloans Studied
            </p>
          </div>
          <div>
            <p className="text-3xl font-extrabold tabular-nums text-[#0E2A47]">
              ~{NATIONAL_CONTEXT.annualYouthEnteringJobMarket.toLocaleString()} for ~
              {NATIONAL_CONTEXT.annualFormalJobsCreated.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#526273]">
              Annual Youth vs. Formal Jobs
            </p>
          </div>
          <div>
            <p className="text-3xl font-extrabold tabular-nums text-[#136F4A]">
              {metrics.localEmployees}
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#526273]">
              Local Honiara Employees
            </p>
          </div>
        </Reveal>

        <div className="space-y-8">
          {SRCA_BUSINESSES.map((biz, idx) => {
            const linkedEntry = fieldEntries.find((e) => e.id === biz.sourceEntryId);
            const showPhoto = Boolean(biz.photoUrl) && !linkedEntry?.consentWithdrawn;
            return (
              <Reveal key={biz.id}>
                <article className="srca-card grid gap-8 xl:gap-12 rounded-2xl p-6 sm:p-8 lg:grid-cols-2 lg:items-center">
                  <div className={idx % 2 === 1 ? "lg:order-2" : ""}>
                    {showPhoto ? (
                      <div className="overflow-hidden rounded-xl border border-[#E3E7EC]">
                        <img
                          src={biz.photoUrl}
                          alt={biz.photoAlt ?? biz.name}
                          width={800}
                          height={598}
                          loading={idx === 0 ? "eager" : "lazy"}
                          fetchPriority={idx === 0 ? "high" : undefined}
                          decoding="async"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-[#E3E7EC] bg-[#F8F4E8] p-6 text-center text-xs text-[#526273]">
                        Photo withheld following consent withdrawal.
                      </div>
                    )}
                  </div>

                  <div className={`space-y-5 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                    <div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#526273]">
                        <span className="font-extrabold uppercase tracking-wider text-[#0D4F8B]">
                          {biz.province}
                        </span>
                        <span>{biz.startedDate}</span>
                        <span className="tabular-nums">Source {biz.sourceEntryId}</span>
                      </div>
                      <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#0E2A47]">{biz.name}</h2>
                      <p className="mt-3 text-base leading-relaxed text-[#526273]">{biz.summary}</p>
                    </div>

                    <div className="rounded-xl border border-[#E3E7EC] bg-[#F8F4E8] p-5 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-[#526273]">Pilot Status</p>
                          <p className="mt-0.5 text-sm font-bold text-[#0E2A47]">
                            {biz.pilotStage ?? "Active 6-Month Pilot"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#526273]">Lead Team &amp; Partner</p>
                          <p className="mt-0.5 text-sm font-bold text-[#136F4A]">
                            {biz.leadTeam ?? "SR&C Honiara Team"}
                          </p>
                        </div>
                      </div>
                      <div className="border-t border-[#E3E7EC] pt-4 space-y-2">
                        <div className="grid grid-cols-3 gap-2 text-[11px] font-medium">
                          {["1. Scoping", "2. 6-Month Pilot", "3. Local Spin-Out"].map((stage, sIdx) => {
                            const active = sIdx + 1 <= biz.stageStep;
                            return (
                              <div key={stage} className="space-y-1">
                                <div
                                  className={`h-1.5 rounded-full ${
                                    active ? "bg-[#0D4F8B]" : "bg-[#D8DFE6]"
                                  }`}
                                />
                                <span className={active ? "text-[#0D4F8B] font-bold" : "text-[#526273]"}>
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
            );
          })}
        </div>

        <Reveal>
          <div className="rounded-2xl border border-[#C6DBC0] bg-[#EBF4E7] p-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0E2A47]">Pitch a social enterprise</h2>
              <p className="mt-1 text-sm text-[#526273]">
                Collaborate with SR&amp;C Honiara or mentor a local pilot crew.
              </p>
            </div>
            <Link
              to="/contact?type=business&source=/businesses"
              className="shrink-0 rounded-xl bg-[#136F4A] px-6 py-3 text-sm font-bold text-white hover:bg-[#0E5639] transition-colors"
            >
              Partner with us
            </Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
