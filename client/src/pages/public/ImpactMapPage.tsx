import { useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";
import { PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";
import { SolomonIslandsMap } from "../../components/public/SolomonIslandsMap";

export function ImpactMapPage() {
  const { fieldEntries } = usePrototype();
  const [filter, setFilter] = useState<PillarId | "all">("all");

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DCDFD9] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-bold text-[#141615] sm:text-4xl">Impact Map</h1>
          <p className="mt-2 text-sm text-[#4B5552]">
            Lightweight vector archipelago map fed strictly by admin-approved field entries.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer ${
              filter === "all"
                ? "border-[#0E5A58] bg-[#0E5A58] text-white"
                : "border-[#DCDFD9] bg-white text-[#141615]"
            }`}
          >
            All pillars
          </button>
          {(["education", "basic-human-needs", "job-creation"] as PillarId[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setFilter(p)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                filter === p
                  ? "border-[#0E5A58] bg-[#0E5A58] text-white"
                  : "border-[#DCDFD9] bg-white text-[#141615]"
              }`}
            >
              {PILLAR_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      <SolomonIslandsMap entries={fieldEntries} pillarFilter={filter} />
    </div>
  );
}
