import { Link, useParams } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";

const PILLAR_DETAILS: Record<PillarId, { goal: string; approach: string }> = {
  "education": {
    goal: "Equip provincial schools and community centers with durable computers and hands-on technical literacy.",
    approach: "Offline-capable training laptops, local technician apprenticeships, and practical bookkeeping classes."
  },
  "basic-human-needs": {
    goal: "Improve reliable access to clean drinking water and resilient community shelter outside Honiara.",
    approach: "Rainwater catchment systems, school sand-filtration tanks, and local caretaker maintenance training."
  },
  "job-creation": {
    goal: "Bridge the gap between subsistence farming and independent entrepreneurship through paid employment.",
    approach: "SRCA-launched workshops hire community members first, building workplace habits before launching new ventures."
  }
};

export function OurWorkPage() {
  const { pillar } = useParams<{ pillar?: string }>();
  const { fieldEntries } = usePrototype();

  const activePillar: PillarId =
    pillar === "basic-human-needs" || pillar === "job-creation" ? pillar : "education";

  const entries = fieldEntries.filter(
    (e) => e.reviewStatus === "approved" && !e.consentWithdrawn && e.pillar === activePillar
  );
  const totalServed = entries.reduce((sum, e) => sum + e.peopleServed, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="border-b border-[#DCDFD9] pb-6">
        <h1 className="text-3xl font-bold text-[#141615] sm:text-4xl">Our Work</h1>
        <p className="mt-2 text-sm text-[#4B5552]">
          Select a focus pillar to view active projects, approved metrics, and consented stories.
        </p>

        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Program pillars">
          {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((id) => (
            <Link
              key={id}
              to={`/work/${id}`}
              role="tab"
              aria-selected={activePillar === id}
              className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                activePillar === id
                  ? "border-[#0E5A58] bg-[#0E5A58] text-white"
                  : "border-[#DCDFD9] bg-white text-[#141615] hover:bg-[#F7F7F5]"
              }`}
            >
              {PILLAR_LABELS[id]}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <div className="rounded-lg border border-[#DCDFD9] bg-[#F7F7F5] p-6 space-y-4">
          <h2 className="text-2xl font-bold text-[#141615]">{PILLAR_LABELS[activePillar]}</h2>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0E5A58]">Goal</p>
            <p className="mt-1 text-sm text-[#141615]">{PILLAR_DETAILS[activePillar].goal}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0E5A58]">
              Field Approach
            </p>
            <p className="mt-1 text-sm text-[#4B5552]">{PILLAR_DETAILS[activePillar].approach}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-[#DCDFD9] pt-4">
            <div>
              <p className="text-xs text-[#4B5552]">Approved entries</p>
              <p className="text-2xl font-semibold tabular-nums">{entries.length}</p>
            </div>
            <div>
              <p className="text-xs text-[#4B5552]">People served</p>
              <p className="text-2xl font-semibold tabular-nums text-[#0E5A58]">{totalServed}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#141615]">
            Verified Projects &amp; Consented Stories
          </h3>
          {entries.map((entry) => (
            <article key={entry.id} className="rounded-lg border border-[#DCDFD9] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold text-[#141615]">{entry.projectOrBusiness}</h4>
                <span className="text-xs text-[#4B5552] tabular-nums">
                  {entry.siteName} · {entry.date} · {entry.id}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#4B5552]">{entry.note}</p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs text-[#4B5552] tabular-nums">
                <span>People served: <strong className="text-[#141615]">{entry.peopleServed}</strong></span>
                {entry.consentPersonName && (
                  <span>
                    Consent: {entry.consentPersonName}
                    {entry.isMinor && entry.guardianName ? ` (Guardian: ${entry.guardianName})` : ""}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
