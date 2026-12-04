import { CheckCircle2, Clock, MapPin, MessageCircle, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { usePrototype } from "../../context/PrototypeContext";
import { FieldEntry, PILLAR_LABELS, ReviewStatus } from "../../data/mockSrcaData";
import {
  ISLAND_LABELS,
  PROJECTED_SITE_COORDS,
  SOLOMON_ISLAND_PATHS
} from "../../data/solomonMapPaths";
import { formatDisplayDate } from "../../lib/dateFormat";

const PROVINCE_FALLBACK_COORDS: Record<FieldEntry["province"], { x: number; y: number }> = {
  Guadalcanal: PROJECTED_SITE_COORDS.Honiara,
  Malaita: PROJECTED_SITE_COORDS.Auki,
  Makira: PROJECTED_SITE_COORDS.Kirakira,
  "Western Province": { x: 215, y: 145 },
  Isabel: { x: 303, y: 112 }
};

function projectEntryCoords(
  entry: FieldEntry,
  idx: number
): { x: number; y: number } {
  const match = /(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/.exec(entry.gps || "");
  if (match) {
    const lat = Number(match[1]);
    const lon = Number(match[2]);
    if (Number.isFinite(lat) && Number.isFinite(lon) && lat <= 0 && lon >= 150 && lon <= 170) {
      const rawX = 359.2 + (lon - 159.9729) * 60.8;
      const rawY = 203.6 - (lat + 9.4456) * 61.8;
      // Small deterministic jitter when multiple entries share near-identical Honiara GPS
      const angle = (idx % 6) * (Math.PI / 3);
      const offset = idx === 0 ? 0 : 5;
      return {
        x: Math.max(28, Math.min(572, rawX + Math.cos(angle) * offset)),
        y: Math.max(24, Math.min(356, rawY + Math.sin(angle) * offset))
      };
    }
  }
  const siteHit = PROJECTED_SITE_COORDS[entry.siteName];
  if (siteHit) return siteHit;
  return PROVINCE_FALLBACK_COORDS[entry.province] ?? PROJECTED_SITE_COORDS.Honiara;
}

function initialsFor(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "W"
  );
}

interface WorkersMapPanelProps {
  selectedWorkerFilter?: string | null;
  onMessageWorker?: (workerId: string) => void;
}

export function WorkersMapPanel({
  selectedWorkerFilter,
  onMessageWorker
}: WorkersMapPanelProps) {
  const { fieldEntries, fieldAccounts } = usePrototype();
  const [workerFilter, setWorkerFilter] = useState<string>(selectedWorkerFilter || "all");
  const [statusFilter, setStatusFilter] = useState<"all" | ReviewStatus>("all");
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedWorkerFilter) {
      setWorkerFilter(selectedWorkerFilter);
    }
  }, [selectedWorkerFilter]);

  const workerNames = useMemo(() => {
    const set = new Set<string>();
    for (const acc of fieldAccounts) set.add(acc.displayName);
    for (const e of fieldEntries) set.add(e.recordedBy);
    return Array.from(set);
  }, [fieldAccounts, fieldEntries]);

  const filteredEntries = useMemo(() => {
    return fieldEntries.filter((e) => {
      if (workerFilter !== "all" && e.recordedBy.toLowerCase() !== workerFilter.toLowerCase()) {
        return false;
      }
      if (statusFilter !== "all" && e.reviewStatus !== statusFilter) return false;
      return true;
    });
  }, [fieldEntries, workerFilter, statusFilter]);

  const plotted = useMemo(
    () =>
      filteredEntries.map((entry, idx) => ({
        entry,
        coords: projectEntryCoords(entry, idx)
      })),
    [filteredEntries]
  );

  const selectedEntry =
    filteredEntries.find((e) => e.id === selectedEntryId) ?? filteredEntries[0] ?? null;

  return (
    <div className="space-y-4">
      {/* Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8EE] bg-white p-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWorkerFilter("all")}
            className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
              workerFilter === "all"
                ? "border-[#0F4477] bg-[#0F4477] text-white"
                : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
            }`}
          >
            All Workers ({fieldEntries.length})
          </button>
          {workerNames.map((name) => {
            const active = workerFilter.toLowerCase() === name.toLowerCase();
            return (
              <button
                key={name}
                type="button"
                onClick={() => setWorkerFilter(active ? "all" : name)}
                className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer ${
                  active
                    ? "border-[#0F4477] bg-[#0F4477] text-white"
                    : "border-[#E2E8EE] bg-white text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | ReviewStatus)}
          aria-label="Filter map pins by approval status"
          className="min-h-[34px] rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-1 text-xs font-semibold text-[#111820]"
        >
          <option value="all">All Statuses</option>
          <option value="approved">Approved Only</option>
          <option value="pending">Pending Only</option>
          <option value="rejected">Returned Only</option>
        </select>
      </div>

      {/* Interactive Map + Detail Panel */}
      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr] items-start">
        <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#111820]">
              Solomon Islands Field Activity ({plotted.length} pins)
            </span>
            <div className="flex items-center gap-3 text-[11px] font-medium text-[#4E5D6C]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#175C3E]" />
                Approved
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#C88A19]" />
                Pending
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#B42318]" />
                Returned
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 600 380"
            className="w-full h-auto rounded-xl border border-[#E2E8EE]"
            role="img"
            aria-label="Map of Solomon Islands showing field worker entry locations"
          >
            <rect x="0" y="0" width="600" height="380" fill="#F2F6FA" />
            <g
              fill="#D8E7DF"
              stroke="#5F8A76"
              strokeWidth="1.15"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              {SOLOMON_ISLAND_PATHS.map((d, idx) => (
                <path key={idx} d={d} />
              ))}
            </g>
            <g stroke="#7E9C8E" strokeWidth="0.85" strokeLinecap="round" aria-hidden="true">
              {ISLAND_LABELS.map((lbl) => (
                <g key={`${lbl.name}-leader`}>
                  <line x1={lbl.lineStartX} y1={lbl.lineStartY} x2={lbl.targetX} y2={lbl.targetY} />
                  <circle cx={lbl.targetX} cy={lbl.targetY} r="1.4" fill="#5F8A76" stroke="none" />
                </g>
              ))}
            </g>
            <g
              fill="#4E6E61"
              fontFamily="var(--font-sans)"
              fontSize="9"
              fontWeight="600"
              letterSpacing="0.05em"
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

            {plotted.map(({ entry, coords }) => {
              const isSelected = selectedEntry?.id === entry.id;
              const fill =
                entry.reviewStatus === "approved"
                  ? "#175C3E"
                  : entry.reviewStatus === "rejected"
                    ? "#B42318"
                    : "#C88A19";
              return (
                <g
                  key={entry.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedEntryId(entry.id)}
                >
                  {isSelected && (
                    <circle
                      cx={coords.x}
                      cy={coords.y}
                      r={13}
                      fill="none"
                      stroke="#E5B93C"
                      strokeWidth="2.8"
                    />
                  )}
                  <circle
                    cx={coords.x}
                    cy={coords.y}
                    r={isSelected ? 7.5 : 5.5}
                    fill={fill}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  >
                    <title>{`${entry.projectOrBusiness} — ${entry.siteName} (${entry.recordedBy})`}</title>
                  </circle>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Report & Team Roster */}
        <div className="space-y-4">
          {selectedEntry && (
            <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 sm:p-5 shadow-2xs space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#0F4477] tabular-nums">{selectedEntry.id}</span>
                {selectedEntry.reviewStatus === "approved" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-2.5 py-0.5 font-semibold text-[#175C3E]">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    <span>
                      Approved{" "}
                      {selectedEntry.approvedAt ? formatDisplayDate(selectedEntry.approvedAt) : ""}
                    </span>
                  </span>
                ) : selectedEntry.reviewStatus === "rejected" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3F2] px-2.5 py-0.5 font-semibold text-[#B42318]">
                    <XCircle className="h-3 w-3" aria-hidden="true" />
                    <span>Returned</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF5E6] px-2.5 py-0.5 font-semibold text-[#946208]">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    <span>Pending</span>
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-[#111820]">
                {selectedEntry.projectOrBusiness}
              </h3>
              <p className="flex items-center gap-1.5 text-[#4E5D6C]">
                <MapPin className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
                <span>
                  {selectedEntry.siteName}, {selectedEntry.province} · {selectedEntry.gps}
                </span>
              </p>
              <p className="text-[#4E5D6C] leading-relaxed">{selectedEntry.note}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8EE] pt-2.5 text-[#4E5D6C]">
                <span>
                  By <strong className="text-[#111820]">{selectedEntry.recordedBy}</strong> ·{" "}
                  {PILLAR_LABELS[selectedEntry.pillar]}
                </span>
                <span className="tabular-nums">
                  {selectedEntry.peopleServed.toLocaleString()} served
                </span>
              </div>
            </div>
          )}

          {/* Field Team Roster */}
          <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 shadow-2xs space-y-2.5">
            <h3 className="text-sm font-bold text-[#111820]">Field Team</h3>
            <ul className="divide-y divide-[#E2E8EE] text-xs">
              {fieldAccounts.map((acc) => {
                const count = fieldEntries.filter(
                  (e) => e.recordedBy.toLowerCase() === acc.displayName.toLowerCase()
                ).length;
                return (
                  <li key={acc.id} className="py-2.5 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setWorkerFilter(acc.displayName)}
                      className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-white"
                        style={{ backgroundColor: acc.avatarColor }}
                      >
                        {initialsFor(acc.displayName)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#111820] truncate">{acc.displayName}</p>
                        <p className="text-[11px] text-[#4E5D6C] truncate">
                          {acc.defaultIsland}, {acc.defaultProvince} · {count} report(s)
                        </p>
                      </div>
                    </button>

                    {onMessageWorker && (
                      <button
                        type="button"
                        onClick={() => onMessageWorker(acc.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#EBF4FF] px-3 py-1.5 text-xs font-semibold text-[#0084FF] hover:bg-[#DCEBFF] cursor-pointer"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Message</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
