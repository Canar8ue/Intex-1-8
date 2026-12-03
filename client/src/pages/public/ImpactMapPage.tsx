import { useState } from "react";
import { Link } from "react-router-dom";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";
import { NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { SolomonIslandsMap } from "../../components/public/SolomonIslandsMap";
import { VerifiedFieldReportsGrid } from "../../components/public/VerifiedFieldReportsGrid";
import { CountUpNumber, Reveal } from "../../components/ui/MotionPrimitives";

export function ImpactMapPage() {
  const { fieldEntries, metrics } = usePrototype();
  const [filter, setFilter] = useState<PillarId | "all">("all");

  const filteredApprovedStories = fieldEntries.filter(
    (e) =>
      e.reviewStatus === "approved" &&
      !e.consentWithdrawn &&
      e.consentPersonName &&
      (filter === "all" || e.pillar === filter)
  );

  return (
    <div className="bg-white">
      {/* Top 4-Column Quiet Serif KPI Strip */}
      <section
        aria-label="Verified program totals"
        className="border-b border-[#E3E7EC] bg-[#F8F4E8]/60 py-10 sm:py-12"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-6 lg:grid-cols-4 lg:px-8 text-center">
          <div>
            <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
              <CountUpNumber value={metrics.childrenInSchool} />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
              Children in School
            </p>
          </div>
          <div>
            <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
              <CountUpNumber value={metrics.washStationsBuilt} />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
              WASH Stations Built
            </p>
          </div>
          <div>
            <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
              <CountUpNumber value={metrics.localEmployees} />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
              Local Staff
            </p>
          </div>
          <div>
            <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47] sm:text-5xl">
              <CountUpNumber value={metrics.widowsAndMothersFed} />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-[#526273]">
              Widows &amp; Mothers Fed
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Archipelago Map */}
      <Reveal className="bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 space-y-7">
          <div className="text-center space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
              Field Impact · {metrics.asOfDate}
            </p>
            <h1 className="font-serif-display text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl">
              Select a pin on the map to explore active sites
            </h1>
            <p className="text-sm text-[#526273]">
              Verified Honiara operations and outer-island projects across the Solomon Islands.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
              className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                filter === "all"
                  ? "border-[#0D4F8B] bg-[#0D4F8B] text-white"
                  : "border-[#E3E7EC] bg-white text-[#0E2A47] hover:bg-[#E8F2FC]"
              }`}
            >
              All pillars
            </button>
            {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={filter === p}
                onClick={() => setFilter(p)}
                className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                  filter === p
                    ? "border-[#0D4F8B] bg-[#0D4F8B] text-white"
                    : "border-[#E3E7EC] bg-white text-[#0E2A47] hover:bg-[#E8F2FC]"
                }`}
              >
                {PILLAR_LABELS[p]}
              </button>
            ))}
          </div>

          <SolomonIslandsMap entries={fieldEntries} pillarFilter={filter} variant="interactive" />
        </div>
      </Reveal>

      {/* Verified Field Reports Grid */}
      <section
        id="field-reports"
        className="scroll-mt-24 border-y border-[#E3E7EC] bg-[#F8F4E8]/60 py-16 sm:py-20"
      >
        <VerifiedFieldReportsGrid entries={filteredApprovedStories} />
      </section>

      {/* Compact Mid-Page Conversion Banner */}
      <section className="border-b border-[#CFE0F2] bg-[#E8F2FC] py-10 sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#0E2A47] sm:text-3xl">
              Ready to support local families?
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#526273]">
              Your gift funds school fees, clean home water, and steady jobs across the islands.
            </p>
          </div>
          <Link
            to="/donate"
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center rounded-full bg-[#0D4F8B] px-7 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] transition-colors"
          >
            Get involved
          </Link>
        </div>
      </section>

      {/* Outcomes Narrative + Clean 3-Metric Card */}
      <Reveal className="bg-white pt-16 pb-24 sm:pt-24 sm:pb-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
                Outcomes
              </p>
              <h2 className="mt-2.5 font-serif-display text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl">
                Verification Standard
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#526273]">
                <strong className="font-semibold text-[#0E2A47]">Verified on the ground.</strong>{" "}
                Local staff log counts, WASH builds, GPS coordinates, and consent offline on
                Android. Nothing publishes to this page until an administrator reviews and approves
                the entry.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[#526273]">
                National context: {NATIONAL_CONTEXT.belowPovertyLinePct}% live under $3.65/day,{" "}
                {NATIONAL_CONTEXT.gridConnectedPct}% have grid power, and{" "}
                {NATIONAL_CONTEXT.offlinePct2024}% remain offline.
              </p>
            </div>

            <div className="rounded-2xl border border-[#E3E7EC] bg-white p-8 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#0D4F8B]">
                Impact Delivered
              </p>
              <div className="mt-6 divide-y divide-[#E3E7EC]">
                <div className="pb-5">
                  <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47]">
                    {metrics.childrenInSchool}
                  </p>
                  <p className="mt-1 text-sm text-[#526273]">Students kept in school (P-13)</p>
                </div>
                <div className="py-5">
                  <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47]">
                    {metrics.washStationsBuilt}
                  </p>
                  <p className="mt-1 text-sm text-[#526273]">
                    Home WASH stations ({metrics.washPeopleServed}+ people served)
                  </p>
                </div>
                <div className="pt-5">
                  <p className="font-serif-display text-4xl font-bold tabular-nums text-[#0E2A47]">
                    {metrics.microloansIssuedMin}+
                  </p>
                  <p className="mt-1 text-sm text-[#526273]">Past microloans studied</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
