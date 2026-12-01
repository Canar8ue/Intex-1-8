import { Link } from "react-router-dom";
import { PILLAR_LABELS, UNIVERSITY_PROBLEMS } from "../../data/mockSrcaData";

export function UniversityBoardPage() {
  const workflowSteps = [
    {
      title: "Apply as a Team",
      detail: "Pick an open challenge and share your program and faculty advisor."
    },
    {
      title: "Rubric Review",
      detail: "SRCA scores feasibility, offline readiness, and local fit."
    },
    {
      title: "Milestone Funding",
      detail: "Funds release in stages as field staff verify milestones."
    }
  ];

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-14 sm:px-6 lg:px-8 xl:px-12 xl:py-16 space-y-12">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            University Project Board
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            Real field challenges with milestone funding and local mentors.
          </p>
        </header>

        <section className="space-y-4 border-y border-[#E2E8EE] py-8">
          <div className="grid gap-6 sm:grid-cols-3">
            {workflowSteps.map((step) => (
              <div key={step.title}>
                <h2 className="text-base font-bold text-[#111820]">{step.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#4E5D6C]">{step.detail}</p>
              </div>
            ))}
          </div>
          <p className="border-t border-[#E2E8EE] pt-4 text-xs text-[#4E5D6C]">
            <strong className="font-semibold text-[#111820]">Field constraints:</strong> Low-cost
            Android phones · Spotty 3G (&lt;1 MB pages) · 17% grid power · Judged on impact, local
            fit, sustainability, and feasibility.
          </p>
        </section>

        <div className="grid gap-6 xl:grid-cols-3 xl:gap-7">
          {UNIVERSITY_PROBLEMS.map((problem) => (
            <article
              key={problem.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8EE] bg-white p-7 space-y-5"
            >
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F4477]">
                    {PILLAR_LABELS[problem.pillar]} · {problem.status}
                  </span>
                  <span className="text-xs text-[#4E5D6C]">
                    Milestone budget: {problem.budgetLabel}
                  </span>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-[#111820]">{problem.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">{problem.summary}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                  {problem.milestones.map((m) => (
                    <div
                      key={m}
                      className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 text-xs leading-relaxed text-[#111820]"
                    >
                      {m}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8EE] pt-4">
                <span className="text-xs text-[#4E5D6C]">
                  Field Sponsor: <strong className="text-[#111820]">{problem.sponsorLead}</strong>
                </span>
                <Link
                  to={`/contact?type=university&problem=${encodeURIComponent(problem.id)}`}
                  className="rounded-full bg-[#0F4477] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                >
                  Apply as a student team
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
