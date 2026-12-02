import { Link } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { SRCA_BUSINESSES } from "../../data/mockSrcaData";
import { NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { Reveal } from "../../components/ui/MotionPrimitives";

export function BusinessesPage() {
  const { fieldEntries, metrics } = usePrototype();

  return (
    <div className="bg-[#FAF7F0]">
      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-14 sm:px-6 lg:px-8 xl:px-12 xl:py-16 space-y-12">
        <header className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            SR&amp;C-Owned Business Pilots
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            <strong className="font-semibold text-[#111820]">A job first, then a business.</strong>{" "}
            After {metrics.microloansIssuedMin}+ microloans, we learned jobs must
            come before ownership. Our {metrics.localEmployees} local staff build
            experience inside SR&amp;C-owned pilots first.
          </p>
        </header>

        <Reveal className="srca-card rounded-2xl p-6 sm:p-8 grid gap-6 md:grid-cols-3 text-center">
          <div>
            <p className="text-3xl font-bold font-serif-display tabular-nums text-[#0F4477]">
              {metrics.microloansIssuedMin}+
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#4E5D6C]">
              Past Microloans Studied
            </p>
          </div>
          <div>
            <p className="text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
              ~{NATIONAL_CONTEXT.annualYouthEnteringJobMarket.toLocaleString()} for ~
              {NATIONAL_CONTEXT.annualFormalJobsCreated.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#4E5D6C]">
              Annual Youth vs. Formal Jobs
            </p>
          </div>
          <div>
            <p className="text-3xl font-bold font-serif-display tabular-nums text-[#175C3E]">
              {metrics.localEmployees}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#4E5D6C]">
              Local Honiara Employees
            </p>
          </div>
        </Reveal>

        <div className="divide-y divide-[#E4DDD0] border-y border-[#E4DDD0]">
          {SRCA_BUSINESSES.map((biz, idx) => {
            const linkedEntry = fieldEntries.find((e) => e.id === biz.sourceEntryId);
            const showPhoto = Boolean(biz.photoUrl) && !linkedEntry?.consentWithdrawn;
            return (
              <Reveal key={biz.id}>
                <article className="grid gap-10 xl:gap-16 py-12 xl:py-16 lg:grid-cols-2 lg:items-center">
                  <div className={idx % 2 === 1 ? "lg:order-2" : ""}>
                    {showPhoto ? (
                      <div className="srca-card overflow-hidden rounded-2xl">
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
                      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-[#E4DDD0] bg-[#F2ECE0] p-6 text-center text-xs text-[#4E5D6C]">
                        Photo withheld following consent withdrawal.
                      </div>
                    )}
                  </div>

                  <div className={`space-y-5 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                    <div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#4E5D6C]">
                        <span className="font-semibold uppercase tracking-wider text-[#0F4477]">
                          {biz.province}
                        </span>
                        <span>{biz.startedDate}</span>
                        <span className="tabular-nums">Source {biz.sourceEntryId}</span>
                      </div>
                      <h2 className="mt-2 text-3xl font-bold text-[#111820]">{biz.name}</h2>
                      <p className="mt-3 text-base leading-relaxed text-[#4E5D6C]">{biz.summary}</p>
                    </div>

                    <div className="srca-card rounded-2xl p-6 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-[#4E5D6C]">Pilot Status</p>
                          <p className="mt-0.5 text-sm font-bold text-[#111820]">
                            {biz.pilotStage ?? "Active 6-Month Pilot"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#4E5D6C]">Lead Team &amp; Partner</p>
                          <p className="mt-0.5 text-sm font-bold text-[#175C3E]">
                            {biz.leadTeam ?? "SR&C Honiara Team"}
                          </p>
                        </div>
                      </div>
                      <div className="border-t border-[#E4DDD0] pt-4 space-y-2">
                        <div className="grid grid-cols-3 gap-2 text-[11px] font-medium">
                          {["1. Scoping", "2. 6-Month Pilot", "3. Local Spin-Out"].map((stage, sIdx) => {
                            const active = sIdx + 1 <= biz.stageStep;
                            return (
                              <div key={stage} className="space-y-1">
                                <div
                                  className={`h-1.5 rounded-full ${
                                    active ? "bg-[#0F4477]" : "bg-[#E4DDD0]"
                                  }`}
                                />
                                <span className={active ? "text-[#0F4477] font-semibold" : "text-[#4E5D6C]"}>
                                  {stage}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        <p className="text-xs text-[#4E5D6C]">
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
          <div className="rounded-2xl border border-[#CDDCEB] bg-[#E9F0F6] p-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-[#111820]">Pitch a social enterprise</h2>
              <p className="mt-1 text-sm text-[#4E5D6C]">
                Collaborate with SR&amp;C Honiara or mentor a local pilot crew.
              </p>
            </div>
            <Link
              to="/contact?type=business&source=/businesses"
              className="shrink-0 rounded-full bg-[#0F4477] px-6 py-3 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
            >
              Partner with us
            </Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
