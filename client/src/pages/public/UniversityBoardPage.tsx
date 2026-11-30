import { Link } from "react-router-dom";
import { PILLAR_LABELS, UNIVERSITY_PROBLEMS } from "../../data/mockSrcaData";

export function UniversityBoardPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-8">
      <header className="border-b border-[#DCDFD9] pb-6">
        <h1 className="text-3xl font-bold text-[#141615] sm:text-4xl">University Project Board</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#4B5552]">
          Open field challenges for student teams. Staff score applications against a rubric in the
          admin portal, and approved teams unlock funding as milestones are verified.
        </p>
      </header>

      <div className="space-y-4">
        {UNIVERSITY_PROBLEMS.map((problem) => (
          <article key={problem.id} className="rounded-lg border border-[#DCDFD9] bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#0E5A58]">
                {PILLAR_LABELS[problem.pillar]} · {problem.status}
              </span>
              <span className="text-xs text-[#4B5552] tabular-nums">
                Milestone budget: ${problem.milestoneBudgetUsd.toLocaleString()} · {problem.timelineWeeks} weeks
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-[#141615]">{problem.title}</h2>
            <p className="mt-2 text-sm text-[#4B5552]">{problem.summary}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {problem.milestones.map((m) => (
                <div key={m} className="rounded-md bg-[#F7F7F5] p-3 text-xs text-[#141615]">
                  {m}
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEFEA] pt-4">
              <span className="text-xs text-[#4B5552]">Field Sponsor: {problem.sponsorLead}</span>
              <Link
                to={`/contact?type=university&problem=${encodeURIComponent(problem.id)}`}
                className="rounded-md bg-[#0E5A58] px-4 py-2 text-sm font-medium text-white hover:bg-[#0A4341]"
              >
                Apply as a student team
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
