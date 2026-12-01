import { useState } from "react";
import { Award, CheckCircle2, GraduationCap, Users } from "lucide-react";
import { PILLAR_LABELS, UNIVERSITY_PROBLEMS } from "../../data/mockSrcaData";

export function UniversityReviewPage() {
  const [scores, setScores] = useState<Record<string, number>>({
    "UNI-01": 91,
    "UNI-02": 87,
    "UNI-03": 94
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111820]">
            University Project Rubric &amp; Milestones
          </h1>
          <p className="mt-1 text-sm text-[#4E5D6C]">
            Score student applications against field readiness criteria and oversee milestone funding.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2F9] px-3 py-1.5 text-xs font-semibold text-[#0F4477]">
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{UNIVERSITY_PROBLEMS.length} active challenges</span>
        </span>
      </section>

      <div className="grid gap-5 xl:grid-cols-3">
        {UNIVERSITY_PROBLEMS.map((p) => {
          const rawScore = scores[p.id] ?? 85;
          const clampedScore = Math.max(0, Math.min(100, Number.isNaN(rawScore) ? 0 : rawScore));
          const barColor =
            clampedScore >= 85
              ? "bg-[#175C3E]"
              : clampedScore >= 70
                ? "bg-[#0F4477]"
                : "bg-[#C88A19]";

          return (
            <article
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-2xs space-y-5"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-[#EBF2F9] px-2.5 py-0.5 font-semibold text-[#0F4477]">
                    {PILLAR_LABELS[p.pillar]}
                  </span>
                  <span className="rounded-full bg-[#E8F4EE] px-2.5 py-0.5 font-semibold text-[#175C3E] tabular-nums">
                    {p.status} · {p.milestoneBudgetUsd ? `$${p.milestoneBudgetUsd}` : p.budgetLabel}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#111820]">{p.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4E5D6C]">{p.summary}</p>
                </div>

                <ul className="space-y-1.5 text-xs text-[#111820]">
                  {p.milestones.map((m) => (
                    <li
                      key={m}
                      className="flex items-start gap-2 rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F4477]"
                        aria-hidden="true"
                      />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 border-t border-[#E2E8EE] pt-4 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[#4E5D6C]">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Applicants: <strong className="tabular-nums text-[#111820]">{p.applicantsCount ?? 0}</strong>
                    </span>
                  </span>
                  <label className="flex items-center gap-2 font-medium text-[#111820]">
                    <Award className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
                    <span>Score:</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      aria-label={`Rubric score for ${p.title}`}
                      value={scores[p.id] ?? 85}
                      onChange={(e) =>
                        setScores((prev) => ({ ...prev, [p.id]: Number(e.target.value) }))
                      }
                      className="w-16 rounded-lg border border-[#E2E8EE] bg-[#F7F9FB] px-2 py-1 text-center font-semibold tabular-nums text-[#111820] focus:bg-white"
                    />
                  </label>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-[#DCE6EF]">
                  <div
                    className={`h-2 rounded-full transition-all ${barColor}`}
                    style={{ width: `${clampedScore}%` }}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
