import { Check, X } from "lucide-react";
import { SrcaLogo } from "../../components/brand/SrcaLogo";

const LOGO_STAGES = [
  { id: "early", label: "Early Drafts" },
  { id: "studies", label: "Symmetry Studies" },
  { id: "anatomy", label: "Selected Mark" },
  { id: "print", label: "Print & Scale" }
] as const;

/**
 * Exact historical SVG renditions preserved from brand/LOGO_DESIGN_PROCESS.md
 * and brand/logo-island-exploration.svg, rendered crisp at any projector scale.
 */
function MarkV1BoxedDraft() {
  return (
    <svg viewBox="0 0 48 48" className="h-24 w-24" role="img" aria-label="Initial boxed sun and waves draft">
      <rect x="4" y="4" width="40" height="40" rx="10" fill="#F7F9FB" stroke="#94A3B8" strokeWidth="2" />
      <circle cx="24" cy="18" r="5" fill="#D49A22" />
      <line x1="24" y1="9" x2="24" y2="11" stroke="#D49A22" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="16" y1="12" x2="17.8" y2="13.5" stroke="#D49A22" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="32" y1="12" x2="30.2" y2="13.5" stroke="#D49A22" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M10 29 Q17 25 24 29 T38 29" fill="none" stroke="#0F4477" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M10 35 Q17 31 24 35 T38 35" fill="none" stroke="#4E84BA" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function MarkTriPillarKnot() {
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24" role="img" aria-label="Concept A Tri-Pillar Woven Knot sketch">
      <circle cx="60" cy="60" r="48" fill="none" stroke="#CBD5E1" strokeWidth="1.3" strokeDasharray="4 4" />
      <path d="M60 14 L82 54 L60 67 L38 54 Z" fill="none" stroke="#334155" strokeWidth="2.2" strokeLinejoin="round" />
      <path
        d="M60 14 L82 54 L60 67 L38 54 Z"
        fill="none"
        stroke="#334155"
        strokeWidth="2.2"
        strokeLinejoin="round"
        transform="rotate(120 60 60)"
      />
      <path
        d="M60 14 L82 54 L60 67 L38 54 Z"
        fill="none"
        stroke="#334155"
        strokeWidth="2.2"
        strokeLinejoin="round"
        transform="rotate(240 60 60)"
      />
      <circle cx="60" cy="60" r="9" fill="none" stroke="#334155" strokeWidth="2" />
    </svg>
  );
}

function MarkFiveStarPrism() {
  return (
    <svg viewBox="0 0 120 120" className="h-24 w-24" role="img" aria-label="Concept B Five-Star Archipelago Prism sketch">
      <circle cx="60" cy="60" r="48" fill="none" stroke="#CBD5E1" strokeWidth="1.3" strokeDasharray="4 4" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <path
          key={deg}
          d="M60 12 L70 40 L60 51 L50 40 Z"
          fill="none"
          stroke="#334155"
          strokeWidth="2.2"
          strokeLinejoin="round"
          transform={`rotate(${deg} 60 60)`}
        />
      ))}
      <circle cx="60" cy="60" r="6.5" fill="none" stroke="#334155" strokeWidth="2" />
    </svg>
  );
}

function MarkKapkapRisingIsland() {
  return (
    <svg viewBox="0 0 48 48" className="h-24 w-24" role="img" aria-label="Hybrid Kapkap Rising Island study">
      <path d="M 24 2.4 L 28.4 10.0 L 24 15.0 L 19.6 10.0 Z" fill="#0F4477" />
      <path d="M 9.4 9.0 L 16.4 10.6 L 19.6 18.2 L 11.4 15.6 Z" fill="#175C3E" />
      <path d="M 38.6 9.0 L 31.6 10.6 L 28.4 18.2 L 36.6 15.6 Z" fill="#175C3E" />
      <path d="M 24 16.8 L 27.8 20.6 L 24 24.4 L 20.2 20.6 Z" fill="#D49A22" />
      <path d="M 5.6 31.2 Q 24 22.8, 42.4 31.2 Z" fill="#175C3E" />
      <path d="M 6.0 34.0 Q 24 38.0, 42.0 34.0 L 39.6 37.6 Q 24 41.2, 8.4 37.6 Z" fill="#0F4477" />
      <path d="M 12.6 40.4 Q 24 43.4, 35.4 40.4 L 32.0 43.6 Q 24 46.0, 16.0 43.6 Z" fill="#0F4477" />
    </svg>
  );
}

