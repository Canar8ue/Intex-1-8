import { useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";
import { FieldEntry, PILLAR_LABELS, PillarId } from "../../data/mockSrcaData";
import {
  ISLAND_LABELS,
  PROJECTED_SITE_COORDS,
  SOLOMON_ISLAND_PATHS
} from "../../data/solomonMapPaths";

interface SiteMarker {
  id: string;
  siteName: string;
  province: FieldEntry["province"];
  statusLabel: string;
  x: number;
  y: number;
  labelDx: number;
  labelDy: number;
  summary: string;
  photoUrl: string;
  photoAlt: string;
}

const SITE_MARKERS: SiteMarker[] = [
  {
    id: "honiara",
    siteName: "Honiara",
    province: "Guadalcanal",
    statusLabel: "Active HQ",
    x: PROJECTED_SITE_COORDS.Honiara.x,
    y: PROJECTED_SITE_COORDS.Honiara.y,
    labelDx: -78,
    labelDy: 4,
    summary: "HQ: 110 local staff, 977 students, 105 WASH stations, and 6-month pilots.",
    photoUrl: "/images/real-honiara-team.webp",
    photoAlt: "SRCA Honiara local staff team in Guadalcanal"
  },
  {
    id: "ulawa",
    siteName: "Ulawa",
    province: "Makira",
    statusLabel: "Church Branch",
    x: PROJECTED_SITE_COORDS.Ulawa.x,
    y: PROJECTED_SITE_COORDS.Ulawa.y,
    labelDx: 11,
    labelDy: 4,
    summary: "Ulawa Branch organized Nov 3, 2024 (81 members) under Honiara District.",
    photoUrl: "/images/island-ulawa-makira.webp",
    photoAlt: "Ulawa Island coastal community and coral bay in Makira-Ulawa Province"
  },
  {
    id: "kirakira",
    siteName: "Kirakira",
    province: "Makira",
    statusLabel: "Pilot Scoping",
    x: PROJECTED_SITE_COORDS.Kirakira.x,
    y: PROJECTED_SITE_COORDS.Kirakira.y,
    labelDx: 12,
    labelDy: -8,
    summary: "Scoping World Vision HER reusable-pad pilot in Makira-Ulawa.",
    photoUrl: "/images/real-small-business-classes.webp",
    photoAlt: "Solomon Islands women's small business class for Makira HER scoping"
  },
  {
    id: "auki",
    siteName: "Auki",
    province: "Malaita",
    statusLabel: "District Outreach",
    x: PROJECTED_SITE_COORDS.Auki.x,
    y: PROJECTED_SITE_COORDS.Auki.y,
    labelDx: -38,
    labelDy: 4,
    summary: "Honiara District Church congregation outreach on Malaita.",
    photoUrl: "/images/island-auki-malaita.webp",
    photoAlt: "Auki harbor and lagoon coastline in Malaita Province, Solomon Islands"
  }
];

interface SolomonIslandsMapProps {
  entries: FieldEntry[];
  pillarFilter?: PillarId | "all";
  variant?: "minimal" | "interactive";
}

function RealArchipelagoSvg({ minimal }: { minimal: boolean }) {
  return (
    <>
      {!minimal && (
        <g stroke="#DCE5EE" strokeWidth="0.7" strokeDasharray="3 4" aria-hidden="true">
          <line x1="20" y1="88" x2="580" y2="88" />
          <line x1="20" y1="188" x2="580" y2="188" />
          <line x1="20" y1="288" x2="580" y2="288" />
          <line x1="165" y1="18" x2="165" y2="362" />
          <line x1="335" y1="18" x2="335" y2="362" />
          <line x1="505" y1="18" x2="505" y2="362" />
        </g>
      )}
      <g
        fill={minimal ? "#F1F6F3" : "#D8E7DF"}
        stroke={minimal ? "#1E293B" : "#5F8A76"}
        strokeWidth={minimal ? "1.05" : "1.15"}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {SOLOMON_ISLAND_PATHS.map((d, idx) => (
          <path key={idx} d={d} />
        ))}
      </g>
      <g
        stroke={minimal ? "#94A3B8" : "#7E9C8E"}
        strokeWidth="0.85"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {ISLAND_LABELS.map((lbl) => (
          <g key={`${lbl.name}-leader`}>
            <line
              x1={lbl.lineStartX}
              y1={lbl.lineStartY}
              x2={lbl.targetX}
              y2={lbl.targetY}
            />
            <circle
              cx={lbl.targetX}
              cy={lbl.targetY}
              r="1.4"
              fill={minimal ? "#64748B" : "#5F8A76"}
              stroke="none"
            />
          </g>
        ))}
      </g>
      <g
        fill={minimal ? "#64748B" : "#4E6E61"}
        fontFamily="var(--font-sans)"
        fontSize={minimal ? "8.5" : "9"}
        fontWeight="500"
        letterSpacing="0.06em"
      >
        {ISLAND_LABELS.map((lbl) => (
          <text
            key={lbl.name}
            x={lbl.x}
            y={lbl.y}
            textAnchor="middle"
            textDecoration="underline"
            className="select-none"
          >
            {lbl.name.toUpperCase()}
          </text>
        ))}
      </g>
    </>
  );
}

export function SolomonIslandsMap({
  entries,
  pillarFilter = "all",
  variant = "interactive"
}: SolomonIslandsMapProps) {
  const { metrics } = usePrototype();
  const [selectedSite, setSelectedSite] = useState<string>("Honiara");

  // Single-source-of-truth parity: aggregate counts include all approved entries; consent withdrawal hides only media/stories.
  const approvedForCounts = entries.filter(
    (e) =>
      e.reviewStatus === "approved" &&
      (pillarFilter === "all" || e.pillar === pillarFilter)
  );
  const approvedPublic = approvedForCounts.filter((e) => !e.consentWithdrawn);

  const markers = SITE_MARKERS.map((m) =>
    m.id === "honiara"
      ? {
          ...m,
          summary: `HQ: ${metrics.localEmployees.toLocaleString()} local staff, ${metrics.childrenInSchool.toLocaleString()} students, ${metrics.washStationsBuilt.toLocaleString()} WASH stations, and 6-month pilots.`
        }
      : m
  );

  const activeMarker =
    markers.find((m) => m.siteName === selectedSite) ?? markers[0];
  const siteApprovedCountEntries = approvedForCounts.filter(
    (e) => e.siteName === activeMarker.siteName
  );
  const siteEntries = approvedPublic.filter((e) => e.siteName === activeMarker.siteName);
  const sitePeople = siteApprovedCountEntries.reduce((sum, e) => sum + e.peopleServed, 0);
  const siteWithPhoto = siteEntries.find((e) => e.photoUrl);
  // Keep Home minimal map anchored to each island's distinct location photo (avoids repeating the Spotlight photo)
  const activePhotoUrl =
    variant === "minimal" ? activeMarker.photoUrl : (siteWithPhoto?.photoUrl ?? activeMarker.photoUrl);
  const activePhotoAlt =
    variant === "minimal" ? activeMarker.photoAlt : (siteWithPhoto?.photoAlt ?? activeMarker.photoAlt);

  if (variant === "minimal") {
    return (
      <div className="relative rounded-xl border border-[#E3E7EC] bg-[#F8F4E8] p-2 sm:p-4">
        <svg
          viewBox="0 0 600 380"
          className="w-full h-auto"
          role="img"
          aria-label="Detailed coastline map of Solomon Islands sites in Honiara, Auki, Ulawa, and Kirakira"
        >
          <RealArchipelagoSvg minimal />

          {markers.map((marker) => {
            const count = approvedForCounts.filter((e) => e.siteName === marker.siteName).length;
            const isSelected = marker.siteName === activeMarker.siteName;
            return (
              <g
                key={marker.id}
                role="button"
                tabIndex={0}
                aria-label={`Select ${marker.siteName}, ${marker.province}`}
                aria-pressed={isSelected}
                className="srca-map-pin cursor-pointer focus:outline-none"
                onClick={() => setSelectedSite(marker.siteName)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedSite(marker.siteName);
                  }
                }}
              >
                <circle cx={marker.x} cy={marker.y} r={22} fill="transparent" />
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={17}
                  fill="none"
                  stroke="#0D4F8B"
                  strokeWidth="2.5"
                  strokeDasharray="3 2"
                  className="srca-map-focus-ring opacity-0"
                />
                {isSelected && (
                  <>
                    <circle
                      cx={marker.x}
                      cy={marker.y}
                      r={14}
                      fill="none"
                      stroke="#E5B93C"
                      strokeWidth="1.8"
                      className="srca-map-pulse"
                    />
                    <circle
                      cx={marker.x}
                      cy={marker.y}
                      r={11.5}
                      fill="none"
                      stroke="#E5B93C"
                      strokeWidth="2.4"
                    />
                  </>
                )}
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={isSelected ? 7 : 5.5}
                  fill={count > 0 ? "#0F4477" : "#94A3B8"}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                {marker.id === "honiara" && (
                  <line
                    x1={marker.x - 28}
                    y1={marker.y}
                    x2={marker.x - 11}
                    y2={marker.y}
                    stroke="#94A3B8"
                    strokeWidth="0.9"
                    aria-hidden="true"
                  />
                )}
                <text
                  x={marker.x + marker.labelDx}
                  y={marker.y + marker.labelDy}
                  fontSize="11.5"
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

        <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#E4DDD0] pt-3 text-xs text-[#4E5D6C]">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={activePhotoUrl}
              alt={activePhotoAlt}
              width={128}
              height={80}
              loading="lazy"
              decoding="async"
              className="h-12 w-16 shrink-0 rounded-lg object-cover border border-[#E4DDD0]"
            />
            <span className="min-w-0">
              <strong className="font-semibold text-[#111820]">
                {activeMarker.siteName}, {activeMarker.province}:
              </strong>{" "}
              {activeMarker.summary}
            </span>
          </div>
          <span className="shrink-0 font-semibold text-[#0F4477] tabular-nums">
            {sitePeople > 0 ? `${sitePeople.toLocaleString()} people served` : activeMarker.statusLabel}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 xl:gap-10 lg:grid-cols-[1.4fr_1fr] xl:grid-cols-[1.5fr_1fr] items-start">
      <div className="srca-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0F4477]">
            Solomon Islands
          </span>
          <span className="text-xs text-[#4E5D6C]">Click a pin for site details</span>
        </div>

        <svg
          viewBox="0 0 600 380"
          className="w-full h-auto rounded-xl"
          role="img"
          aria-label="Interactive coastline map of SRCA active sites in the Solomon Islands"
        >
          <rect x="0" y="0" width="600" height="380" rx="12" fill="#F2F6FA" />
          <RealArchipelagoSvg minimal={false} />

          <text x="20" y="362" fontSize="10.5" fill="#4E5D6C" fontFamily="var(--font-sans)">
            South Pacific · Field locations
          </text>

          {markers.map((marker) => {
            const count = approvedForCounts.filter((e) => e.siteName === marker.siteName).length;
            const isSelected = marker.siteName === activeMarker.siteName;
            return (
              <g
                key={marker.id}
                role="button"
                tabIndex={0}
                aria-label={`Select ${marker.siteName}, ${marker.province}`}
                aria-pressed={isSelected}
                className="srca-map-pin cursor-pointer focus:outline-none"
                onClick={() => setSelectedSite(marker.siteName)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedSite(marker.siteName);
                  }
                }}
              >
                <circle cx={marker.x} cy={marker.y} r={22} fill="transparent" />
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={17}
                  fill="none"
                  stroke="#0D4F8B"
                  strokeWidth="2.5"
                  strokeDasharray="3 2"
                  className="srca-map-focus-ring opacity-0"
                />
                {isSelected && (
                  <>
                    <circle
                      cx={marker.x}
                      cy={marker.y}
                      r={16}
                      fill="none"
                      stroke="#E5B93C"
                      strokeWidth="1.8"
                      className="srca-map-pulse"
                    />
                    <circle
                      cx={marker.x}
                      cy={marker.y}
                      r={13}
                      fill="none"
                      stroke="#E5B93C"
                      strokeWidth="2.6"
                    />
                  </>
                )}
                <circle
                  cx={marker.x}
                  cy={marker.y}
                  r={isSelected ? 8.5 : 6.5}
                  fill={count > 0 ? "#0F4477" : "#758494"}
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                />
                {marker.id === "honiara" && (
                  <line
                    x1={marker.x - 28}
                    y1={marker.y}
                    x2={marker.x - 13}
                    y2={marker.y}
                    stroke="#94A3B8"
                    strokeWidth="0.9"
                    aria-hidden="true"
                  />
                )}
                <text
                  x={marker.x + marker.labelDx}
                  y={marker.y + marker.labelDy}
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
          {markers.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={m.siteName === activeMarker.siteName}
              onClick={() => setSelectedSite(m.siteName)}
              className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                m.siteName === activeMarker.siteName
                  ? "border-[#0F4477] bg-[#0F4477] text-white"
                  : "border-[#E4DDD0] bg-white text-[#111820] hover:bg-[#FAF7F0]"
              }`}
            >
              {m.siteName} ({m.province})
            </button>
          ))}
        </div>
      </div>

      <div className="srca-card rounded-2xl overflow-hidden">
        <img
          src={activePhotoUrl}
          alt={activePhotoAlt}
          width={800}
          height={598}
          loading="lazy"
          decoding="async"
          className="aspect-[16/9] w-full object-cover"
        />
        <div className="p-6">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F4477]">
              {activeMarker.province}
            </p>
            <span className="text-xs font-medium text-[#175C3E]">{activeMarker.statusLabel}</span>
          </div>
          <h3 className="mt-1 text-2xl font-bold text-[#111820]">{activeMarker.siteName}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">{activeMarker.summary}</p>

          <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#E2E8EE] py-4">
            <div>
              <p className="text-xs text-[#4E5D6C]">Verified entries</p>
              <p className="mt-0.5 text-2xl font-bold font-serif-display tabular-nums text-[#111820]">
                {siteApprovedCountEntries.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#4E5D6C]">
                {sitePeople > 0 ? "People served" : "Current status"}
              </p>
              <p className="mt-0.5 text-2xl font-bold font-serif-display tabular-nums text-[#0F4477]">
                {sitePeople > 0 ? sitePeople.toLocaleString() : activeMarker.statusLabel}
              </p>
            </div>
          </div>

          <ul className="mt-5 space-y-3">
            {siteEntries.length === 0 ? (
              <li className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 text-sm text-[#4E5D6C]">
                {pillarFilter === "all"
                  ? `${activeMarker.statusLabel}: ${activeMarker.summary} Field entries appear here once approved.`
                  : "No approved entries match the selected pillar filter at this site."}
              </li>
            ) : (
              siteEntries.map((entry) => (
                <li key={entry.id} className="rounded-xl border border-[#E2E8EE] bg-[#F7F9FB] p-3.5 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-[#111820]">{entry.projectOrBusiness}</span>
                    <span className="shrink-0 whitespace-nowrap text-xs font-medium text-[#4E5D6C] tabular-nums">
                      {entry.id}
                    </span>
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
