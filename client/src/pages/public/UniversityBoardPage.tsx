import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, FileText, Mail, Send, X } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId, UniversityProblem } from "../../data/mockSrcaData";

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

  // Application Modal State
  const [applyProblem, setApplyProblem] = useState<UniversityProblem | null>(null);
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

  const openApplicationModal = (problem: UniversityProblem) => {
    setApplyProblem(problem);
    setRequestedBudget(String(problem.milestoneBudgetUsd || 3000));
    setAppError(null);
    setAppSuccess(null);
  };

  const handleApplicationSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!applyProblem || appBusy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setAppError("Enter a valid student lead email address.");
      return;
    }
    if (!appConsent) {
      setAppError("Please check the consent box before submitting.");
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
    setApplyProblem(null);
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
    <div className="bg-[#FAF7F0]">
      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-14 sm:px-6 lg:px-8 xl:px-12 xl:py-16 space-y-12">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-5xl">
            University Project Board
          </h1>
          <p className="mt-3 text-base text-[#4E5D6C]">
            Real Solomon Islands projects for student teams. Apply, work with local staff, and
            receive funding at each milestone.
          </p>
        </header>

        {/* How It Works & Scoring Band */}
        <section className="space-y-6 rounded-2xl border border-[#E4DDD0] bg-[#F2ECE0] p-6 sm:p-8">
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <h2 className="text-base font-bold text-[#111820]">1. Apply with your team</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4E5D6C]">
                Choose an open project below or pitch your own idea with a faculty advisor.
              </p>
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111820]">2. Proposal review</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4E5D6C]">
                Our team scores every application on 4 clear criteria out of 100 points.
              </p>
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111820]">3. Milestone funding</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4E5D6C]">
                Approved teams receive funding in 3 steps as each milestone is completed.
              </p>
            </div>
          </div>

          <div className="border-t border-[#D8CFC0] pt-5 space-y-3">
            <p className="text-xs font-semibold text-[#111820]">How applications are scored</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              {RUBRIC_CRITERIA.map((crit) => (
                <div
                  key={crit.label}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2.5"
                >
                  <span className="font-medium text-[#111820]">{crit.label}</span>
                  <span className="font-bold text-[#0F4477] tabular-nums">{crit.weight}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#4E5D6C]">
              <strong className="font-semibold text-[#111820]">Design requirements:</strong>{" "}
              budget Android phones, slow 3G internet, limited grid power, and strict personal
              privacy.
            </p>
          </div>
        </section>

        {appSuccess && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-2xl border border-[#175C3E] bg-[#E8F4EE] p-4 text-sm text-[#111820]"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#175C3E]" aria-hidden="true" />
            <span>{appSuccess}</span>
          </div>
        )}

        {/* Filters + Pitch a Custom Project CTA */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={pillarFilter === "all"}
              onClick={() => setPillarFilter("all")}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium cursor-pointer ${
                pillarFilter === "all"
                  ? "border-[#0F4477] bg-[#0F4477] text-white"
                  : "border-[#E4DDD0] bg-white text-[#111820] hover:bg-[#F2ECE0]"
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
                className={`rounded-full border px-4 py-1.5 text-xs font-medium cursor-pointer ${
                  pillarFilter === p
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E4DDD0] bg-white text-[#111820] hover:bg-[#F2ECE0]"
                }`}
              >
                {PILLAR_LABELS[p]}
              </button>
            ))}

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "Open" | "Funded")}
              aria-label="Filter projects by status"
              className="rounded-full border border-[#E4DDD0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111820]"
            >
              <option value="all">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Funded">Funded</option>
            </select>
          </div>

          <Link
            to="/contact?type=university&source=/university-board"
            className="inline-flex shrink-0 items-center justify-center rounded-full border border-[#0F4477] bg-white px-5 py-2 text-xs font-semibold text-[#0F4477] hover:bg-[#E9F0F6] transition-colors"
          >
            Pitch a custom project
          </Link>
        </section>

        {/* Project Cards */}
        <div className="grid gap-6 lg:grid-cols-2 xl:gap-8">
          {visibleProblems.map((problem) => {
            const count = problem.applicantsCount ?? 0;
            const applicantLabel = count === 1 ? "1 team applied" : `${count} teams applied`;
            return (
              <article
                key={problem.id}
                className="srca-card srca-card-hover flex flex-col justify-between rounded-2xl p-6 sm:p-7 space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold uppercase tracking-[0.14em] text-[#0F4477]">
                      {PILLAR_LABELS[problem.pillar]}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold ${
                        problem.status === "Funded"
                          ? "bg-[#E8F4EE] text-[#175C3E]"
                          : "bg-[#EBF2F9] text-[#0F4477]"
                      }`}
                    >
                      {problem.status}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#111820]">{problem.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">{problem.summary}</p>
                    <p className="mt-3 text-xs text-[#4E5D6C] tabular-nums">
                      <strong className="font-semibold text-[#111820]">
                        ${problem.milestoneBudgetUsd.toLocaleString()} budget
                      </strong>{" "}
                      · {problem.timelineWeeks} weeks · Local lead: {problem.sponsorLead}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-[#111820]">Milestones</p>
                    <ul className="space-y-1 text-xs leading-relaxed text-[#4E5D6C]">
                      {problem.milestones.map((m) => (
                        <li key={m} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F4477]"
                            aria-hidden="true"
                          />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8EE] pt-4 text-xs">
                  <span className="text-[#4E5D6C] tabular-nums">{applicantLabel}</span>
                  {problem.status === "Open" ? (
                    <button
                      type="button"
                      onClick={() => openApplicationModal(problem)}
                      className="rounded-full bg-[#0F4477] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B335A] transition-colors cursor-pointer"
                    >
                      Apply as a student team
                    </button>
                  ) : (
                    <span className="font-semibold text-[#175C3E]">Funded · In progress</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Active Funded Teams */}
        <section className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-6 sm:p-8 space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[#111820]">Active Funded Teams</h2>
            <p className="mt-1 text-sm text-[#4E5D6C]">
              Funded teams submit a short progress update at each milestone to unlock the next
              payment.
            </p>
          </div>

          {reportNotice && (
            <div
              role="status"
              className="rounded-xl border border-[#175C3E] bg-[#E8F4EE] px-4 py-3 text-xs font-semibold text-[#175C3E]"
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
                className="rounded-2xl border border-[#E2E8EE] bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#0F4477]">{problem?.title}</p>
                    <h3 className="mt-0.5 text-lg font-bold text-[#111820]">
                      {app.teamName} · {app.universityName}
                    </h3>
                    <p className="text-xs text-[#4E5D6C]">
                      {app.programName} · Score: {app.totalScore} of 100 · Advisor:{" "}
                      {app.facultyAdvisor || "Faculty Supervised"}
                    </p>
                  </div>
                  <span className="rounded-full bg-[#E8F4EE] px-3 py-1 text-xs font-semibold text-[#175C3E]">
                    Approved
                  </span>
                </div>

                <div className="grid gap-3 lg:grid-cols-3">
                  {appMilestones.map((m) => {
                    const badge =
                      m.status === "funded"
                        ? { text: "Paid", cls: "bg-[#E8F4EE] text-[#175C3E]" }
                        : m.status === "report_submitted"
                          ? { text: "Under Review", cls: "bg-[#EBF2F9] text-[#0F4477]" }
                          : { text: "Up Next", cls: "bg-[#FBF5E6] text-[#946208]" };

                    return (
                      <div
                        key={m.id}
                        className="flex flex-col justify-between rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-4 text-xs space-y-3"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`rounded-full px-2.5 py-0.5 font-semibold ${badge.cls}`}>
                              {badge.text}
                            </span>
                            <span className="font-bold text-[#111820] tabular-nums">
                              ${m.fundingAmountUsd.toLocaleString()}
                            </span>
                          </div>
                          <p className="font-bold text-[#111820]">{m.title}</p>
                          {m.progressReportText && (
                            <p className="text-[#4E5D6C] leading-relaxed">
                              <FileText
                                className="mr-1 inline h-3.5 w-3.5 text-[#0F4477]"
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
                            className="w-full rounded-full border border-[#0F4477] bg-white px-3 py-1.5 font-semibold text-[#0F4477] hover:bg-[#EBF2F9] cursor-pointer"
                          >
                            Submit progress update
                          </button>
                        )}

                        {reportingMilestoneId === m.id && (
                          <form
                            onSubmit={(e) => handleMilestoneSubmit(e, m.id)}
                            className="space-y-2 border-t border-[#E2E8EE] pt-2"
                          >
                            <textarea
                              rows={3}
                              required
                              minLength={10}
                              value={reportText}
                              onChange={(e) => setReportText(e.target.value)}
                              placeholder="What did your team complete?"
                              className="w-full rounded-lg border border-[#E2E8EE] bg-white p-2 text-xs"
                            />
                            <input
                              type="url"
                              value={reportUrl}
                              onChange={(e) => setReportUrl(e.target.value)}
                              placeholder="Optional project or demo link"
                              className="w-full rounded-lg border border-[#E2E8EE] bg-white px-2.5 py-1.5 text-xs"
                            />
                            <div className="flex gap-2">
                              <button
                                type="submit"
                                disabled={reportBusy}
                                className="flex-1 rounded-full bg-[#0F4477] py-1.5 font-semibold text-white hover:bg-[#0B335A] cursor-pointer"
                              >
                                {reportBusy ? "Submitting..." : "Submit update"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setReportingMilestoneId(null)}
                                className="rounded-full border border-[#E2E8EE] bg-white px-3 py-1.5 text-[#4E5D6C]"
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
        </section>

        {/* Named University Contact & Academic Partners */}
        <section className="rounded-2xl border border-[#E2E8EE] bg-white p-6 sm:p-8 grid gap-6 lg:grid-cols-2 items-center">
          <div>
            <h2 className="text-xl font-bold text-[#111820]">
              Questions about a university project?
            </h2>
            <p className="mt-2 text-sm text-[#4E5D6C]">
              Email Austin Pence or Tanner Abbott about course fit, faculty sponsorship, or data
              guidelines.
            </p>
            <a
              href="mailto:universities@solomonriseandcare.com"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F4477] hover:underline"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>universities@solomonriseandcare.com</span>
            </a>
          </div>
          <div className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4E5D6C]">
              Academic &amp; Sponsor Partners
            </p>
            <ul className="mt-3 space-y-1.5 text-xs font-medium text-[#111820]">
              {ACADEMIC_PARTNERS.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Student Team Application Modal */}
      {applyProblem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Apply for ${applyProblem.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2540]/55 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E2E8EE] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-[#E2E8EE] pb-3">
              <div>
                <p className="text-xs font-semibold text-[#0F4477]">
                  {PILLAR_LABELS[applyProblem.pillar]}
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-[#111820]">{applyProblem.title}</h2>
              </div>
              <button
                type="button"
                aria-label="Close application form"
                onClick={() => setApplyProblem(null)}
                className="rounded-full p-1.5 text-[#4E5D6C] hover:bg-[#F7F9FB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {appError && (
              <div
                role="alert"
                className="rounded-xl border border-[#B42318] bg-[#FEF3F2] px-3.5 py-2.5 text-xs font-semibold text-[#B42318]"
              >
                {appError}
              </div>
            )}

            <form onSubmit={handleApplicationSubmit} className="space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-semibold text-[#111820]">University *</span>
                  <input
                    type="text"
                    required
                    value={universityName}
                    onChange={(e) => setUniversityName(e.target.value)}
                    placeholder="e.g. Brigham Young University"
                    className="mt-1 w-full rounded-lg border border-[#E2E8EE] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#111820]">Academic Program *</span>
                  <input
                    type="text"
                    required
                    value={programName}
                    onChange={(e) => setProgramName(e.target.value)}
                    placeholder="e.g. BS Information Systems"
                    className="mt-1 w-full rounded-lg border border-[#E2E8EE] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#111820]">Team Name *</span>
                  <input
                    type="text"
                    required
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Pacific Systems Group"
                    className="mt-1 w-full rounded-lg border border-[#E2E8EE] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#111820]">Team Size</span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E8EE] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#111820]">Lead Contact Name *</span>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E8EE] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#111820]">Lead Contact Email *</span>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E2E8EE] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#111820]">Faculty Advisor</span>
                  <input
                    type="text"
                    value={facultyAdvisor}
                    onChange={(e) => setFacultyAdvisor(e.target.value)}
                    placeholder="Optional faculty sponsor"
                    className="mt-1 w-full rounded-lg border border-[#E2E8EE] px-3 py-2 text-sm"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-[#111820]">Semester &amp; Requested Budget</span>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={semesterTerm}
                      onChange={(e) => setSemesterTerm(e.target.value)}
                      aria-label="Semester term"
                      className="w-full rounded-lg border border-[#E2E8EE] px-2.5 py-2 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      max={50000}
                      value={requestedBudget}
                      onChange={(e) => setRequestedBudget(e.target.value)}
                      aria-label="Requested milestone budget USD"
                      className="w-full rounded-lg border border-[#E2E8EE] px-2.5 py-2 text-xs"
                    />
                  </div>
                </label>
              </div>

              <label className="block">
                <span className="font-semibold text-[#111820]">Project Plan *</span>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={proposalSummary}
                  onChange={(e) => setProposalSummary(e.target.value)}
                  placeholder="Briefly describe what your team will build, your timeline, and how it works offline."
                  className="mt-1 w-full rounded-lg border border-[#E2E8EE] p-3 text-sm"
                />
              </label>

              <label className="block">
                <span className="font-semibold text-[#111820]">
                  Proposal or Repository Link (optional)
                </span>
                <input
                  type="url"
                  value={proposalUrl}
                  onChange={(e) => setProposalUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="mt-1 w-full rounded-lg border border-[#E2E8EE] px-3 py-2 text-sm"
                />
              </label>

              <label className="flex items-start gap-2 pt-1">
                <input
                  type="checkbox"
                  checked={appConsent}
                  onChange={(e) => setAppConsent(e.target.checked)}
                  className="mt-0.5 accent-[#0F4477]"
                />
                <span className="text-[#4E5D6C]">
                  I allow SRCA to review this application and contact our team and faculty advisor. *
                </span>
              </label>

              <button
                type="submit"
                disabled={appBusy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F4477] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B335A] disabled:opacity-60 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{appBusy ? "Submitting application..." : "Submit Team Application"}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
