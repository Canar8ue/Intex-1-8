import { Link } from "react-router-dom";
import { SRCA_BUSINESSES } from "../../data/mockSrcaData";

export function BusinessesPage() {
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#175C3E]">
            Local Enterprise
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            Our Businesses
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            SRCA launches local workshops to provide steady wages and practical management training
            until each venture becomes self-sustaining.
          </p>
        </header>

        <div className="divide-y divide-[#E2E8EE] border-y border-[#E2E8EE]">
          {SRCA_BUSINESSES.map((biz, idx) => (
            <article
              key={biz.id}
              className="grid gap-10 py-12 lg:grid-cols-2 lg:items-center"
            >
              <div className={idx % 2 === 1 ? "lg:order-2" : ""}>
                {biz.photoUrl && (
                  <img
                    src={biz.photoUrl}
                    alt={biz.photoAlt ?? biz.name}
                    width={800}
                    height={598}
                    loading={idx === 0 ? "eager" : "lazy"}
                    fetchPriority={idx === 0 ? "high" : undefined}
                    decoding="async"
                    className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xs"
                  />
                )}
              </div>

              <div className={`space-y-5 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                <div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#4E5D6C]">
                    <span className="font-semibold uppercase tracking-wider text-[#0F4477]">
                      {biz.province}
                    </span>
                    <span>Started {biz.startedDate}</span>
                    <span className="tabular-nums">Source {biz.sourceEntryId}</span>
                  </div>
                  <h2 className="mt-2 text-3xl font-bold text-[#111820]">{biz.name}</h2>
                  <p className="mt-3 text-base leading-relaxed text-[#4E5D6C]">{biz.summary}</p>
                </div>

                <div className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-[#4E5D6C]">People employed</p>
                      <p className="mt-0.5 text-2xl font-bold font-serif-display tabular-nums text-[#111820]">
                        {biz.employees}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#4E5D6C]">Monthly revenue</p>
                      <p className="mt-0.5 text-2xl font-bold font-serif-display tabular-nums text-[#111820]">
                        ${biz.monthlyRevenueUsd.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#4E5D6C]">
                      <span>Progress toward self-sustaining</span>
                      <span className="font-semibold tabular-nums text-[#175C3E]">
                        {biz.selfSustainingPct}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-[#DCE6EF]">
                      <div
                        className="h-2 rounded-full bg-[#175C3E]"
                        style={{ width: `${biz.selfSustainingPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="rounded-2xl border border-[#D2E0EE] bg-[#E8F0F8] p-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-2xl font-bold text-[#111820]">
              Interested in sourcing or mentoring a workshop?
            </h3>
            <p className="mt-1 text-sm text-[#4E5D6C]">
              Reach our Honiara enterprise coordinators directly.
            </p>
          </div>
          <Link
            to="/contact?type=business"
            className="shrink-0 rounded-full bg-[#0F4477] px-6 py-3 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
          >
            Business Partnership Inquiry
          </Link>
        </div>
      </div>
    </div>
  );
}
