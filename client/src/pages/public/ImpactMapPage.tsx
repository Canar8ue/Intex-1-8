import { useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";
import { NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { SolomonIslandsMap } from "../../components/public/SolomonIslandsMap";
import { VerifiedFieldReportsGrid } from "../../components/public/VerifiedFieldReportsGrid";
import { InteriorHero } from "../../components/public/InteriorHero";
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
    <div className="bg-[#F8F4E8] pb-20">
      <InteriorHero
        tone="sun"
        eyebrow="Field Impact"
        title="Impact Map"
        summary={`Honiara operations and outer-island pilot scoping (${metrics.asOfDate}). Every figure comes from admin-approved field reports.`}
        photoSrc="/images/island-auki-malaita.webp"
        photoAlt="Auki harbor and coastal lagoon in Malaita Province, Solomon Islands"
      />

      {/* Top 4-column Color-Coded SR&C KPI Cards */}
      <section className="py-10">
        <div className="mx-auto grid max-w-7xl 2xl:max-w-[90rem] grid-cols-2 gap-4 sm:gap-6 px-4 sm:grid-cols-4 sm:px-6 lg:px-8 xl:px-12 text-center">
          <div className="srca-card rounded-2xl border-t-4 border-t-[#0D4F8B] p-5">
            <p className="text-3xl font-extrabold tabular-nums text-[#0D4F8B] sm:text-4xl xl:text-5xl">
              <CountUpNumber value={metrics.childrenInSchool} />
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#526273]">
              Children in School
            </p>
          </div>
          <div className="srca-card rounded-2xl border-t-4 border-t-[#136F4A] p-5">
            <p className="text-3xl font-extrabold tabular-nums text-[#136F4A] sm:text-4xl xl:text-5xl">
              <CountUpNumber value={metrics.washStationsBuilt} />
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#526273]">
              WASH Stations Built
            </p>
          </div>
          <div className="srca-card rounded-2xl border-t-4 border-t-[#8A5A00] p-5">
            <p className="text-3xl font-extrabold tabular-nums text-[#8A5A00] sm:text-4xl xl:text-5xl">
              <CountUpNumber value={metrics.localEmployees} />
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#526273]">
              Local Staff
            </p>
          </div>
          <div className="srca-card rounded-2xl border-t-4 border-t-[#B83B28] p-5">
            <p className="text-3xl font-extrabold tabular-nums text-[#B83B28] sm:text-4xl xl:text-5xl">
              <CountUpNumber value={metrics.widowsAndMothersFed} />
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-[0.12em] text-[#526273]">
              Widows &amp; Mothers Fed
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Archipelago Map */}
      <Reveal className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-10 sm:px-6 lg:px-8 xl:px-12 space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0E2A47] sm:text-3xl">
              Active Sites Across the Islands
            </h2>
            <p className="mt-1 text-sm text-[#526273]">
              Filter approved field entries by pillar or click an island marker below.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={filter === "all"}
              onClick={() => setFilter("all")}
              className={`rounded-full border px-4 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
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
                className={`rounded-full border px-4 py-1.5 text-xs font-bold cursor-pointer transition-colors ${
                  filter === p
                    ? "border-[#0D4F8B] bg-[#0D4F8B] text-white"
                    : "border-[#E3E7EC] bg-white text-[#0E2A47] hover:bg-[#E8F2FC]"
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
      <section id="field-reports" className="scroll-mt-24 border-y border-[#E3E7EC] bg-white py-16">
        <VerifiedFieldReportsGrid entries={filteredApprovedStories} />
      </section>

      {/* Outcomes Narrative + 3-row Stacked KPI Card */}
      <Reveal className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 py-14 sm:px-6 lg:px-8 xl:px-12">
        <div className="grid items-center gap-10 xl:gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#0E2A47]">
              Verification Standard
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#526273]">
              <strong className="font-semibold text-[#0E2A47]">Verified on the ground.</strong>{" "}
              Staff log counts, WASH builds, GPS, and consent offline on Android. Nothing publishes
              without admin review.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#526273]">
              National context: {NATIONAL_CONTEXT.belowPovertyLinePct}% under $3.65/day ·{" "}
              {NATIONAL_CONTEXT.gridConnectedPct}% grid power · {NATIONAL_CONTEXT.offlinePct2024}%
              offline.
            </p>
          </div>

          <div className="srca-card rounded-2xl p-6 divide-y divide-[#E3E7EC]">
            <div className="pb-4">
              <p className="text-3xl font-extrabold tabular-nums text-[#0E2A47]">
                {metrics.childrenInSchool}
              </p>
              <p className="mt-1 text-sm text-[#526273]">Students kept in school (P-13)</p>
            </div>
            <div className="py-4">
              <p className="text-3xl font-extrabold tabular-nums text-[#136F4A]">
                {metrics.washStationsBuilt}
              </p>
              <p className="mt-1 text-sm text-[#526273]">
                Home WASH stations ({metrics.washPeopleServed}+ served)
              </p>
            </div>
            <div className="pt-4">
              <p className="text-3xl font-extrabold tabular-nums text-[#0D4F8B]">
                {metrics.microloansIssuedMin}+
              </p>
              <p className="mt-1 text-sm text-[#526273]">Past microloans studied</p>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
