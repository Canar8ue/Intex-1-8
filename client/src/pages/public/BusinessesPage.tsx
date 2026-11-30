import { Link } from "react-router-dom";
import { SRCA_BUSINESSES } from "../../data/mockSrcaData";

export function BusinessesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-8">
      <header className="border-b border-[#DCDFD9] pb-6">
        <h1 className="text-3xl font-bold text-[#141615] sm:text-4xl">Our Businesses</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4B5552]">
          SRCA launches local small enterprises to provide steady wages, mentorship, and practical
          management experience until each venture becomes self-sustaining.
        </p>
      </header>

      <div className="divide-y divide-[#DCDFD9] border-y border-[#DCDFD9]">
        {SRCA_BUSINESSES.map((biz) => (
          <article key={biz.id} className="grid gap-6 py-7 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#4B5552]">
                <span className="font-semibold text-[#0E5A58]">{biz.province}</span>
                <span>Started {biz.startedDate}</span>
                <span className="tabular-nums">Source {biz.sourceEntryId}</span>
              </div>
              <h2 className="mt-1.5 text-2xl font-bold text-[#141615]">{biz.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5552]">{biz.summary}</p>
            </div>

            <div className="rounded-lg border border-[#DCDFD9] bg-[#F7F7F5] p-5 space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[#4B5552]">People employed</p>
                  <p className="text-xl font-semibold tabular-nums text-[#141615]">{biz.employees}</p>
                </div>
                <div>
                  <p className="text-xs text-[#4B5552]">Monthly revenue</p>
                  <p className="text-xl font-semibold tabular-nums text-[#141615]">
                    ${biz.monthlyRevenueUsd.toLocaleString()}
                  </p>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-[#4B5552]">
                  <span>Progress toward self-sustaining</span>
                  <span className="font-semibold tabular-nums text-[#0E5A58]">
                    {biz.selfSustainingPct}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-[#DCDFD9]">
                  <div
                    className="h-2 rounded-full bg-[#0E5A58]"
                    style={{ width: `${biz.selfSustainingPct}%` }}
                  />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="rounded-lg border border-[#DCDFD9] bg-[#F7F7F5] p-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-semibold text-[#141615]">Interested in sourcing or mentoring a workshop?</h3>
          <p className="text-sm text-[#4B5552]">Reach our Honiara enterprise coordinators directly.</p>
        </div>
        <Link
          to="/contact?type=business"
          className="rounded-md bg-[#0E5A58] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0A4341]"
        >
          Business Partnership Inquiry
        </Link>
      </div>
    </div>
  );
}
