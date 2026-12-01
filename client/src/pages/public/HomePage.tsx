import { Link } from "react-router-dom";
import { CheckCircle2, ChevronDown } from "lucide-react";
import { usePrototype } from "../../context/PrototypeContext";
import { SRCA_BUSINESSES } from "../../data/mockSrcaData";
import { SolomonIslandsMap } from "../../components/public/SolomonIslandsMap";
import { StoriesCarousel } from "../../components/public/StoriesCarousel";

const TRUST_ITEMS = [
  "Registered Charitable Association",
  "Consent-First Privacy",
  "Field-Verified Metrics",
  "Open Financial Reports"
];

export function HomePage() {
  const { metrics, fieldEntries, cmsPages } = usePrototype();
  const homeCms = cmsPages.find((p) => p.id === "CMS-HOME");
  const approvedStories = fieldEntries.filter(
    (e) => e.reviewStatus === "approved" && !e.consentWithdrawn && e.consentPersonName
  );

  return (
    <div>
      {/* Full-bleed Photo Hero */}
      <section className="relative flex min-h-[84vh] items-center overflow-hidden bg-[#0A2540]">
        <img
          src="/images/hero-solomon-community.webp"
          alt="Solomon Islander instructor guiding learners on a laptop overlooking the coast in Honiara"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#071B2F]/45 via-[#09243F]/72 to-[#071C33]/92"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="ml-auto max-w-xl text-left lg:text-left">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] leading-[1.1]">
              {homeCms?.headline ??
                "Education, clean water, and local jobs across the Solomon Islands."}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#E2ECF5] sm:text-lg">
              {homeCms?.summary ??
                "Founded in 2025 with 115 local staff, we equip communities with computers, clean water, and steady work."}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/get-involved"
                className="inline-flex items-center rounded-full bg-white px-7 py-3 text-sm font-semibold text-[#0F4477] shadow-xs hover:bg-[#EBF2F9] transition-colors"
              >
                Get Involved
              </Link>
              <Link
                to="/work"
                className="inline-flex items-center rounded-full border border-white/40 px-6 py-3 text-sm font-medium text-white hover:bg-white/10 transition-colors"
              >
                Our Work
              </Link>
            </div>
          </div>
        </div>

        <a
          href="#impact-summary"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-[11px] font-medium uppercase tracking-[0.18em] text-white/85 hover:text-white transition-colors"
        >
          <span>See our impact</span>
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </a>
      </section>

      {/* Clean 4-Column Live KPI Strip */}
      <section id="impact-summary" className="border-b border-[#E2E8EE] bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 text-center">
            <div>
              <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl">
                {metrics.peopleServed}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                People Served
              </p>
            </div>
            <div>
              <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl">
                ~{metrics.totalStaffApprox}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                Local Staff
              </p>
            </div>
            <div>
              <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl">
                {metrics.provincesReached}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                Provinces Reached
              </p>
            </div>
            <div>
              <p className="text-4xl font-bold font-serif-display tabular-nums text-[#0F4477] sm:text-5xl">
                {metrics.businessJobs}
              </p>
              <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
                Enterprise Jobs
              </p>
            </div>
          </div>
          <p className="mt-8 text-center text-xs text-[#4E5D6C] tabular-nums">
            Calculated live from {metrics.approvedCount} staff-approved field reports as of{" "}
            {metrics.asOfDate}.
          </p>
        </div>
      </section>

      {/* Alternating 50/50 Editorial Splits */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl space-y-24 px-4 sm:space-y-28 sm:px-6 lg:px-8">
          {/* Row A: Photo Left, Copy Right */}
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <img
              src="/images/pillar-education.webp"
              alt="Solomon Islander teacher guiding students on laptops in a community learning center"
              className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xs"
            />
            <div className="max-w-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
                Education
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
                Practical skills where access is scarce.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
                Many rural communities lack reliable electricity, internet, or computers. We place{" "}
                <strong className="font-semibold text-[#111820] tabular-nums">
                  {metrics.computersPlaced} offline-capable laptops
                </strong>{" "}
                and train local technicians to keep them running.
              </p>
              <div className="mt-7">
                <Link
                  to="/work/education"
                  className="inline-flex items-center rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                >
                  Explore education
                </Link>
              </div>
            </div>
          </div>

          {/* Row B: Copy Left, Clean Sustainability Bar Chart Right */}
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="max-w-lg order-2 lg:order-1">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#175C3E]">
                Job Creation
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
                Steady wages before starting alone.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
                SRCA launches local workshops in joinery, solar repair, and coastal cold storage so
                Islanders earn dependable pay and build workplace experience first.
              </p>
              <div className="mt-6 flex items-baseline gap-3">
                <span className="text-5xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                  {metrics.businessJobs}
                </span>
                <span className="text-sm text-[#4E5D6C]">
                  workers employed across {SRCA_BUSINESSES.length} community enterprises
                </span>
              </div>
              <div className="mt-7">
                <Link
                  to="/businesses"
                  className="inline-flex items-center rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                >
                  View our businesses
                </Link>
              </div>
            </div>

            <div className="order-1 lg:order-2 rounded-2xl border border-[#E2E8EE] bg-white p-6 sm:p-8">
              <div className="flex items-baseline justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#111820]">
                    Progress Toward Self-Sustaining
                  </h3>
                  <p className="mt-0.5 text-xs text-[#4E5D6C]">
                    Share of operating costs covered by local workshop revenue
                  </p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-3 items-end gap-6 h-52 border-b border-[#E2E8EE] pb-3 px-2">
                {SRCA_BUSINESSES.map((biz, idx) => {
                  const barColors = ["bg-[#0F4477]", "bg-[#175C3E]", "bg-[#4E84BA]"];
                  return (
                    <div key={biz.id} className="flex flex-col items-center justify-end h-full">
                      <span className="mb-2 text-sm font-semibold tabular-nums text-[#0F4477]">
                        {biz.selfSustainingPct}%
                      </span>
                      <div
                        className={`w-full max-w-[72px] rounded-t-lg transition-all ${barColors[idx % barColors.length]}`}
                        style={{ height: `${biz.selfSustainingPct}%` }}
                        aria-label={`${biz.name}: ${biz.selfSustainingPct}% self-sustaining`}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-4 text-center px-2">
                {SRCA_BUSINESSES.map((biz) => (
                  <div key={biz.id}>
                    <p className="text-xs font-medium text-[#111820] leading-snug">
                      {biz.name.replace("Honiara Community ", "").replace("Auki ", "").replace("Gizo Coastal ", "")}
                    </p>
                    <p className="text-[11px] text-[#4E5D6C]">{biz.province}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Row C: Minimal Coastline Map Left, Copy Right */}
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4">
              <SolomonIslandsMap entries={fieldEntries} variant="minimal" />
            </div>

            <div className="max-w-lg">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0F4477]">
                Across Four Provinces
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
                Clean water and shelter beyond Honiara.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
                Field teams have built{" "}
                <strong className="font-semibold text-[#111820] tabular-nums">
                  {metrics.waterSystemsBuilt} rainwater catchment systems
                </strong>{" "}
                and learning hubs across Guadalcanal, Malaita, Western Province, and Isabel.
              </p>
              <div className="mt-7">
                <Link
                  to="/impact-map"
                  className="inline-flex items-center rounded-full bg-[#0F4477] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
                >
                  Explore the impact map
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Consented Stories Carousel */}
      <section className="border-y border-[#E2E8EE] bg-[#F7F9FB] py-20 sm:py-24">
        <StoriesCarousel entries={approvedStories} />
      </section>

      {/* Clean Horizontal Trust Strip */}
      <section className="border-b border-[#E2E8EE] bg-white py-9">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-4 px-4 sm:px-6">
          {TRUST_ITEMS.map((item, idx) => (
            <div key={item} className="flex items-center gap-2.5">
              {idx > 0 && (
                <span className="hidden md:inline-block h-4 w-px bg-[#E2E8EE] mr-4" aria-hidden="true" />
              )}
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#175C3E]" aria-hidden="true" />
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#4E5D6C]">
                {item}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Signature Tinted Bottom CTA Band */}
      <section className="border-b border-[#D2E0EE] bg-[#E8F0F8] py-16">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[#111820]">
              Ready to build alongside us?
            </h2>
            <p className="mt-2 text-base text-[#4E5D6C]">
              Partner as a donor, institutional funder, university team, or business mentor.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/get-involved"
              className="rounded-full bg-[#0F4477] px-7 py-3 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors"
            >
              Get Involved
            </Link>
            <Link
              to="/university-board"
              className="rounded-full border border-[#B9CDE1] bg-white px-6 py-3 text-sm font-medium text-[#111820] hover:bg-[#F7F9FB] transition-colors"
            >
              University Board
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
