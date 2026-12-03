import { FormEvent, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, FileText, Mail, Send, X } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId, UniversityProblem } from "../../data/mockSrcaData";
import { InteriorHero } from "../../components/public/InteriorHero";

const RUBRIC_CRITERIA = [
  { label: "Local fit & offline use", weight: "30%" },
  { label: "Works on budget Android & 3G", weight: "25%" },
  { label: "Community impact", weight: "25%" },
  { label: "Easy for staff to maintain", weight: "20%" }
];

const ACADEMIC_PARTNERS = [
  "Brigham Young University — Information Systems",
  "University of the South Pacific",
  "Orchard Charities",
  "BYU Pathway Worldwide"
];

export function UniversityBoardPage() {
  const {
    universityProblems,
    universityApplications,
    universityMilestones,
    submitUniversityApplication,
    submitMilestoneReport
  } = usePrototype();

  const [pillarFilter, setPillarFilter] = useState<PillarId | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "Open" | "Funded">("all");

  // Application Modal State + Native <dialog> Focus Management
  const [applyProblem, setApplyProblem] = useState<UniversityProblem | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const [universityName, setUniversityName] = useState("");
  const [programName, setProgramName] = useState("");
  const [teamName, setTeamName] = useState("");
  const [teamSize, setTeamSize] = useState("4");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [facultyAdvisor, setFacultyAdvisor] = useState("");
  const [semesterTerm, setSemesterTerm] = useState("Spring 2027");
  const [requestedBudget, setRequestedBudget] = useState("3000");
  const [proposalSummary, setProposalSummary] = useState("");
  const [proposalUrl, setProposalUrl] = useState("");
  const [appConsent, setAppConsent] = useState(false);
  const [appBusy, setAppBusy] = useState(false);
  const [appError, setAppError] = useState<string | null>(null);
  const [appSuccess, setAppSuccess] = useState<string | null>(null);

  // Milestone Progress Report Form State
  const [reportingMilestoneId, setReportingMilestoneId] = useState<string | null>(null);
  const [reportText, setReportText] = useState("");
  const [reportUrl, setReportUrl] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [reportNotice, setReportNotice] = useState<string | null>(null);

  const visibleProblems = universityProblems.filter((p) => {
    if (pillarFilter !== "all" && p.pillar !== pillarFilter) return false;
    if (statusFilter === "Open" && p.status !== "Open") return false;
    if (statusFilter === "Funded" && p.status !== "Funded") return false;
    return true;
  });

  const acceptedApps = universityApplications.filter((a) => a.decisionStatus === "accepted");

  const closeApplicationModal = () => {
    const el = dialogRef.current;
    if (el && el.open && typeof el.close === "function") {
      el.close();
    }
    setApplyProblem(null);
    const trigger = lastTriggerRef.current;
    lastTriggerRef.current = null;
    if (trigger && typeof trigger.focus === "function") {
      window.setTimeout(() => trigger.focus(), 0);
    }
  };

  const openApplicationModal = (problem: UniversityProblem, triggerEl?: HTMLElement | null) => {
    lastTriggerRef.current =
      triggerEl ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setApplyProblem(problem);
    setRequestedBudget(String(problem.milestoneBudgetUsd || 3000));
    setAppError(null);
    setAppSuccess(null);
  };

  useEffect(() => {
    const el = dialogRef.current;
    if (!applyProblem || !el) return;
    if (typeof el.showModal === "function") {
      if (!el.open) el.showModal();
    } else {
      el.setAttribute("open", "");
    }
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.preventDefault();
        closeApplicationModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (el.open && typeof el.close === "function") {
        el.close();
      }
    };
  }, [applyProblem]);

  const handleApplicationSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!applyProblem || appBusy) return;
    const missing: string[] = [];
    if (!universityName.trim()) missing.push("university");
    if (!programName.trim()) missing.push("academic program");
    if (!teamName.trim()) missing.push("team name");
    if (!contactName.trim()) missing.push("lead contact name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) missing.push("valid email");
    if (proposalSummary.trim().length < 10) missing.push("project plan (10+ characters)");
    if (!appConsent) missing.push("consent checkbox");
    if (missing.length > 0) {
      setAppError(`Please complete: ${missing.join(", ")}.`);
      return;
    }
    setAppBusy(true);
    setAppError(null);
    const res = await submitUniversityApplication({
      problemId: applyProblem.id,
      universityName: universityName.trim(),
      programName: programName.trim(),
      teamName: teamName.trim(),
      teamSize: Number(teamSize) || 3,
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      facultyAdvisor: facultyAdvisor.trim() || undefined,
      semesterTerm: semesterTerm.trim() || undefined,
      proposalSummary: proposalSummary.trim(),
      proposalUrl: proposalUrl.trim() || undefined,
      requestedBudgetUsd: Number(requestedBudget) || applyProblem.milestoneBudgetUsd,
      consentToContact: true
    });
    setAppBusy(false);
    if (!res.ok) {
      setAppError(res.error || "Could not submit team application.");
      return;
    }
    setAppSuccess(
      `Application received for ${applyProblem.title}. Our team will review it and follow up by email.`
    );
    setUniversityName("");
    setProgramName("");
    setTeamName("");
    setContactName("");
    setContactEmail("");
    setFacultyAdvisor("");
    setProposalSummary("");
    setProposalUrl("");
    setAppConsent(false);
    closeApplicationModal();
  };

  const handleMilestoneSubmit = async (e: FormEvent, milestoneId: string) => {
    e.preventDefault();
    if (reportBusy) return;
    setReportBusy(true);
    setReportNotice(null);
    const res = await submitMilestoneReport(milestoneId, {
      progressReportText: reportText.trim(),
      reportUrl: reportUrl.trim() || undefined
    });
    setReportBusy(false);
    if (!res.ok) {
      setReportNotice(res.error || "Could not submit progress update.");
      return;
    }
    setReportingMilestoneId(null);
    setReportText("");
    setReportUrl("");
    setReportNotice("Progress update submitted. Our team will review it shortly.");
  };

  return (
    <div className="bg-white">
      <InteriorHero
        tone="navy"
        eyebrow="Academic Partnerships"
        title="University Project Board"
        maxWidth="6xl"
        align="center"
        summary="Solomon Islands field projects for student teams, with milestone-gated funding."
      />

      {/* How It Works & Scoring Band */}
      <section className="border-b border-[#E3E7EC] bg-[#F8F4E8]/60 py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 space-y-8">
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <h2 className="text-base font-bold text-[#0E2A47]">Apply with your team</h2>
              <p className="mt-1 text-sm text-[#526273]">
                Pick an open project below or pitch your own.
              </p>
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0E2A47]">Proposal review</h2>
              <p className="mt-1 text-sm text-[#526273]">
                Scored out of 100 on 4 clear field criteria.
              </p>
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0E2A47]">Milestone funding</h2>
              <p className="mt-1 text-sm text-[#526273]">
                Funding releases across 3 verified milestones.
              </p>
            </div>
          </div>

          <div className="border-t border-[#E3E7EC] pt-6 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#526273]">
              Scoring criteria
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              {RUBRIC_CRITERIA.map((crit) => (
                <div
                  key={crit.label}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#E3E7EC] bg-white px-4 py-3"
                >
                  <span className="font-medium text-[#0E2A47]">{crit.label}</span>
                  <span className="font-bold text-[#0D4F8B] tabular-nums">{crit.weight}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#526273]">
              <strong className="font-semibold text-[#0E2A47]">Requirements:</strong> budget
              Android, 3G/offline support, low power, and strict privacy.
            </p>
          </div>
        </div>
      </section>

      {/* Open Projects */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 space-y-8">
          {appSuccess && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-[#136F4A] bg-[#EBF4E7] p-4 text-sm text-[#0E2A47]"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#136F4A]"
                aria-hidden="true"
              />
              <span>{appSuccess}</span>
            </div>
          )}

          {/* Filters + Pitch a Custom Project CTA */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={pillarFilter === "all"}
                onClick={() => setPillarFilter("all")}
                className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  pillarFilter === "all"
                    ? "border-[#0D4F8B] bg-[#0D4F8B] text-white"
                    : "border-[#E3E7EC] bg-white text-[#0E2A47] hover:bg-[#E8F2FC]"
                }`}
              >
                All Pillars
              </button>
              {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={pillarFilter === p}
                  onClick={() => setPillarFilter(p)}
                  className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                    pillarFilter === p
                      ? "border-[#0D4F8B] bg-[#0D4F8B] text-white"
                      : "border-[#E3E7EC] bg-white text-[#0E2A47] hover:bg-[#E8F2FC]"
                  }`}
                >
                  {PILLAR_LABELS[p]}
                </button>
              ))}

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | "Open" | "Funded")}
                aria-label="Filter projects by status"
                className="min-h-[44px] rounded-full border border-[#E3E7EC] bg-white px-4 py-2 text-xs font-semibold text-[#0E2A47]"
              >
                <option value="all">All Statuses</option>
                <option value="Open">Open</option>
                <option value="Funded">Funded</option>
              </select>
            </div>

            <Link
              to="/contact?type=university&source=/university-board"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full border border-[#0D4F8B] bg-white px-5 py-2.5 text-xs font-semibold text-[#0D4F8B] hover:bg-[#E8F2FC] transition-colors"
            >
              Pitch a custom project
            </Link>
          </div>

          {/* Project Cards */}
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
            {visibleProblems.map((problem) => {
              const count = problem.applicantsCount ?? 0;
              const applicantLabel = count === 1 ? "1 team applied" : `${count} teams applied`;
              return (
                <article
                  key={problem.id}
                  className="flex flex-col justify-between rounded-xl border border-[#E3E7EC] bg-white p-7 shadow-2xs transition-shadow hover:shadow-md space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold uppercase tracking-[0.18em] text-[#0D4F8B]">
                        {PILLAR_LABELS[problem.pillar]}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          problem.status === "Funded"
                            ? "bg-[#EBF4E7] text-[#136F4A]"
                            : "bg-[#E8F2FC] text-[#0D4F8B]"
                        }`}
                      >
                        {problem.status}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47]">
                        {problem.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#526273]">
                        {problem.summary}
                      </p>
                      <p className="mt-3 text-xs text-[#526273] tabular-nums">
                        <strong className="font-semibold text-[#0E2A47]">
                          ${problem.milestoneBudgetUsd.toLocaleString()} budget
                        </strong>{" "}
                        · {problem.timelineWeeks} weeks · Local lead: {problem.sponsorLead}
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#0E2A47]">Milestones</p>
                      <ul className="space-y-1 text-xs leading-relaxed text-[#526273]">
                        {problem.milestones.map((m) => (
                          <li key={m} className="flex items-start gap-2">
                            <span
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D4F8B]"
                              aria-hidden="true"
                            />
                            <span>{m}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E3E7EC] pt-4 text-xs">
                    <span className="text-[#526273] tabular-nums">{applicantLabel}</span>
                    {problem.status === "Open" ? (
                      <button
                        type="button"
                        onClick={(e) => openApplicationModal(problem, e.currentTarget)}
                        className="min-h-[44px] rounded-full bg-[#0D4F8B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#093B6A] transition-colors cursor-pointer"
                      >
                        Apply as a student team
                      </button>
                    ) : (
                      <span className="font-semibold text-[#136F4A]">Funded · In progress</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Funded Teams */}
      <section className="border-y border-[#E3E7EC] bg-[#F8F4E8]/60 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
              In Progress
            </p>
            <h2 className="mt-2 font-serif-display text-3xl font-bold text-[#0E2A47]">
              Active Funded Teams
            </h2>
            <p className="mt-1 text-sm text-[#526273]">
              Teams submit a milestone update to unlock each payment.
            </p>
          </div>

          {reportNotice && (
            <div
              role="status"
              className="rounded-xl border border-[#136F4A] bg-[#EBF4E7] px-4 py-3 text-xs font-semibold text-[#136F4A]"
            >
              {reportNotice}
            </div>
          )}

          {acceptedApps.map((app) => {
            const problem = universityProblems.find((p) => p.id === app.problemId);
            const appMilestones = universityMilestones
              .filter((m) => m.applicationId === app.id)
              .sort((a, b) => a.milestoneNo - b.milestoneNo);

            return (
              <div
                key={app.id}
                className="rounded-xl border border-[#E3E7EC] bg-white p-6 sm:p-7 shadow-2xs space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#0D4F8B]">{problem?.title}</p>
                    <h3 className="mt-0.5 text-lg font-bold text-[#0E2A47]">
                      {app.teamName} · {app.universityName}
                    </h3>
                    <p className="text-xs text-[#526273]">
                      {app.programName} · Score: {app.totalScore} of 100 · Advisor:{" "}
                      {app.facultyAdvisor || "Faculty Supervised"}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#EBF4E7] px-3 py-1 text-xs font-semibold text-[#136F4A]">
                    Approved
                  </span>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                  {appMilestones.map((m) => {
                    const badge =
                      m.status === "funded"
                        ? { text: "Paid", cls: "bg-[#EBF4E7] text-[#136F4A]" }
                        : m.status === "report_submitted"
                          ? { text: "Under Review", cls: "bg-[#E8F2FC] text-[#0D4F8B]" }
                          : { text: "Up Next", cls: "bg-[#FFF8E6] text-[#8A5A00]" };

                    return (
                      <div
                        key={m.id}
                        className="flex flex-col justify-between rounded-xl border border-[#E3E7EC] bg-[#F8FAFC] p-4 text-xs space-y-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-semibold ${badge.cls}`}
                            >
                              {badge.text}
                            </span>
                            <span className="font-bold text-[#0E2A47] tabular-nums">
                              ${m.fundingAmountUsd.toLocaleString()}
                            </span>
                          </div>
                          <p className="font-bold text-[#0E2A47]">{m.title}</p>
                          {m.progressReportText && (
                            <p className="text-[#526273] leading-relaxed">
                              <FileText
                                className="mr-1 inline h-3.5 w-3.5 text-[#0D4F8B]"
                                aria-hidden="true"
                              />
                              {m.progressReportText}
                            </p>
                          )}
                        </div>

                        {m.status === "pending" && reportingMilestoneId !== m.id && (
                          <button
                            type="button"
                            onClick={() => {
                              setReportingMilestoneId(m.id);
                              setReportText("");
                              setReportUrl("");
                            }}
                            className="min-h-[44px] w-full rounded-full border border-[#0D4F8B] bg-white px-3 py-2 font-semibold text-[#0D4F8B] hover:bg-[#E8F2FC] cursor-pointer"
                          >
                            Submit progress update
                          </button>
                        )}

                        {reportingMilestoneId === m.id && (
                          <form
                            onSubmit={(e) => handleMilestoneSubmit(e, m.id)}
                            className="space-y-2.5 border-t border-[#E3E7EC] pt-3"
                          >
                            <div>
                              <label
                                htmlFor={`milestone-summary-${m.id}`}
                                className="mb-1 block text-xs font-semibold text-[#0E2A47]"
                              >
                                What did your team complete? *
                              </label>
                              <textarea
                                id={`milestone-summary-${m.id}`}
                                rows={3}
                                required
                                minLength={10}
                                value={reportText}
                                onChange={(e) => setReportText(e.target.value)}
                                placeholder="Summarize deliverables, test results, and field handoff notes"
                                className="w-full rounded-lg border border-[#E3E7EC] bg-white p-2.5 text-xs"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor={`milestone-link-${m.id}`}
                                className="mb-1 block text-xs font-semibold text-[#0E2A47]"
                              >
                                Optional project or demo link
                              </label>
                              <input
                                id={`milestone-link-${m.id}`}
                                type="url"
                                autoComplete="url"
                                value={reportUrl}
                                onChange={(e) => setReportUrl(e.target.value)}
                                placeholder="https://github.com/..."
                                className="min-h-[44px] w-full rounded-lg border border-[#E3E7EC] bg-white px-2.5 py-2 text-xs"
                              />
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="submit"
                                disabled={reportBusy}
                                className="min-h-[44px] flex-1 rounded-full bg-[#0D4F8B] py-2 font-semibold text-white hover:bg-[#093B6A] cursor-pointer"
                              >
                                {reportBusy ? "Submitting..." : "Submit update"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setReportingMilestoneId(null)}
                                className="min-h-[44px] rounded-full border border-[#E3E7EC] bg-white px-4 py-2 text-[#526273]"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Named University Contact & Academic Partners */}
      <section className="bg-white pt-16 pb-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2 items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
                University Desk
              </p>
              <h2 className="mt-2 font-serif-display text-3xl font-bold text-[#0E2A47]">
                Questions about a university project?
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#526273]">
                Email Austin Pence or Tanner Abbott about course fit, faculty sponsorship, or data
                guidelines.
              </p>
              <a
                href="mailto:universities@solomonriseandcare.com"
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#0D4F8B] hover:underline"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>universities@solomonriseandcare.com</span>
              </a>
            </div>
            <div className="rounded-xl border border-[#E3E7EC] bg-[#F8F4E8]/50 p-6 sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#526273]">
                Academic &amp; Sponsor Partners
              </p>
              <ul className="mt-4 divide-y divide-[#E3E7EC] text-sm font-medium text-[#0E2A47]">
                {ACADEMIC_PARTNERS.map((p) => (
                  <li key={p} className="py-2.5 first:pt-0 last:pb-0">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Native <dialog> Student Team Application Modal */}
      {applyProblem && (
        <dialog
          ref={dialogRef}
          aria-labelledby="uni-apply-modal-title"
          onCancel={(e) => {
            e.preventDefault();
            closeApplicationModal();
          }}
          onClick={(e) => {
            if (e.target === dialogRef.current) {
              closeApplicationModal();
            }
          }}
          className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-[#E3E7EC] bg-white p-0 shadow-xl backdrop:bg-[#0E2A47]/60"
        >
          <div className="p-6 sm:p-7 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#E3E7EC] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0D4F8B]">
                  {PILLAR_LABELS[applyProblem.pillar]}
                </p>
                <h2
                  id="uni-apply-modal-title"
                  className="mt-1 font-serif-display text-xl font-bold text-[#0E2A47]"
                >
                  {applyProblem.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close application form"
                onClick={closeApplicationModal}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#526273] hover:bg-[#F8FAFC] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {appError && (
              <div
                id="uni-apply-error"
                role="alert"
                className="rounded-xl border border-[#B42318] bg-[#FEF3F2] px-3.5 py-2.5 text-xs font-semibold text-[#B42318]"
              >
                {appError}
              </div>
            )}

            <form onSubmit={handleApplicationSubmit} noValidate className="space-y-3.5 text-xs">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="uni-app-university" className="block font-semibold text-[#0E2A47]">
                    University *
                  </label>
                  <input
                    id="uni-app-university"
                    type="text"
                    autoComplete="organization"
                    required
                    value={universityName}
                    onChange={(e) => setUniversityName(e.target.value)}
                    placeholder="e.g. Brigham Young University"
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="uni-app-program" className="block font-semibold text-[#0E2A47]">
                    Academic Program *
                  </label>
                  <input
                    id="uni-app-program"
                    type="text"
                    required
                    value={programName}
                    onChange={(e) => setProgramName(e.target.value)}
                    placeholder="e.g. BS Information Systems"
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="uni-app-team-name" className="block font-semibold text-[#0E2A47]">
                    Team Name *
                  </label>
                  <input
                    id="uni-app-team-name"
                    type="text"
                    required
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Pacific Systems Group"
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="uni-app-team-size" className="block font-semibold text-[#0E2A47]">
                    Team Size
                  </label>
                  <input
                    id="uni-app-team-size"
                    type="number"
                    min={1}
                    max={20}
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="uni-app-contact-name"
                    className="block font-semibold text-[#0E2A47]"
                  >
                    Lead Contact Name *
                  </label>
                  <input
                    id="uni-app-contact-name"
                    type="text"
                    autoComplete="name"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="uni-app-contact-email"
                    className="block font-semibold text-[#0E2A47]"
                  >
                    Lead Contact Email *
                  </label>
                  <input
                    id="uni-app-contact-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    aria-describedby={appError ? "uni-apply-error" : undefined}
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="uni-app-advisor" className="block font-semibold text-[#0E2A47]">
                    Faculty Advisor
                  </label>
                  <input
                    id="uni-app-advisor"
                    type="text"
                    value={facultyAdvisor}
                    onChange={(e) => setFacultyAdvisor(e.target.value)}
                    placeholder="Optional faculty sponsor"
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <span className="block font-semibold text-[#0E2A47]">
                    Semester &amp; Requested Budget
                  </span>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    <input
                      id="uni-app-semester"
                      type="text"
                      value={semesterTerm}
                      onChange={(e) => setSemesterTerm(e.target.value)}
                      aria-label="Semester term"
                      className="min-h-[44px] w-full rounded-lg border border-[#E3E7EC] px-2.5 py-2 text-xs"
                    />
                    <input
                      id="uni-app-budget"
                      type="number"
                      min={0}
                      max={50000}
                      value={requestedBudget}
                      onChange={(e) => setRequestedBudget(e.target.value)}
                      aria-label="Requested milestone budget USD"
                      className="min-h-[44px] w-full rounded-lg border border-[#E3E7EC] px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="uni-app-plan" className="block font-semibold text-[#0E2A47]">
                  Project Plan *
                </label>
                <textarea
                  id="uni-app-plan"
                  rows={3}
                  required
                  minLength={10}
                  value={proposalSummary}
                  onChange={(e) => setProposalSummary(e.target.value)}
                  placeholder="Briefly describe what your team will build, your timeline, and how it works offline."
                  className="mt-1 w-full rounded-lg border border-[#E3E7EC] p-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="uni-app-url" className="block font-semibold text-[#0E2A47]">
                  Proposal or Repository Link (optional)
                </label>
                <input
                  id="uni-app-url"
                  type="url"
                  autoComplete="url"
                  value={proposalUrl}
                  onChange={(e) => setProposalUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-[#E3E7EC] px-3 py-2 text-sm"
                />
              </div>

              <label
                htmlFor="uni-app-consent"
                className="flex min-h-[44px] items-center gap-2.5 pt-1"
              >
                <input
                  id="uni-app-consent"
                  type="checkbox"
                  checked={appConsent}
                  onChange={(e) => setAppConsent(e.target.checked)}
                  className="h-4 w-4 shrink-0 accent-[#0D4F8B]"
                />
                <span className="text-[#526273]">
                  I allow SRCA to review this application and contact our team and faculty advisor.
                  *
                </span>
              </label>

              <button
                type="submit"
                disabled={appBusy}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0D4F8B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{appBusy ? "Submitting application..." : "Submit Team Application"}</span>
              </button>
            </form>
          </div>
        </dialog>
      )}
    </div>
  );
}
