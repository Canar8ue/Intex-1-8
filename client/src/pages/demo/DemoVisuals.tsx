import { useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { BAMBOO_PIPES, type PipeNoteEvent } from "./solomonAudio";
import {
  ISLAND_LABELS,
  PROJECTED_SITE_COORDS,
  SOLOMON_ISLAND_PATHS
} from "../../data/solomonMapPaths";
import type { FieldEntry } from "../../data/mockSrcaData";

/**
 * Smooth tabular count-up number respecting prefers-reduced-motion.
 */
export function AnimatedStatNumber({
  target,
  decimals = 0,
  prefix = "",
  suffix = "",
  durationMs = 900,
  active = true,
  className = ""
}: {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  active?: boolean;
  className?: string;
}) {
  const [value, setValue] = useState<number>(target);

  useEffect(() => {
    if (typeof window === "undefined" || !active) {
      setValue(target);
      return;
    }
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    setValue(0);

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs, active]);

  const formatted =
    decimals > 0
      ? value.toFixed(decimals)
      : Math.round(value).toLocaleString();

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Subtle 5-pipe bamboo equalizer shown in the top audio control pill.
 */
export function MiniBambooEqualizer({ active, darkSurface }: { active: boolean; darkSurface: boolean }) {
  const heights = [12, 16, 10, 14, 8];
  return (
    <span className="inline-flex items-end gap-[2.5px] h-4" aria-hidden="true">
      {heights.map((h, i) => (
        <span
          key={i}
          className={`w-[2.5px] rounded-full transition-all duration-300 ${
            darkSurface ? "bg-[#E5B93C]" : "bg-[#0F4477]"
          }`}
          style={{
            height: active ? `${h}px` : `${Math.max(4, Math.round(h * 0.42))}px`,
            animation: active
              ? `bambooBreath ${1.15 + i * 0.18}s ease-in-out ${i * 0.14}s infinite alternate`
              : "none"
          }}
        />
      ))}
    </span>
  );
}

/**
 * Interactive 7-pipe Malaita 'Au bamboo panpipe visual.
 * Lights up in real time with interlocking Voice A (Ocean Blue) and Voice B (Forest Emerald)
 * audio events, and lets presenters click any pipe directly to sound its note live.
 */
export function BambooBreathVisual({
  lastNote,
  isPlaying
}: {
  lastNote: PipeNoteEvent | null;
  isPlaying: boolean;
}) {
  const [recentPipe, setRecentPipe] = useState<number | null>(null);

  useEffect(() => {
    if (!lastNote) return;
    setRecentPipe(lastNote.pipeIndex);
    const id = window.setTimeout(() => {
      setRecentPipe((curr) => (curr === lastNote.pipeIndex ? null : curr));
    }, 520);
    return () => window.clearTimeout(id);
  }, [lastNote]);

  return (
    <div className="w-full">
      <div className="relative flex items-end justify-between gap-2.5 sm:gap-3.5 px-2 pt-4 pb-6 h-56 sm:h-64">
        {/* Woven horizontal binding cord */}
        <div
          className="pointer-events-none absolute inset-x-0 top-[46%] h-3 rounded-full bg-gradient-to-r from-[#D49A22]/25 via-[#D49A22]/55 to-[#D49A22]/25 border-y border-[#C88A19]/40"
          aria-hidden="true"
        />

        {BAMBOO_PIPES.map((pipe, idx) => {
          const isLit = recentPipe === idx;
          const isVoiceA = pipe.voice === "A";
          const activeBg = isVoiceA ? "bg-[#0F4477]" : "bg-[#175C3E]";
          const idleBg = isVoiceA
            ? "bg-gradient-to-b from-[#EBF2F9] to-[#D2E0EE] border-[#B9CDE1]"
            : "bg-gradient-to-b from-[#E8F4EE] to-[#CBE5D7] border-[#A7D3BC]";

          return (
            <div
              key={pipe.name}
              aria-label={`Bamboo pipe ${pipe.name}, Voice ${pipe.voice}`}
              className="relative flex-1 flex flex-col items-center justify-end h-full"
            >
              {/* Soft rising breath halo when active */}
              <span
                aria-hidden="true"
                className={`mb-2 h-2 w-2 rounded-full transition-all duration-300 ${
                  isLit
                    ? isVoiceA
                      ? "bg-[#0F4477] scale-125 opacity-100"
                      : "bg-[#175C3E] scale-125 opacity-100"
                    : "bg-[#CBD5E1] scale-75 opacity-40"
                }`}
              />

              {/* Bamboo pipe shaft */}
              <div
                style={{ height: `${pipe.lengthPct}%` }}
                className={`relative w-full max-w-[44px] rounded-t-full rounded-b-xl border transition-all duration-300 ${
                  isLit
                    ? `${activeBg} border-transparent -translate-y-1.5 shadow-lg`
                    : idleBg
                }`}
              >
                {/* Open bamboo mouth bevel */}
                <span
                  aria-hidden="true"
                  className={`block mx-auto mt-1.5 h-2.5 w-[68%] rounded-full border ${
                    isLit
                      ? "bg-white/25 border-white/40"
                      : "bg-white/75 border-[#94A3B8]/35"
                  }`}
                />
                {/* Bamboo internode ring */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-1 top-[58%] h-[1.5px] ${
                    isLit ? "bg-white/30" : "bg-[#94A3B8]/35"
                  }`}
                />
              </div>

              <span
                className={`mt-2.5 text-[11px] font-semibold tracking-wide transition-colors ${
                  isLit
                    ? isVoiceA
                      ? "text-[#0F4477]"
                      : "text-[#175C3E]"
                    : "text-[#4E5D6C]"
                }`}
              >
                {pipe.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* Minimal interlocking voice legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8EE] pt-3.5 text-xs text-[#4E5D6C]">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-2 font-medium text-[#111820]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0F4477]" aria-hidden="true" />
            Voice A
          </span>
          <span className="inline-flex items-center gap-2 font-medium text-[#111820]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#175C3E]" aria-hidden="true" />
            Voice B
          </span>
        </div>
        <span className="text-[11px] text-[#4E5D6C]">
          {isPlaying ? "Interlocking live" : "Interlocking bamboo voices"}
        </span>
      </div>
    </div>
  );
}

/**
 * Interactive Before / After photo wipe slider (real SRCA cyclone-safe home rebuild).
 * Supports clicker-triggered smooth animated wipes via `targetPct`, plus manual mouse/touch
 * dragging and keyboard ArrowLeft/ArrowRight adjustment.
 */
export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  targetPct = 86
}: {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  targetPct?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(targetPct);
  const pctRef = useRef(targetPct);
  const animRafRef = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    pctRef.current = pct;
  }, [pct]);

  // Smoothly sweep slider whenever the clicker step changes targetPct
  useEffect(() => {
    if (animRafRef.current !== null) {
      cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }

    const from = pctRef.current;
    const to = Math.max(4, Math.min(96, targetPct));
    if (Math.abs(from - to) < 0.5) {
      setPct(to);
      return;
    }

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPct(to);
      return;
    }

    const duration = 1100;
    const start = performance.now();

    const stepFrame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth cubic ease-in-out
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const next = from + (to - from) * eased;
      setPct(next);
      if (t < 1) {
        animRafRef.current = requestAnimationFrame(stepFrame);
      } else {
        setPct(to);
        animRafRef.current = null;
      }
    };

    animRafRef.current = requestAnimationFrame(stepFrame);
    return () => {
      if (animRafRef.current !== null) {
        cancelAnimationFrame(animRafRef.current);
        animRafRef.current = null;
      }
    };
  }, [targetPct]);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPct(Math.max(4, Math.min(96, raw)));
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        if (animRafRef.current !== null) {
          cancelAnimationFrame(animRafRef.current);
          animRafRef.current = null;
        }
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging) updateFromClientX(e.clientX);
      }}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      className="relative h-full w-full overflow-hidden rounded-3xl select-none touch-none cursor-ew-resize bg-[#0A2540] shadow-xl border border-[#E2E8EE]"
    >
      {/* After photo (full underlying frame) */}
      <img
        src={afterSrc}
        alt={afterAlt}
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Before photo (clipped from right by pct) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeAlt}
          draggable={false}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Minimal Before / After labels */}
      <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-[#111820]/75 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-xs">
        Before
      </span>
      <span className="pointer-events-none absolute top-4 right-4 rounded-full bg-[#175C3E]/90 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-xs">
        After
      </span>

      {/* Divider line & draggable Sun Gold handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-[2.5px] bg-white shadow-[0_0_16px_rgba(0,0,0,0.45)]"
        style={{ left: `${pct}%`, transform: "translateX(-50%)" }}
      >
        <button
          type="button"
          role="slider"
          aria-label="Compare before and after home repair"
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={Math.round(pct)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.stopPropagation();
              setPct((v) => Math.max(4, v - 6));
            } else if (e.key === "ArrowRight") {
              e.stopPropagation();
              setPct((v) => Math.min(96, v + 6));
            }
          }}
          className="pointer-events-auto absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-[#D49A22] text-white shadow-lg transition-transform hover:scale-105 cursor-ew-resize"
        >
          <MoveHorizontal className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export interface DemoSitePin {
  id: string;
  siteName: string;
  province: FieldEntry["province"];
  statusLabel: string;
  photoUrl: string;
  photoAlt: string;
  summary: string;
  x: number;
  y: number;
  labelDx: number;
  labelDy: number;
}

export const DEMO_SITE_PINS: DemoSitePin[] = [
  {
    id: "honiara",
    siteName: "Honiara",
    province: "Guadalcanal",
    statusLabel: "Active HQ",
    photoUrl: "/images/real-honiara-team.webp",
    photoAlt: "SRCA Honiara local staff team in Guadalcanal",
    summary: "Active HQ · 110 local staff, 977 students, 105 WASH stations",
    x: PROJECTED_SITE_COORDS.Honiara.x,
    y: PROJECTED_SITE_COORDS.Honiara.y,
    labelDx: -58,
    labelDy: -10
  },
  {
    id: "auki",
    siteName: "Auki",
    province: "Malaita",
    statusLabel: "District Outreach",
    photoUrl: "/images/island-auki-malaita.webp",
    photoAlt: "Auki harbor and lagoon coastline in Malaita Province, Solomon Islands",
    summary: "Malaita District outreach · outer-island WASH & home repair",
    x: PROJECTED_SITE_COORDS.Auki.x,
    y: PROJECTED_SITE_COORDS.Auki.y,
    labelDx: 13,
    labelDy: 4
  },
  {
    id: "ulawa",
    siteName: "Ulawa",
    province: "Makira",
    statusLabel: "Church Branch",
    photoUrl: "/images/island-ulawa-makira.webp",
    photoAlt: "Ulawa Island coastal community and coral bay in Makira-Ulawa Province",
    summary: "Ulawa Church Branch · 81 local members under Honiara District",
    x: PROJECTED_SITE_COORDS.Ulawa.x,
    y: PROJECTED_SITE_COORDS.Ulawa.y,
    labelDx: 13,
    labelDy: 4
  },
  {
    id: "kirakira",
    siteName: "Kirakira",
    province: "Makira",
    statusLabel: "Pilot Scoping",
    photoUrl: "/images/real-small-business-classes.webp",
    photoAlt: "Solomon Islands women's small business class for Makira HER scoping",
    summary: "World Vision HER reusable-pad & girls' health pilot scoping",
    x: PROJECTED_SITE_COORDS.Kirakira.x,
    y: PROJECTED_SITE_COORDS.Kirakira.y,
    labelDx: -58,
    labelDy: -10
  }
];

/**
 * Full-stage Natural Earth Solomon Islands interactive coastline vector map.
 */
export function ArchipelagoStageMap({
  selectedSite,
  onSelectSite,
  darkMode = false,
  highlightAll = false
}: {
  selectedSite: string;
  onSelectSite?: (siteName: string) => void;
  darkMode?: boolean;
  highlightAll?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 600 380"
      className="w-full h-auto"
      role="img"
      aria-label="Map of the Solomon Islands showing Honiara, Auki, Ulawa, and Kirakira"
    >
      {/* Subtle latitude/longitude chart lines */}
      <g
        stroke={darkMode ? "rgba(255,255,255,0.12)" : "#DCE5EE"}
        strokeWidth="0.7"
        strokeDasharray="3 5"
        aria-hidden="true"
      >
        <line x1="20" y1="88" x2="580" y2="88" />
        <line x1="20" y1="188" x2="580" y2="188" />
        <line x1="20" y1="288" x2="580" y2="288" />
        <line x1="165" y1="18" x2="165" y2="362" />
        <line x1="335" y1="18" x2="335" y2="362" />
        <line x1="505" y1="18" x2="505" y2="362" />
      </g>

      {/* Subtle outreach arcs connecting Honiara hub to outer islands */}
      <g
        fill="none"
        stroke={
          highlightAll
            ? "#E5B93C"
            : darkMode
              ? "rgba(229,185,60,0.38)"
              : "rgba(15,68,119,0.22)"
        }
        strokeWidth={highlightAll ? "2.1" : "1.4"}
        strokeDasharray={highlightAll ? "6 4" : "4 4"}
        className="transition-all duration-700"
        aria-hidden="true"
      >
        {DEMO_SITE_PINS.slice(1).map((pin) => {
          const hq = DEMO_SITE_PINS[0];
          const midX = (hq.x + pin.x) / 2;
          const midY = (hq.y + pin.y) / 2 - 22;
          return (
            <path
              key={`arc-${pin.id}-${highlightAll ? "lit" : "dim"}`}
              d={`M ${hq.x} ${hq.y} Q ${midX} ${midY} ${pin.x} ${pin.y}`}
              className={highlightAll ? "demo-arc-draw" : undefined}
            />
          );
        })}
      </g>

      {/* Natural Earth coastline polygons */}
      <g
        fill={darkMode ? "rgba(23, 92, 62, 0.52)" : "#DCECE3"}
        stroke={darkMode ? "rgba(226, 236, 245, 0.65)" : "#175C3E"}
        strokeWidth={darkMode ? "1.1" : "1.15"}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {SOLOMON_ISLAND_PATHS.map((d, idx) => (
          <path key={idx} d={d} />
        ))}
      </g>

      {/* Island label leader lines */}
      <g
        stroke={darkMode ? "rgba(226,236,245,0.42)" : "#7E9C8E"}
        strokeWidth="0.85"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {ISLAND_LABELS.map((lbl) => (
          <g key={`${lbl.name}-leader`}>
            <line x1={lbl.lineStartX} y1={lbl.lineStartY} x2={lbl.targetX} y2={lbl.targetY} />
            <circle
              cx={lbl.targetX}
              cy={lbl.targetY}
              r="1.4"
              fill={darkMode ? "rgba(226,236,245,0.65)" : "#5F8A76"}
              stroke="none"
            />
          </g>
        ))}
      </g>

      {/* Island labels */}
      <g
        fill={darkMode ? "rgba(226,236,245,0.68)" : "#4E6E61"}
        fontFamily="var(--font-sans)"
        fontSize="8.5"
        fontWeight="500"
        letterSpacing="0.08em"
      >
        {ISLAND_LABELS.map((lbl) => (
          <text key={lbl.name} x={lbl.x} y={lbl.y} textAnchor="middle" className="select-none">
            {lbl.name.toUpperCase()}
          </text>
        ))}
      </g>

      {/* Interactive pins */}
      {DEMO_SITE_PINS.map((pin) => {
        const isSelected = highlightAll || pin.siteName === selectedSite;
        return (
          <g
            key={pin.id}
            onClick={() => onSelectSite?.(pin.siteName)}
            className={onSelectSite ? "cursor-pointer" : undefined}
          >
            {isSelected && (
              <>
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r={18}
                  fill={darkMode ? "rgba(229,185,60,0.18)" : "rgba(212,154,34,0.18)"}
                  className="demo-pin-pulse"
                />
                <circle
                  cx={pin.x}
                  cy={pin.y}
                  r={12}
                  fill="none"
                  stroke="#D49A22"
                  strokeWidth="2.4"
                />
              </>
            )}
            <circle
              cx={pin.x}
              cy={pin.y}
              r={isSelected ? 7.5 : 5.5}
              fill={darkMode ? "#E5B93C" : isSelected ? "#0F4477" : "#175C3E"}
              stroke="#FFFFFF"
              strokeWidth="2.2"
            />
            <text
              x={pin.x + pin.labelDx}
              y={pin.y + pin.labelDy}
              fontSize="12.5"
              fontWeight={isSelected ? "700" : "600"}
              fill={darkMode ? "#FFFFFF" : "#111820"}
              className="select-none"
            >
              {pin.siteName}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
