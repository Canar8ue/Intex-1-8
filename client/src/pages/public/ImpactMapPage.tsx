import { useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";
import { NATIONAL_CONTEXT } from "../../data/solomonStatsData";
import { SolomonIslandsMap } from "../../components/public/SolomonIslandsMap";
import { VerifiedFieldReportsGrid } from "../../components/public/VerifiedFieldReportsGrid";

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
      {/* Top 4-column Real SR&C KPI strip */}
      <section className="border-b border-[#E2E8EE] bg-white py-12">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 sm:grid-cols-4 sm:px-6 lg:px-8 text-center">
          <div>
            <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl">
              {metrics.childrenInSchool}
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
              Children in School
            </p>
          </div>
          <div>
            <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl">
              {metrics.washStationsBuilt}
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
              WASH Stations Built
            </p>
          </div>
          <div>
            <p className="text-4xl font-bold font-serif-display tabular-nums text-[#111820] sm:text-5xl">
              {metrics.localEmployees}
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
              Local Staff
            </p>
          </div>
          <div>
            <p className="text-4xl font-bold font-serif-display tabular-nums text-[#0F4477] sm:text-5xl">
              {metrics.widowsAndMothersFed}
            </p>
            <p className="mt-2 text-xs font-medium uppercase tracking-[0.14em] text-[#4E5D6C]">
              Widows &amp; Mothers Fed
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Archipelago Map */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#111820] sm:text-4xl">
              Impact Map
            </h1>
            <p className="mt-2 text-sm text-[#4E5D6C]">
              Grounded in SR&amp;C November 2026 program operations in Honiara and pilot scoping
              across the archipelago.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                filter === "all"
                  ? "border-[#0F4477] bg-[#0F4477] text-white"
                  : "border-[#E2E8EE] bg-white text-[#111820] hover:bg-[#F7F9FB]"
              }`}
            >
              All pillars
            </button>
            {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setFilter(p)}
                className={`rounded-full border px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  filter === p
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E2E8EE] bg-white text-[#111820] hover:bg-[#F7F9FB]"
                }`}
              >
                {PILLAR_LABELS[p]}
              </button>
            ))}
          </div>
        </div>

        <SolomonIslandsMap entries={fieldEntries} pillarFilter={filter} variant="interactive" />
      </section>

      {/* Verified Field Reports Grid */}
      <section className="border-y border-[#E2E8EE] bg-[#F7F9FB] py-16">
        <VerifiedFieldReportsGrid entries={filteredApprovedStories} />
      </section>

      {/* Outcomes Narrative + 3-row Stacked KPI Card */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#175C3E]">
              Verification Standard
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#111820]">
              Numbers tied to real field visits.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4E5D6C]">
              Field staff record attendance, WASH station builds, home repairs, GPS coordinates, and
              participant consent offline on Android phones. Nothing appears publicly until reviewed
              in the admin portal.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#4E5D6C]">
              National context ({NATIONAL_CONTEXT.sourceCitation}):{" "}
              {NATIONAL_CONTEXT.belowPovertyLinePct}% live below $3.65/day, only{" "}
              {NATIONAL_CONTEXT.gridConnectedPct}% connect to the power grid, and{" "}
              {NATIONAL_CONTEXT.offlinePct2024}% remain offline.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8EE] bg-white p-6 divide-y divide-[#E2E8EE]">
            <div className="pb-4">
              <p className="text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
                {metrics.childrenInSchool}
              </p>
              <p className="mt-1 text-sm text-[#4E5D6C]">
                Students kept in school (Nursery–Form 7, Church P-13 education partner)
              </p>
            </div>
            <div className="py-4">
              <p className="text-3xl font-bold font-serif-display tabular-nums text-[#111820]">
                {metrics.washStationsBuilt}
              </p>
              <p className="mt-1 text-sm text-[#4E5D6C]">
                Home WASH stations built serving {metrics.washPeopleServed}+ people
              </p>
            </div>
            <div className="pt-4">
              <p className="text-3xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                {metrics.microloansIssuedMin}+
              </p>
              <p className="mt-1 text-sm text-[#4E5D6C]">
                Past microloans evaluated, shaping SR&amp;C&apos;s job-first enterprise model
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
