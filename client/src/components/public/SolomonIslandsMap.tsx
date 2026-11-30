import { useState } from "react";
import { FieldEntry, PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";

interface SiteMarker {
  id: string;
  siteName: string;
  province: FieldEntry["province"];
  x: number;
  y: number;
  summary: string;
}

const SITE_MARKERS: SiteMarker[] = [
  {
    id: "gizo",
    siteName: "Gizo",
    province: "Western Province",
    x: 118,
    y: 120,
    summary: "Clean water catchments and solar coastal cold storage."
  },
  {
    id: "buala",
    siteName: "Buala",
    province: "Isabel",
    x: 245,
    y: 122,
    summary: "Community learning center and small-business bookkeeping."
  },
  {
    id: "honiara",
    siteName: "Honiara",
    province: "Guadalcanal",
    x: 274,
    y: 196,
    summary: "Digital literacy lab and community joinery workshop."
  },
  {
    id: "auki",
    siteName: "Auki",
    province: "Malaita",
    x: 334,
    y: 162,
    summary: "Solar & device repair hub and secondary computer annex."
  }
];

interface SolomonIslandsMapProps {
  entries: FieldEntry[];
  pillarFilter?: PillarId | "all";
  darkSurface?: boolean;
  accentColor?: string;
}

export function SolomonIslandsMap({
  entries,
  pillarFilter = "all",
  darkSurface = false,
  accentColor = "#0E5A58"
}: SolomonIslandsMapProps) {
  const [selectedSite, setSelectedSite] = useState<string>("Honiara");

  const approved = entries.filter(
    (e) =>
      e.reviewStatus === "approved" &&
      !e.consentWithdrawn &&
      (pillarFilter === "all" || e.pillar === pillarFilter)
  );

  const activeMarker =
    SITE_MARKERS.find((m) => m.siteName === selectedSite) ?? SITE_MARKERS[2];
  const siteEntries = approved.filter((e) => e.siteName === activeMarker.siteName);
  const sitePeople = siteEntries.reduce((sum, e) => sum + e.peopleServed, 0);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr] items-start">
      <div
        className={`rounded-lg border p-4 ${
          darkSurface
            ? "border-slate-700 bg-slate-900 text-white"
            : "border-[#DCDFD9] bg-[#F7F7F5] text-[#141615]"
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium uppercase tracking-wider text-[#4B5552]">
            Solomon Islands Provinces
          </span>
          <span className="text-xs text-[#4B5552]">Select a site to inspect verified entries</span>
        </div>

        <svg
          viewBox="0 0 460 270"
          className="w-full h-auto"
          role="img"
          aria-label="Interactive map of SRCA active sites in the Solomon Islands"
        >
          <rect
            x="0"
            y="0"
            width="460"
            height="270"
            rx="8"
            fill={darkSurface ? "#0F2942" : "#E8F2F1"}
          />
          {/* Stylized archipelago landmasses */}
          <path d="M56 76 L98 62 L114 78 L72 95 Z" fill="#CBDAD7" stroke="#8FA9A5" strokeWidth="1.2" />
          <path d="M96 108 L152 104 L164 132 L112 136 Z" fill="#CBDAD7" stroke="#8FA9A5" strokeWidth="1.2" />
          <path d="M204 104 L276 112 L286 132 L218 128 Z" fill="#CBDAD7" stroke="#8FA9A5" strokeWidth="1.2" />
          <path d="M236 178 L310 186 L318 214 L244 206 Z" fill="#CBDAD7" stroke="#8FA9A5" strokeWidth="1.2" />
          <path d="M318 134 L362 152 L374 198 L334 186 Z" fill="#CBDAD7" stroke="#8FA9A5" strokeWidth="1.2" />
          <path d="M368 210 L424 222 L416 242 L358 228 Z" fill="#CBDAD7" stroke="#8FA9A5" strokeWidth="1.2" />

          {/* Ocean label */}
          <text x="20" y="248" fontSize="11" fill="#4B5552" fontFamily="var(--font-sans)">
            South Pacific Ocean · Approved sites only
          </text>

          {SITE_MARKERS.map((marker) => {
            const count = approved.filter((e) => e.siteName === marker.siteName).length;
            const isSelected = marker.siteName === activeMarker.siteName;
            return (
              <g key={marker.id}>
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={isSelected ? 11 : 8}
                  fill={count > 0 ? accentColor : "#757E7B"}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  className="cursor-pointer"
                  onClick={() => setSelectedSite(marker.siteName)}
                />
                <text
                  x={marker.x + 14}
                  y={marker.y + 4}
                  fontSize="12"
                  fontWeight={isSelected ? "700" : "600"}
                  fill={darkSurface ? "#FFFFFF" : "#141615"}
                  className="cursor-pointer select-none"
                  onClick={() => setSelectedSite(marker.siteName)}
                >
                  {marker.siteName}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-3 flex flex-wrap gap-2">
          {SITE_MARKERS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedSite(m.siteName)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                m.siteName === activeMarker.siteName
                  ? "border-[#0E5A58] bg-[#0E5A58] text-white"
                  : "border-[#DCDFD9] bg-white text-[#141615] hover:bg-[#EFEFEA]"
              }`}
            >
              {m.siteName} ({m.province})
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[#DCDFD9] bg-white p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[#0E5A58]">
          {activeMarker.province}
        </p>
        <h3 className="mt-1 text-xl font-semibold text-[#141615]">{activeMarker.siteName}</h3>
        <p className="mt-2 text-sm text-[#4B5552]">{activeMarker.summary}</p>

        <div className="mt-4 grid grid-cols-2 gap-3 border-y border-[#DCDFD9] py-3">
          <div>
            <p className="text-xs text-[#4B5552]">Verified entries</p>
            <p className="text-xl font-semibold tabular-nums text-[#141615]">
              {siteEntries.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#4B5552]">People served</p>
            <p className="text-xl font-semibold tabular-nums text-[#141615]">
              {sitePeople}
            </p>
          </div>
        </div>

        <ul className="mt-4 space-y-3">
          {siteEntries.length === 0 ? (
            <li className="text-sm text-[#4B5552]">
              No approved entries match the selected pillar filter at this site.
            </li>
          ) : (
            siteEntries.map((entry) => (
              <li key={entry.id} className="rounded-md bg-[#F7F7F5] p-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#141615]">{entry.projectOrBusiness}</span>
                  <span className="text-xs text-[#4B5552] tabular-nums">{entry.id}</span>
                </div>
                <p className="mt-1 text-xs text-[#0E5A58] font-medium">
                  {PILLAR_LABELS[entry.pillar]} · {entry.date}
                </p>
                <p className="mt-1 text-xs text-[#4B5552]">{entry.note}</p>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