function MarkFacetedLagoon() {
  return (
    <svg viewBox="0 0 48 48" className="h-24 w-24" role="img" aria-label="Faceted Lagoon geometric study">
      <path d="M 24 4.0 L 28.2 9.4 L 24 14.8 L 19.8 9.4 Z" fill="#D49A22" />
      <path d="M 24 17.2 L 32.6 27.2 L 15.4 27.2 Z" fill="#175C3E" />
      <path d="M 11.4 20.6 L 13.0 27.2 L 4.0 27.2 Z" fill="#175C3E" />
      <path d="M 36.6 20.6 L 44.0 27.2 L 35.0 27.2 Z" fill="#175C3E" />
      <path d="M 5.6 29.8 L 42.4 29.8 L 37.6 34.2 L 24 36.2 L 10.4 34.2 Z" fill="#0F4477" />
      <path d="M 13.4 37.8 L 24 39.4 L 34.6 37.8 L 24 45.4 Z" fill="#0F4477" />
    </svg>
  );
}

/**
 * Clicker-stepped Brand & Logo Craft slide (steps 0..3).
 */
export function SlideLogoCraft({
  step,
  onSelectStep
}: {
  step: number;
  onSelectStep: (nextStep: number) => void;
}) {
  const stageIdx = Math.max(0, Math.min(LOGO_STAGES.length - 1, step));

  return (
    <div className="flex h-full w-full flex-col bg-[#FAFBFD] px-6 pt-20 pb-24 sm:px-12 lg:px-16">
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col">
        {/* Clean Header + Clickable Stage Tabs (Pinned at top so it never jumps across stages) */}
        <div className="shrink-0 flex flex-wrap items-end justify-between gap-5 border-b border-[#E2E8EE] pb-6">
          <div>
            <h2 className="font-serif-display text-4xl font-bold tracking-tight text-[#111820] sm:text-5xl lg:text-[3.25rem] leading-[1.05] k-mask">
              <span className="k-mask-text">A mark built to belong.</span>
            </h2>
            <p className="mt-2 text-xs font-medium text-[#4E5D6C] k-up k-d1">
              SRCA owns all rights · SVG, PNG &amp; PDF exports
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Logo design process stages"
            className="inline-flex flex-wrap rounded-full border border-[#E2E8EE] bg-white p-1 k-right k-d1"
          >
            {LOGO_STAGES.map((stage, idx) => (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={stageIdx === idx}
                onClick={() => onSelectStep(idx)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  stageIdx === idx
                    ? "bg-[#0F4477] text-white"
                    : "text-[#4E5D6C] hover:text-[#111820]"
                }`}
              >
                {stage.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stage 0 — Early Rejected Drafts */}
        <div className="flex flex-1 items-center min-h-0">
        {stageIdx === 0 && (
          <div className="w-full grid gap-6 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-7 k-pop k-d1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4E5D6C]">Initial Draft</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3F2] px-3 py-1 text-[11px] font-semibold text-[#B42318]">
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span>Rejected</span>
                </span>
              </div>
              <div className="my-7 flex justify-center">
                <MarkV1BoxedDraft />
              </div>
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#111820]">
                  Boxed Sun &amp; Waves
                </h3>
                <p className="mt-1.5 text-xs font-medium text-[#4E5D6C]">
                  Generic resort trope · blurs at 16px
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-7 k-pop k-d2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4E5D6C]">Exploration</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3F2] px-3 py-1 text-[11px] font-semibold text-[#B42318]">
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span>Rejected</span>
                </span>
              </div>
              <div className="my-7 flex justify-center">
                <MarkTriPillarKnot />
              </div>
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#111820]">
                  Tri-Pillar Knot
                </h3>
                <p className="mt-1.5 text-xs font-medium text-[#4E5D6C]">
                  Reads like recycling or SaaS icon
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-7 k-pop k-d3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#4E5D6C]">Exploration</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3F2] px-3 py-1 text-[11px] font-semibold text-[#B42318]">
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span>Rejected</span>
                </span>
              </div>
              <div className="my-7 flex justify-center">
                <MarkFiveStarPrism />
              </div>
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#111820]">
                  Five-Star Prism
                </h3>
                <p className="mt-1.5 text-xs font-medium text-[#4E5D6C]">
                  Feels floral · uneven in square badges
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Stage 1 — Kapkap Heritage & Bilateral Island Studies */}
        {stageIdx === 1 && (
          <div className="w-full grid gap-6 md:grid-cols-3">
            <div className="flex flex-col justify-between rounded-3xl border border-[#D2E0EE] bg-white p-7 shadow-2xs demo-fade-up">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0F4477]">Preserved Alternate</span>
                <span className="rounded-full bg-[#EBF2F9] px-3 py-1 text-[11px] font-semibold text-[#0F4477]">
                  D4 Symmetry
                </span>
              </div>
              <div className="my-7 flex justify-center">
                <SrcaLogo variant="icon" tone="color" mark="kapkap" className="h-24 w-24" />
              </div>
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#111820]">
                  Kapkap Wayfinder
                </h3>
                <p className="mt-1.5 text-xs font-medium text-[#4E5D6C]">
                  Carved shell heritage · compass symmetry
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-7 demo-fade-up demo-stagger-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#175C3E]">Hybrid Study</span>
                <span className="rounded-full bg-[#E8F4EE] px-3 py-1 text-[11px] font-semibold text-[#175C3E]">
                  D1 Mirror
                </span>
              </div>
              <div className="my-7 flex justify-center">
                <MarkKapkapRisingIsland />
              </div>
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#111820]">
                  Kapkap Rising Island
                </h3>
                <p className="mt-1.5 text-xs font-medium text-[#4E5D6C]">
                  Compass crown · slightly dense at 16px
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-7 demo-fade-up demo-stagger-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#946208]">Geometric Study</span>
                <span className="rounded-full bg-[#FBF5E6] px-3 py-1 text-[11px] font-semibold text-[#946208]">
                  D1 Mirror
                </span>
              </div>
              <div className="my-7 flex justify-center">
                <MarkFacetedLagoon />
              </div>
              <div>
                <h3 className="font-serif-display text-2xl font-bold text-[#111820]">
                  Faceted Lagoon
                </h3>
                <p className="mt-1.5 text-xs font-medium text-[#4E5D6C]">
                  Crystal facets · reads slightly nautical
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Stage 2 — Final Selected Mark: Archipelago Crest Anatomy */}
        {stageIdx === 2 && (
          <div className="w-full grid items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative flex flex-col items-center justify-center rounded-3xl border-2 border-[#0F4477] bg-white p-8 shadow-md demo-scale-in">
              <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-[#E8F4EE] px-3.5 py-1 text-xs font-semibold text-[#175C3E]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Selected Live Mark</span>
              </span>

              {/* Architectural Construction Grid */}
              <div className="relative my-4 flex items-center justify-center">
                <svg
                  viewBox="0 0 240 240"
                  className="h-56 w-56 sm:h-64 sm:w-64"
                  role="img"
                  aria-label="Archipelago Crest geometric construction"
                >
                  <circle cx="120" cy="120" r="106" fill="none" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="5 5" />
                  <line x1="120" y1="8" x2="120" y2="232" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="4 4" />
                  <line x1="12" y1="148" x2="228" y2="148" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="4 4" />
                  <g transform="translate(24, 24) scale(4)">
                    <circle cx="24" cy="10.6" r="4.8" fill="#D49A22" />
                    <path
                      d="M 24 18.6 C 27.2 22.4, 30.6 26.2, 33.4 29.6 L 14.6 29.6 C 17.4 26.2, 20.8 22.4, 24 18.6 Z"
                      fill="#175C3E"
                    />
                    <path
                      d="M 9.6 22.2 C 7.0 24.8, 4.8 27.2, 3.2 29.6 L 12.2 29.6 C 11.4 27.0, 10.6 24.4, 9.6 22.2 Z"
                      fill="#175C3E"
                    />
                    <path
                      d="M 38.4 22.2 C 41.0 24.8, 43.2 27.2, 44.8 29.6 L 35.8 29.6 C 36.6 27.0, 37.4 24.4, 38.4 22.2 Z"
                      fill="#175C3E"
                    />
                    <path
                      d="M 4.4 32.4 Q 24 36.8, 43.6 32.4 L 41.2 36.4 Q 24 40.4, 6.8 36.4 Z"
                      fill="#0F4477"
                    />
                    <path
                      d="M 11.6 39.2 Q 24 42.6, 36.4 39.2 L 32.8 42.6 Q 24 45.4, 15.2 42.6 Z"
                      fill="#0F4477"
                    />
                  </g>
                </svg>
              </div>
              <p className="font-serif-display text-2xl font-bold text-[#111820]">
                Archipelago Crest
              </p>
            </div>

            <div className="grid gap-4">
              <div className="flex items-center gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-5 demo-fade-up demo-stagger-1">
                <span className="h-10 w-10 shrink-0 rounded-xl bg-[#D49A22]" aria-hidden="true" />
                <div>
                  <p className="font-serif-display text-xl font-bold text-[#111820]">Rising Sun Circle</p>
                  <p className="text-xs font-medium text-[#4E5D6C]">Sun Gold · human dignity &amp; local leadership</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-5 demo-fade-up demo-stagger-2">
                <span className="h-10 w-10 shrink-0 rounded-xl bg-[#175C3E]" aria-hidden="true" />
                <div>
                  <p className="font-serif-display text-xl font-bold text-[#111820]">Three Emerald Peaks</p>
                  <p className="text-xs font-medium text-[#4E5D6C]">Island chain &amp; SRCA&rsquo;s 3 focus pillars</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-[#E2E8EE] bg-white p-5 demo-fade-up demo-stagger-3">
                <span className="h-10 w-10 shrink-0 rounded-xl bg-[#0F4477]" aria-hidden="true" />
                <div>
                  <p className="font-serif-display text-xl font-bold text-[#111820]">Layered Pacific Swells</p>
                  <p className="text-xs font-medium text-[#4E5D6C]">Ocean Blue · uniting distant islands</p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-5 demo-fade-up demo-stagger-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#CBD5E1] bg-white text-xs font-bold text-[#111820] tabular-nums">
                  2.6px
                </span>
                <div>
                  <p className="font-serif-display text-xl font-bold text-[#111820]">Open Sea Channels</p>
                  <p className="text-xs font-medium text-[#4E5D6C]">Zero blur in 1-color ink &amp; 16px favicons</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stage 3 — Color Lockup, 1-Color Print & Scale Stress Test */}
        {stageIdx === 3 && (
          <div className="w-full grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-4 demo-fade-up">
              <div className="flex items-center justify-between rounded-3xl border border-[#E2E8EE] bg-white px-7 py-6">
                <SrcaLogo variant="full" tone="color" mark="island" className="h-12 w-auto" />
                <span className="text-xs font-semibold text-[#0F4477]">Full Color</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl border border-[#E2E8EE] bg-white p-6">
                  <SrcaLogo variant="full" tone="black" mark="island" className="h-10 w-auto" />
                  <p className="mt-4 text-xs font-semibold text-[#4E5D6C]">
                    One-Color Black · Local Printers
                  </p>
                </div>

                <div className="rounded-3xl bg-[#0F4477] p-6">
                  <SrcaLogo variant="full" tone="white" mark="island" className="h-10 w-auto" />
                  <p className="mt-4 text-xs font-semibold text-[#DCE8F5]">
                    One-Color White · Dark Headers
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-[#E2E8EE] bg-white p-7 demo-fade-up demo-stagger-1">
              <div>
                <p className="text-xs font-semibold text-[#0F4477]">Scale Legibility Test</p>
                <div className="mt-6 flex items-end justify-between gap-4 border-b border-[#E2E8EE] pb-7">
                  <div className="flex flex-col items-center gap-2">
                    <SrcaLogo variant="icon" tone="color" mark="island" className="h-16 w-16" />
                    <span className="text-[11px] font-semibold text-[#4E5D6C] tabular-nums">64px</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <SrcaLogo variant="icon" tone="color" mark="island" className="h-8 w-8" />
                    <span className="text-[11px] font-semibold text-[#4E5D6C] tabular-nums">32px</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <SrcaLogo variant="icon" tone="color" mark="island" className="h-4 w-4" />
                    <span className="text-[11px] font-semibold text-[#4E5D6C] tabular-nums">16px</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <SrcaLogo variant="icon" tone="black" mark="island" className="h-4 w-4" />
                    <span className="text-[11px] font-semibold text-[#4E5D6C] tabular-nums">16px Ink</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2.5 text-center text-[11px] font-semibold">
                <div className="rounded-xl bg-[#0F4477] py-2.5 text-white">#0F4477</div>
                <div className="rounded-xl bg-[#175C3E] py-2.5 text-white">#175C3E</div>
                <div className="rounded-xl bg-[#D49A22] py-2.5 text-[#111820]">#D49A22</div>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
