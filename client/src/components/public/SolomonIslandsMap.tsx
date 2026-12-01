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
    x: 122,
    y: 120,
    summary: "Clean rainwater catchments and solar coastal cold storage."
  },
  {
    id: "buala",
    siteName: "Buala",
    province: "Isabel",
    x: 244,
    y: 118,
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
    x: 332,
    y: 158,
    summary: "Solar and device repair hub and secondary computer annex."
  }
];

interface SolomonIslandsMapProps {
  entries: FieldEntry[];
  pillarFilter?: PillarId | "all";
  variant?: "minimal" | "interactive";
}

/**
 * Recognizable vector outlines of the main Solomon Islands archipelago:
 * Shortland/Choiseul, New Georgia & Vella Lavella (Western Province),
 * Santa Isabel, Guadalcanal, Malaita, Makira (San Cristobal), and Rennell.
 */
function ArchipelagoPaths({ minimal }: { minimal: boolean }) {
  const fill = minimal ? "#F4F8F6" : "#DCE9E2";
  const stroke = minimal ? "#1E293B" : "#6F9986";
  const strokeWidth = minimal ? "1.15" : "1.2";

  return (
    <g fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round">
      {/* Shortland Islands */}
      <path d="M44 58 L58 52 L64 62 L52 68 Z" />
      {/* Choiseul */}
      <path d="M72 60 L108 48 L142 62 L134 74 L98 76 L76 70 Z" />
      {/* Vella Lavella & Ranongga */}
      <path d="M84 96 L98 92 L106 110 L92 114 Z" />
      {/* Kolombangara & New Georgia Group (Gizo area) */}
      <path d="M114 114 L126 108 L134 120 L122 126 Z" />
      <path d="M132 104 L164 108 L184 126 L172 136 L142 128 Z" />
      <path d="M170 138 L188 134 L196 146 L176 148 Z" />
      {/* Santa Isabel (Buala) */}
      <path d="M188 86 L222 92 L262 114 L254 128 L216 112 L182 98 Z" />
      {/* Guadalcanal (Honiara) */}
      <path d="M234 186 L268 182 L306 196 L312 214 L274 218 L240 202 Z" />
      {/* Savo & Florida Islands */}
      <circle cx="264" cy="172" r="3.5" />
      <path d="M276 168 L294 166 L296 174 L278 176 Z" />
      {/* Malaita (Auki) */}
      <path d="M312 128 L334 138 L358 172 L368 198 L352 204 L334 176 L316 146 Z" />
      {/* Makira (San Cristobal) */}
      <path d="M362 216 L396 220 L424 238 L412 250 L376 236 Z" />
      {/* Rennell & Bellona */}
      <path d="M254 242 L288 248 L284 256 L250 250 Z" />
    </g>
  );
}

