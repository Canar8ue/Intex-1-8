import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId, SRCA_BUSINESSES } from "../../data/mockSrcaData";
import { SolomonIslandsMap } from "../../components/public/SolomonIslandsMap";

export function HomePage() {
  const { metrics, fieldEntries, cmsPages } = usePrototype();
  const homeCms = cmsPages.find((p) => p.id === "CMS-HOME");
  const approvedStories = fieldEntries.filter(
    (e) => e.reviewStatus === "approved" && !e.consentWithdrawn && e.consentPersonName
  );

  const pillars: {
    id: PillarId;
    focus: string;
    metricLabel: string;
    metricValue: string;
  }[] = [
    {
      id: "education",
      focus: "Bring computers, digital literacy, and practical technical training to provincial learning hubs.",
      metricLabel: "Computers placed",
      metricValue: `${metrics.computersPlaced} units`
    },
    {
      id: "basic-human-needs",
      focus: "Support clean rainwater catchments, safe community shelters, and essential household resilience.",
      metricLabel: "Water systems built",
      metricValue: `${metrics.waterSystemsBuilt} systems`
    },
    {
      id: "job-creation",
      focus: "Launch small community enterprises so Islanders earn steady wages before running businesses of their own.",
      metricLabel: "Active local jobs",
      metricValue: `${metrics.businessJobs} roles`
    }
  ];

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-[#DCDFD9] bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.2fr_0.9fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0E5A58]">
              Solomon Rise &amp; Care Association
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#141615] sm:text-5xl leading-[1.12]">
              {homeCms?.headline ??
                "Education, clean water, and local jobs across the Solomon Islands."}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#4B5552]">
              {homeCms?.summary ??
                "Founded in 2025 and staffed by roughly 115 team members, SRCA connects donor and university support directly to verified community progress."}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/get-involved"
                className="inline-flex items-center gap-2 rounded-md bg-[#0E5A58] px-5 py-3 text-sm font-medium text-white hover:bg-[#0A4341] transition-colors"
              >
                Partner with SRCA
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/impact-map"
                className="inline-flex items-center rounded-md border border-[#DCDFD9] bg-white px-5 py-3 text-sm font-medium text-[#141615] hover:bg-[#F7F7F5] transition-colors"
              >
                View verified impact map
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-[#DCDFD9] bg-[#F7F7F5] p-6">
            <div className="flex items-center justify-between border-b border-[#DCDFD9] pb-3">
              <span className="text-sm font-semibold text-[#141615]">Field-Verified Summary</span>
              <span className="text-xs text-[#4B5552] tabular-nums">As of {metrics.asOfDate}</span>
            </div>
            <dl className="mt-4 divide-y divide-[#DCDFD9]">
              <div className="flex items-baseline justify-between py-3">
                <dt className="text-sm text-[#4B5552]">People served (approved entries)</dt>
                <dd className="text-2xl font-semibold tabular-nums text-[#141615]">
                  {metrics.peopleServed}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-3">
                <dt className="text-sm text-[#4B5552]">SRCA staff &amp; business employees</dt>
                <dd className="text-2xl font-semibold tabular-nums text-[#141615]">
                  ~{metrics.totalStaffApprox}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-3">
                <dt className="text-sm text-[#4B5552]">Provinces with active sites</dt>
                <dd className="text-2xl font-semibold tabular-nums text-[#141615]">
                  {metrics.provincesReached}
                </dd>
              </div>
              <div className="flex items-baseline justify-between py-3">
                <dt className="text-sm text-[#4B5552]">Approved field entries published</dt>
                <dd className="text-2xl font-semibold tabular-nums text-[#0E5A58]">
                  {metrics.approvedCount}
                </dd>
              </div>
            </dl>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-[#4B5552]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0E5A58]" aria-hidden="true" />
              Calculated live from staff-approved records, never typed manually.
            </p>
          </div>
        </div>
      </section>

      {/* Three Pillars — Horizontal Ledger Rows (No cookie-cutter cards) */}
      <section className="border-b border-[#DCDFD9] bg-[#F7F7F5] py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[#141615] sm:text-3xl">Three Pillars of Focus</h2>
              <p className="mt-1 text-sm text-[#4B5552]">
                Programs designed around rural connectivity, local ownership, and steady work.
              </p>
            </div>
            <Link to="/work" className="text-sm font-medium text-[#0E5A58] hover:underline">
              Explore all pillar pages
            </Link>
          </div>

          <div className="mt-8 divide-y divide-[#DCDFD9] border-y border-[#DCDFD9] bg-white">
            {pillars.map((pillar) => (
              <div
                key={pillar.id}
                className="grid gap-4 px-5 py-6 sm:grid-cols-[1fr_1.6fr_auto] sm:items-center"
              >
                <div>
                  <h3 className="text-lg font-semibold text-[#141615]">
                    {PILLAR_LABELS[pillar.id]}
                  </h3>
                  <p className="mt-1 text-xs text-[#4B5552]">
                    {pillar.metricLabel}:{" "}
                    <span className="font-semibold tabular-nums text-[#0E5A58]">
                      {pillar.metricValue}
                    </span>
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-[#4B5552]">{pillar.focus}</p>
                <Link
                  to={`/work/${pillar.id}`}
                  className="text-sm font-medium text-[#0E5A58] hover:underline whitespace-nowrap"
                >
                  View pillar
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Impact Map Preview */}
      <section className="border-b border-[#DCDFD9] bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold text-[#141615] sm:text-3xl">
                Where Field Work Happens
              </h2>
              <p className="mt-1 text-sm text-[#4B5552]">
                Every site marker links back to approved field visit records and verified consent.
              </p>
            </div>
            <Link to="/businesses" className="text-sm font-medium text-[#0E5A58] hover:underline">
              View all {SRCA_BUSINESSES.length} local businesses
            </Link>
          </div>

          <SolomonIslandsMap entries={fieldEntries} />
        </div>
      </section>

      {/* Consented Field Highlights & Governance CTA */}
      <section className="bg-[#F7F7F5] py-14">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-bold text-[#141615]">Recent Verified Field Notes</h2>
            <p className="mt-1 text-sm text-[#4B5552]">
              Items without active consent are removed automatically.
            </p>
            <ul className="mt-5 space-y-3">
              {approvedStories.slice(0, 3).map((story) => (
                <li key={story.id} className="rounded-md border border-[#DCDFD9] bg-white p-4">
                  <div className="flex items-center justify-between text-xs text-[#4B5552]">
                    <span className="font-medium text-[#0E5A58]">
                      {story.siteName}, {story.province}
                    </span>
                    <span className="tabular-nums">Source {story.id} · {story.date}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-[#141615]">
                    {story.projectOrBusiness}
                  </p>
                  <p className="mt-1 text-sm text-[#4B5552]">{story.note}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-[#DCDFD9] bg-white p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#141615]">
                Governance &amp; University Partnerships
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#4B5552]">
                Institutional funders can inspect financial allocations and annual governance reports,
                while university student teams can apply to scoped field engineering challenges with
                milestone-based funding.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/accountability"
                className="rounded-md border border-[#DCDFD9] bg-[#F7F7F5] px-4 py-2.5 text-sm font-medium text-[#141615] hover:bg-[#EFEFEA]"
              >
                Accountability &amp; Reports
              </Link>
              <Link
                to="/university-board"
                className="rounded-md bg-[#0E5A58] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0A4341]"
              >
                University Project Board
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
