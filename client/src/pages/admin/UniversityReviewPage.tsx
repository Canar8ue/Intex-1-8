import { FormEvent, useState } from "react";
import {
  Award,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  FileText,
  GraduationCap,
  Plus,
  Trash2,
  Users,
  XCircle
} from "lucide-react";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { usePrototype } from "../../context/PrototypeContext";
import {
  PILLAR_LABELS,
  PillarId,
  RubricScores,
  UniversityApplication,
  UniversityProblem
} from "../../data/mockSrcaData";

type AdminUniTab = "applications" | "milestones" | "challenges";

export function UniversityReviewPage({ embedded = false }: { embedded?: boolean }) {
  const {
    universityProblems,
    universityApplications,
    universityMilestones,
    role,
    createUniversityProblem,
    updateUniversityProblemStatus,
    deleteUniversityProblem,
    reviewUniversityApplication,
    releaseMilestoneFunding
  } = usePrototype();

  const isViewer = role === "viewer";
  const [tab, setTab] = useState<AdminUniTab>("applications");
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<
    | { kind: "deleteProblem"; problem: UniversityProblem }
    | { kind: "declineApp"; app: UniversityApplication }
    | null
  >(null);

  // Per-application rubric draft state
  const [draftScores, setDraftScores] = useState<Record<string, RubricScores>>({});
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});

  // New Challenge Modal/Form
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPillar, setNewPillar] = useState<PillarId>("education");
  const [newSponsor, setNewSponsor] = useState("SR&C Field Operations");
  const [newBudget, setNewBudget] = useState("3000");
  const [newWeeks, setNewWeeks] = useState("12");
  const [newSummary, setNewSummary] = useState("");
  const [newMilestonesText, setNewMilestonesText] = useState(
    "M1: Field requirements & offline schema\nM2: Prototype verified on <1 MB 3G\nM3: Honiara crew training & handoff"
  );

  const pendingApps = universityApplications.filter(
    (a) => a.decisionStatus === "submitted" || a.decisionStatus === "under_review"
  );
  const committedUsd = universityMilestones.reduce((s, m) => s + m.fundingAmountUsd, 0);
  const releasedUsd = universityMilestones
    .filter((m) => m.status === "funded")
    .reduce((s, m) => s + m.fundingAmountUsd, 0);

  const getScoresFor = (app: UniversityApplication): RubricScores =>
    draftScores[app.id] ?? app.rubricScores;

  const setCriterion = (app: UniversityApplication, key: keyof RubricScores, val: number, max: number) => {
    const cur = getScoresFor(app);
    const clamped = Math.max(0, Math.min(max, Number.isNaN(val) ? 0 : val));
    setDraftScores((prev) => ({ ...prev, [app.id]: { ...cur, [key]: clamped } }));
  };

  const handleReview = async (
    app: UniversityApplication,
    decisionStatus: "under_review" | "accepted" | "declined"
  ) => {
    if (isViewer) return;
    setNotice(null);
    setErrorMsg(null);
    const rubricScores = getScoresFor(app);
    const reviewerNotes = draftNotes[app.id] ?? app.reviewerNotes;
    const res = await reviewUniversityApplication(app.id, {
      rubricScores,
      reviewerNotes,
      decisionStatus
    });
    if (!res.ok) {
      setErrorMsg(res.error || "Could not save rubric review.");
      return;
    }
    const total =
      rubricScores.localFit +
      rubricScores.feasibility +
      rubricScores.impact +
      rubricScores.sustainability;
    setNotice(
      decisionStatus === "accepted"
        ? `Approved ${app.teamName} (${total}/100) and initialized milestone funding tranches.`
        : decisionStatus === "declined"
          ? `Declined ${app.teamName} (${total}/100).`
          : `Saved rubric score for ${app.teamName} (${total}/100).`
    );
  };

  const handleRelease = async (milestoneId: string, title: string, amountUsd: number) => {
    if (isViewer) return;
    setNotice(null);
    setErrorMsg(null);
    const res = await releaseMilestoneFunding(milestoneId);
    if (!res.ok) {
      setErrorMsg(res.error || "Could not release milestone funding.");
      return;
    }
    setNotice(`Verified progress report for ${title} and released $${amountUsd.toLocaleString()}.`);
  };

  const handleCreateChallenge = async (e: FormEvent) => {
    e.preventDefault();
    if (isViewer) return;
    setNotice(null);
    setErrorMsg(null);
    const milestones = newMilestonesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const res = await createUniversityProblem({
      title: newTitle.trim(),
      pillar: newPillar,
      sponsorLead: newSponsor.trim(),
      milestoneBudgetUsd: Number(newBudget) || 3000,
      timelineWeeks: Number(newWeeks) || 12,
      summary: newSummary.trim(),
      milestones: milestones.length >= 2 ? milestones : ["M1: Discovery & Design", "M2: Field Delivery"]
    });
    if (!res.ok) {
      setErrorMsg(res.error || "Could not create challenge.");
      return;
    }
    setNewTitle("");
    setNewSummary("");
    setShowNewForm(false);
    setNotice("Posted new challenge to the public University Project Board.");
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs space-y-4">
        {!embedded && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111820]">
                University Projects &amp; Applications
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#4E5D6C]">
                Score student applications and release milestone funding after verifying progress.
              </p>
            </div>
            <button
              type="button"
              disabled={isViewer}
              onClick={() => setShowNewForm((v) => !v)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0F4477] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B335A] disabled:opacity-45 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Post New Challenge</span>
            </button>
          </div>
        )}

        {/* Summary KPI Strip */}
        <div
          className={`grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs ${
            embedded ? "" : "border-t border-[#E2E8EE] pt-4"
          }`}
        >
          <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3">
            <span className="text-[#4E5D6C]">Active Challenges</span>
            <p className="mt-1 text-lg font-bold text-[#111820] tabular-nums">
              {universityProblems.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8EE] bg-[#FBF5E6] p-3">
            <span className="text-[#946208]">Pending Applications</span>
            <p className="mt-1 text-lg font-bold text-[#946208] tabular-nums">
              {pendingApps.length}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8EE] bg-[#EBF2F9] p-3">
            <span className="text-[#0F4477]">Committed Tranches</span>
            <p className="mt-1 text-lg font-bold text-[#0F4477] tabular-nums">
              ${committedUsd.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-[#E2E8EE] bg-[#E8F4EE] p-3">
            <span className="text-[#175C3E]">Released Funding</span>
            <p className="mt-1 text-lg font-bold text-[#175C3E] tabular-nums">
              ${releasedUsd.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8EE] pt-4">
          <div className="flex flex-wrap gap-2">
          {[
            {
              id: "applications" as AdminUniTab,
              label: `Team Applications (${universityApplications.length})`,
              icon: Users
            },
            {
              id: "milestones" as AdminUniTab,
              label: `Milestone Funding (${universityMilestones.length})`,
              icon: DollarSign
            },
            {
              id: "challenges" as AdminUniTab,
              label: `Open Challenges (${universityProblems.length})`,
              icon: GraduationCap
            }
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  active
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
          </div>
          {embedded && (
            <button
              type="button"
              disabled={isViewer}
              onClick={() => setShowNewForm((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#0F4477] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0B335A] disabled:opacity-45 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Post New Challenge</span>
            </button>
          )}
        </div>
      </section>

      {notice && (
        <div
          role="status"
          className="rounded-xl border border-[#175C3E]/25 bg-[#E8F4EE] px-4 py-3 text-xs font-semibold text-[#175C3E]"
        >
          {notice}
        </div>
      )}
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[#B42318]/25 bg-[#FEF3F2] px-4 py-3 text-xs font-semibold text-[#B42318]"
        >
          {errorMsg}
        </div>
      )}

      {showNewForm && (
        <form
          onSubmit={handleCreateChallenge}
          className="rounded-2xl border border-[#D2E0EE] bg-white p-5 shadow-2xs space-y-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111820]">Post New University Challenge</h2>
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="font-semibold text-[#4E5D6C] hover:text-[#111820]"
            >
              Cancel
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="sm:col-span-2 block">
              <span className="font-semibold text-[#111820]">Challenge Title</span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Offline Solar Voltage Monitor for Clinics"
                className="mt-1 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820]"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#111820]">Pillar</span>
              <select
                value={newPillar}
                onChange={(e) => setNewPillar(e.target.value as PillarId)}
                className="mt-1 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820]"
              >
                {(Object.keys(PILLAR_LABELS) as PillarId[]).map((p) => (
                  <option key={p} value={p}>
                    {PILLAR_LABELS[p]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="font-semibold text-[#111820]">Sponsor Lead</span>
              <input
                type="text"
                required
                value={newSponsor}
                onChange={(e) => setNewSponsor(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820]"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#111820]">Milestone Budget (USD)</span>
              <input
                type="number"
                required
                min={500}
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820]"
              />
            </label>
            <label className="block">
              <span className="font-semibold text-[#111820]">Timeline (Weeks)</span>
              <input
                type="number"
                required
                min={2}
                value={newWeeks}
                onChange={(e) => setNewWeeks(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820]"
              />
            </label>
            <label className="sm:col-span-2 block">
              <span className="font-semibold text-[#111820]">Problem Summary</span>
              <input
                type="text"
                required
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Describe field constraint and expected deliverable..."
                className="mt-1 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820]"
              />
            </label>
          </div>
          <label className="block">
            <span className="font-semibold text-[#111820]">Milestones (one per line)</span>
            <textarea
              rows={3}
              value={newMilestonesText}
              onChange={(e) => setNewMilestonesText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3 text-xs text-[#111820]"
            />
          </label>
          <button
            type="submit"
            disabled={isViewer}
            className="rounded-full bg-[#0F4477] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0B335A] disabled:opacity-45 cursor-pointer"
          >
            Publish Challenge to Board
          </button>
        </form>
      )}

      {/* TAB 1: APPLICATIONS & 4-CRITERION RUBRIC SCORING */}
      {tab === "applications" && (
        <div className="space-y-4">
          {universityApplications.map((app) => {
            const problem = universityProblems.find((p) => p.id === app.problemId);
            const scores = getScoresFor(app);
            const total =
              scores.localFit + scores.feasibility + scores.impact + scores.sustainability;
            const decisionBadge =
              app.decisionStatus === "accepted"
                ? "bg-[#E8F4EE] text-[#175C3E]"
                : app.decisionStatus === "declined"
                  ? "bg-[#FEF3F2] text-[#B42318]"
                  : "bg-[#FBF5E6] text-[#946208]";

            return (
              <article
                key={app.id}
                className="rounded-2xl border border-[#E2E8EE] bg-white p-5 sm:p-6 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-[#EBF2F9] px-2.5 py-0.5 font-semibold text-[#0F4477]">
                        {app.problemId}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${decisionBadge}`}>
                        {app.decisionStatus.replace("_", " ")}
                      </span>
                      <span className="text-[#4E5D6C] tabular-nums">
                        {app.semesterTerm} · {app.teamSize} students · Requested $
                        {app.requestedBudgetUsd.toLocaleString()}
                      </span>
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-[#111820]">
                      {app.teamName} — {app.universityName}
                    </h2>
                    <p className="text-xs text-[#4E5D6C]">
                      {app.programName} · Lead: {app.contactName} ({app.contactEmail})
                      {app.facultyAdvisor ? ` · Advisor: ${app.facultyAdvisor}` : ""}
                    </p>
                    {problem && (
                      <p className="mt-1 text-xs font-medium text-[#0F4477]">
                        Challenge: {problem.title}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F9FB] border border-[#E2E8EE] px-3 py-1.5 text-sm font-bold text-[#111820] tabular-nums">
                      <Award className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
                      <span>{total} / 100</span>
                    </span>
                  </div>
                </div>

                <p className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 text-xs leading-relaxed text-[#111820]">
                  {app.proposalSummary}
                  {app.proposalUrl && (
                    <a
                      href={app.proposalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 font-semibold text-[#0F4477] hover:underline block"
                    >
                      <span>View Proposal Repository / Doc</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </p>

                {/* 4-Criterion Rubric Grid */}
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                  {[
                    { key: "localFit" as const, label: "Local Fit & Offline (0–30)", max: 30 },
                    { key: "feasibility" as const, label: "Feasibility (0–25)", max: 25 },
                    { key: "impact" as const, label: "Community Impact (0–25)", max: 25 },
                    { key: "sustainability" as const, label: "Sustainability (0–20)", max: 20 }
                  ].map((crit) => (
                    <label
                      key={crit.key}
                      className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3 block"
                    >
                      <span className="font-semibold text-[#111820] block">{crit.label}</span>
                      <input
                        type="number"
                        min={0}
                        max={crit.max}
                        disabled={isViewer}
                        value={scores[crit.key]}
                        onChange={(e) => setCriterion(app, crit.key, Number(e.target.value), crit.max)}
                        className="mt-1.5 w-full rounded-lg border border-[#E2E8EE] bg-white px-2.5 py-1.5 font-semibold tabular-nums text-[#111820] disabled:opacity-60"
                      />
                    </label>
                  ))}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-[#E2E8EE] pt-4 text-xs">
                  <input
                    type="text"
                    disabled={isViewer}
                    value={draftNotes[app.id] ?? app.reviewerNotes}
                    onChange={(e) => setDraftNotes((prev) => ({ ...prev, [app.id]: e.target.value }))}
                    placeholder="Reviewer notes on offline readiness, budget, and milestones..."
                    aria-label={`Reviewer notes for ${app.teamName}`}
                    className="flex-1 rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-2 text-xs text-[#111820] disabled:opacity-60"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isViewer}
                      onClick={() => handleReview(app, "under_review")}
                      className="min-h-[38px] rounded-full border border-[#E2E8EE] bg-white px-4 py-2 font-semibold text-[#111820] hover:bg-[#F7F9FB] disabled:opacity-45 cursor-pointer"
                    >
                      Save Score
                    </button>
                    <button
                      type="button"
                      disabled={isViewer}
                      onClick={() => handleReview(app, "accepted")}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#175C3E] px-4 py-2 font-semibold text-white hover:bg-[#11452F] disabled:opacity-45 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Approve &amp; Fund Milestones</span>
                    </button>
                    <button
                      type="button"
                      disabled={isViewer}
                      onClick={() => setConfirmState({ kind: "declineApp", app })}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#B42318]/30 bg-white px-3.5 py-2 font-semibold text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-45 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Decline</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 2: FUNDED TEAMS & MILESTONE VERIFICATION / FUNDING RELEASE */}
      {tab === "milestones" && (
        <div className="space-y-4">
          {universityMilestones.map((m) => {
            const app = universityApplications.find((a) => a.id === m.applicationId);
            const statusClass =
              m.status === "funded"
                ? "bg-[#E8F4EE] text-[#175C3E]"
                : m.status === "report_submitted"
                  ? "bg-[#EBF2F9] text-[#0F4477]"
                  : "bg-[#FBF5E6] text-[#946208]";
            return (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-5 shadow-2xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#0F4477]">{m.problemId}</span>
                    <span className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${statusClass}`}>
                      {m.status.replace("_", " ")}
                    </span>
                    <span className="font-bold text-[#111820] tabular-nums">
                      ${m.fundingAmountUsd.toLocaleString()} tranche
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#111820]">{m.title}</h3>
                  {app && (
                    <p className="text-xs text-[#4E5D6C]">
                      Team: {app.teamName} ({app.universityName})
                    </p>
                  )}
                  {m.progressReportText ? (
                    <div className="mt-2 rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3 text-xs text-[#111820]">
                      <div className="flex items-center gap-1.5 font-semibold text-[#0F4477]">
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Submitted Team Report ({m.reportedAt})</span>
                      </div>
                      <p className="mt-1 leading-relaxed text-[#4E5D6C]">{m.progressReportText}</p>
                    </div>
                  ) : (
                    <p className="text-xs italic text-[#4E5D6C]">
                      Awaiting student team progress report submission.
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  {m.status === "funded" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F4EE] px-4 py-2 text-xs font-semibold text-[#175C3E]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Released by {m.verifiedBy || "Admin"}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isViewer || m.status !== "report_submitted"}
                      onClick={() => handleRelease(m.id, m.title, m.fundingAmountUsd)}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#0F4477] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B335A] disabled:opacity-45 cursor-pointer"
                    >
                      <DollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Verify Report &amp; Release Funding</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: OPEN CHALLENGES STATUS & CRUD */}
      {tab === "challenges" && (
        <div className="grid gap-5 xl:grid-cols-2">
          {universityProblems.map((p) => (
            <article
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8EE] bg-white p-5 shadow-2xs space-y-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-[#EBF2F9] px-2.5 py-0.5 font-semibold text-[#0F4477]">
                    {p.id} · {PILLAR_LABELS[p.pillar]}
                  </span>
                  <span className="font-semibold text-[#175C3E] tabular-nums">
                    ${p.milestoneBudgetUsd.toLocaleString()} · {p.timelineWeeks} wks
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#111820]">{p.title}</h2>
                <p className="text-xs leading-relaxed text-[#4E5D6C]">{p.summary}</p>
                <ul className="space-y-1 text-xs text-[#111820]">
                  {p.milestones.map((m) => (
                    <li key={m} className="rounded-lg border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-1.5">
                      {m}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8EE] pt-3 text-xs">
                <span className="text-[#4E5D6C]">
                  Applicants: <strong className="text-[#111820]">{p.applicantsCount ?? 0}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2">
                    <span className="font-medium text-[#4E5D6C]">Status:</span>
                    <select
                      disabled={isViewer}
                      value={p.status}
                      onChange={(e) =>
                        updateUniversityProblemStatus(p.id, e.target.value as UniversityProblem["status"])
                      }
                      className="rounded-lg border border-[#E2E8EE] bg-[#F7F9FB] px-2.5 py-1.5 text-xs font-semibold text-[#111820] disabled:opacity-60"
                    >
                      <option value="Open">Open</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Funded">Funded</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </label>
                  {role === "admin" && (
                    <button
                      type="button"
                      onClick={() => setConfirmState({ kind: "deleteProblem", problem: p })}
                      aria-label={`Delete challenge ${p.title}`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#B42318]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={
          confirmState?.kind === "deleteProblem"
            ? "Delete university challenge?"
            : "Decline student application?"
        }
        description={
          confirmState?.kind === "deleteProblem"
            ? `Are you sure you want to delete "${confirmState.problem.title}"? This will remove it from the University Project Board.`
            : confirmState?.kind === "declineApp"
              ? `Are you sure you want to decline ${confirmState.app.teamName} (${confirmState.app.universityName})?`
              : ""
        }
        confirmLabel={confirmState?.kind === "deleteProblem" ? "Yes, delete" : "Yes, decline"}
        cancelLabel="Cancel"
        tone="danger"
        onCancel={() => setConfirmState(null)}
        onConfirm={async () => {
          if (!confirmState) return;
          if (confirmState.kind === "deleteProblem") {
            const target = confirmState.problem;
            setConfirmState(null);
            const res = await deleteUniversityProblem(target.id);
            if (!res.ok) {
              setErrorMsg(res.error || "Could not delete challenge.");
            } else {
              setNotice(`Deleted challenge ${target.id} (${target.title}).`);
            }
          } else {
            const target = confirmState.app;
            setConfirmState(null);
            await handleReview(target, "declined");
          }
        }}
      />
    </div>
  );
}