export function SolomonIslandsMap({
  entries,
  pillarFilter = "all",
  variant = "interactive"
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
  const siteWithPhoto = siteEntries.find((e) => e.photoUrl);

  if (variant === "minimal") {
    return (
      <div className="relative rounded-2xl bg-white p-2 sm:p-4">
        <svg
          viewBox="0 0 460 275"
          className="w-full h-auto"
          role="img"
          aria-label="Clean coastline map of Solomon Islands sites in Honiara, Auki, Buala, and Gizo"
        >
          <ArchipelagoPaths minimal />

          {SITE_MARKERS.map((marker) => {
            const count = approved.filter((e) => e.siteName === marker.siteName).length;
            const isSelected = marker.siteName === activeMarker.siteName;
            return (
              <g
                key={marker.id}
                className="cursor-pointer"
                onClick={() => setSelectedSite(marker.siteName)}
              >
                {isSelected && (
                  <circle
                    cx={marker.x}
                    cy={marker.y}
                    r={12}
                    fill="none"
                    stroke="#E5B93C"
                    strokeWidth="2.5"
                  />
                )}
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={isSelected ? 7.5 : 6}
                  fill={count > 0 ? "#0F4477" : "#94A3B8"}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={marker.x + 11}
                  y={marker.y + 4}
                  fontSize="11.5"
                  fontWeight={isSelected ? "700" : "500"}
                  fill="#111820"
                  className="select-none"
                >
                  {marker.siteName}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8EE] pt-3 text-xs text-[#4E5D6C]">
          <span>
            <strong className="font-semibold text-[#111820]">
              {activeMarker.siteName}, {activeMarker.province}:
            </strong>{" "}
            {activeMarker.summary}
          </span>
          <span className="font-semibold text-[#0F4477] tabular-nums">
            {sitePeople} people served
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] items-start">
      <div className="rounded-2xl border border-[#E2E8EE] bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0F4477]">
            Solomon Islands Provinces
          </span>
          <span className="text-xs text-[#4E5D6C]">
            Select a pin on the map to explore verified field work
          </span>
        </div>

        <svg
          viewBox="0 0 460 275"
          className="w-full h-auto rounded-xl"
          role="img"
          aria-label="Interactive map of SRCA active sites in the Solomon Islands"
        >
          <rect x="0" y="0" width="460" height="275" rx="10" fill="#F2F6FA" />
          <ArchipelagoPaths minimal={false} />

          <text x="18" y="256" fontSize="11" fill="#4E5D6C" fontFamily="var(--font-sans)">
            South Pacific Ocean · Approved sites only
          </text>

          {SITE_MARKERS.map((marker) => {
            const count = approved.filter((e) => e.siteName === marker.siteName).length;
            const isSelected = marker.siteName === activeMarker.siteName;
            return (
              <g
                key={marker.id}
                className="cursor-pointer"
                onClick={() => setSelectedSite(marker.siteName)}
              >
                {isSelected && (
                  <circle
                    cx={marker.x}
                    cy={marker.y}
                    r={14}
                    fill="none"
                    stroke="#E5B93C"
                    strokeWidth="2.5"
                  />
                )}
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={isSelected ? 10 : 7.5}
                  fill={count > 0 ? "#0F4477" : "#758494"}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text
                  x={marker.x + 14}
                  y={marker.y + 4}
                  fontSize="12"
                  fontWeight={isSelected ? "700" : "600"}
                  fill="#111820"
                  className="select-none"
                >
                  {marker.siteName}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-4 flex flex-wrap gap-2">
          {SITE_MARKERS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedSite(m.siteName)}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                m.siteName === activeMarker.siteName
                  ? "border-[#0F4477] bg-[#0F4477] text-white"
                  : "border-[#E2E8EE] bg-white text-[#111820] hover:bg-[#F7F9FB]"
              }`}
            >
              {m.siteName} ({m.province})
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E2E8EE] bg-white overflow-hidden shadow-xs">
        {siteWithPhoto?.photoUrl && (
          <img
            src={siteWithPhoto.photoUrl}
            alt={siteWithPhoto.photoAlt ?? `${activeMarker.siteName} community project`}
            className="h-44 w-full object-cover"
          />
        )}
        <div className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0F4477]">
            {activeMarker.province}
          </p>
          <h3 className="mt-1 text-2xl font-bold text-[#111820]">{activeMarker.siteName}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">{activeMarker.summary}</p>

          <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#E2E8EE] py-4">
            <div>
              <p className="text-xs text-[#4E5D6C]">Verified entries</p>
              <p className="mt-0.5 text-2xl font-bold font-serif-display tabular-nums text-[#111820]">
                {siteEntries.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4E5D6C]">People served</p>
              <p className="mt-0.5 text-2xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                {sitePeople}
              </p>
            </div>
          </div>

          <ul className="mt-5 space-y-3">
            {siteEntries.length === 0 ? (
              <li className="text-sm text-[#4E5D6C]">
                No approved entries match the selected pillar filter at this site.
              </li>
            ) : (
              siteEntries.map((entry) => (
                <li key={entry.id} className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#111820]">{entry.projectOrBusiness}</span>
                    <span className="text-xs text-[#4E5D6C] tabular-nums">{entry.id}</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#175C3E]">
                    {PILLAR_LABELS[entry.pillar]} · {entry.date}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4E5D6C]">{entry.note}</p>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
