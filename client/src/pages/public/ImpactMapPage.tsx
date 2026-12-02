import { useState } from "react";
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
    <div className="bg-[#FAF7F0]">
      {/* Top 4-column Real SR&C KPI strip */}
      <section className="border-b border-[#E4DDD0] bg-white py-12">
        <div className="mx-auto grid max-w-7xl 2xl:max-w-[90rem] grid-cols-2 gap-8 xl:gap-12 px-4 sm:grid-cols-4 sm:px-6 lg:px-8 xl:px-12 text-center">
          <div>
            <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl xl:text-6xl">
              <CountUpNumber value={metrics.childrenInSchool} />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
              Children in School
            </p>
          </div>
          <div>
            <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl xl:text-6xl">
              <CountUpNumber value={metrics.washStationsBuilt} />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
              WASH Stations Built
            </p>
          </div>
          <div>
            <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl xl:text-6xl">
              <CountUpNumber value={metrics.localEmployees} />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
              Local Staff
            </p>
          </div>
          <div>
            <p className="text-4xl font-bold font-serif-display tabular-nums text-[#0F4477] sm:text-5xl xl:text-6xl">
              <CountUpNumber value={metrics.widowsAndMothersFed} />
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
              Widows &amp; Mothers Fed
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Archipelago Map */}
      <Reveal className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-14 sm:px-6 lg:px-8 xl:px-12 space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
              Impact Map
            </h1>
            <p className="mt-2 text-sm text-[#4E5D6C]">
              Honiara operations and outer-island pilot scoping ({metrics.asOfDate}).
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                filter === "all"
                  ? "border-[#0F4477] bg-[#0F4477] text-white"
                  : "border-[#E4DDD0] bg-white text-[#111820] hover:bg-[#F2ECE0]"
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
                className={`rounded-full border px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  filter === p
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E4DDD0] bg-white text-[#111820] hover:bg-[#F2ECE0]"
                }`}
              >
                {PILLAR_LABELS[p]}
              </button>
            ))}
          </div>
        </div>

        <SolomonIslandsMap entries={fieldEntries} pillarFilter={filter} variant="interactive" />
      </Reveal>

      {/* Verified Field Reports Grid */}
      <section id="field-reports" className="scroll-mt-20 border-y border-[#E4DDD0] bg-[#F2ECE0] py-16">
        <VerifiedFieldReportsGrid entries={filteredApprovedStories} />
      </section>

      {/* Outcomes Narrative + 3-row Stacked KPI Card */}
      <Reveal className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-16 sm:px-6 lg:px-8 xl:px-12">
        <div className="grid items-center gap-10 xl:gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold tracking-tight text-[#111820]">
              Verification Standard
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
              <strong className="font-semibold text-[#111820]">Verified on the ground.</strong>{" "}
              Staff log counts, WASH builds, GPS, and consent offline on Android. Nothing publishes
              without admin review.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#4E5D6C]">
              National context: {NATIONAL_CONTEXT.belowPovertyLinePct}% under $3.65/day ·{" "}
              {NATIONAL_CONTEXT.gridConnectedPct}% grid power · {NATIONAL_CONTEXT.offlinePct2024}%
              offline.
            </p>
          </div>

          <div className="srca-card rounded-2xl p-6 divide-y divide-[#E4DDD0]">
            <div className="pb-4">
              <p className="text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
                {metrics.childrenInSchool}
              </p>
              <p className="mt-1 text-sm text-[#4E5D6C]">Students kept in school (P-13)</p>
            </div>
            <div className="py-4">
              <p className="text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
                {metrics.washStationsBuilt}
              </p>
              <p className="mt-1 text-sm text-[#4E5D6C]">
                Home WASH stations ({metrics.washPeopleServed}+ served)
              </p>
            </div>
            <div className="pt-4">
              <p className="text-3xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                {metrics.microloansIssuedMin}+
              </p>
              <p className="mt-1 text-sm text-[#4E5D6C]">Past microloans studied</p>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
