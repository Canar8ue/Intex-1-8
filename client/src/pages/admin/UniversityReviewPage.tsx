import { useState } from "react";
import { UNIVERSITY_PROBLEMS } from "../../data/mockSrcaData";

export function UniversityReviewPage() {
  const [scores, setScores] = useState<Record<string, number>>({
    "UNI-01": 91,
    "UNI-02": 87,
    "UNI-03": 94
  });

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-[#DCDFD9] bg-white p-5">
        <h1 className="text-2xl font-bold text-[#141615]">University Project Rubric &amp; Milestones</h1>
        <p className="mt-1 text-sm text-[#4B5552]">
          Review student applications against field readiness criteria and track milestone funding.
        </p>
      </div>

      <div className="space-y-4">
        {UNIVERSITY_PROBLEMS.map((p) => (
          <div key={p.id} className="rounded-lg border border-[#DCDFD9] bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#141615]">{p.title}</h2>
              <span className="text-xs font-semibold text-[#0E5A58] tabular-nums">
                {p.status} · Budget{" "}
                {p.milestoneBudgetUsd ? `$${p.milestoneBudgetUsd}` : p.budgetLabel}
              </span>
            </div>
            <p className="text-sm text-[#4B5552]">{p.summary}</p>
            <div className="flex flex-wrap items-center gap-4 border-t border-[#EFEFEA] pt-3 text-xs">
              <span>Applicants: <strong className="tabular-nums">{p.applicantsCount ?? 0}</strong></span>
              <label className="flex items-center gap-2">
                <span>Rubric score (0–100):</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={scores[p.id] ?? 85}
                  onChange={(e) =>
                    setScores((prev) => ({ ...prev, [p.id]: Number(e.target.value) }))
                  }
                  className="w-20 rounded border border-[#DCDFD9] px-2 py-1 tabular-nums"
                />
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
