import type { DemoTransitionEffect } from "./DemoSlides";

/**
 * Web-native visual transition accents that bridge chapter changes between slides.
 * Strictly GPU-composited (transform + opacity) and non-interactive (pointer-events-none).
 */
export function DemoTransitionFx({
  seq,
  effect,
  direction
}: {
  seq: number;
  effect: DemoTransitionEffect;
  direction: "forward" | "backward";
}) {
  if (seq === 0 || effect === "spatial") {
    return null;
  }

  const isBwd = direction === "backward";

  return (
    <div
      key={`${seq}-${effect}`}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* 1. Wantok Breath Ripples — concentric acoustic rings blooming outward */}
      {effect === "ripples" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="demo-fx-ripple demo-fx-ripple-1" />
          <span className="demo-fx-ripple demo-fx-ripple-2" />
          <span className="demo-fx-ripple demo-fx-ripple-3" />
        </div>
      )}

      {/* 2. Pacific Ocean Swells — 3 layered organic curved SVG wave ribbons */}
      {effect === "waves" && (
        <div className={`absolute inset-0 ${isBwd ? "scale-x-[-1]" : ""}`}>
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="demo-fx-wave demo-fx-wave-1 absolute inset-y-0 left-[-35%] h-full w-[170%]"
          >
            <path
              d="M 180 0 C 310 210, 80 420, 220 640 C 320 790, 190 860, 140 900 L 1280 900 C 1380 680, 1180 450, 1300 220 C 1360 105, 1310 35, 1260 0 Z"
              fill="#0F4477"
              fillOpacity="0.88"
            />
          </svg>
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="demo-fx-wave demo-fx-wave-2 absolute inset-y-0 left-[-35%] h-full w-[170%]"
          >
            <path
              d="M 240 0 C 120 230, 350 470, 190 700 C 110 815, 220 875, 260 900 L 1160 900 C 1070 670, 1270 430, 1130 190 C 1070 90, 1140 30, 1190 0 Z"
              fill="#175C3E"
              fillOpacity="0.82"
            />
          </svg>
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="demo-fx-wave demo-fx-wave-3 absolute inset-y-0 left-[-35%] h-full w-[170%]"
          >
            <path
              d="M 330 0 C 440 240, 230 480, 360 720 C 420 830, 330 880, 290 900 L 820 900 C 920 680, 720 440, 850 200 C 905 95, 845 30, 800 0 Z"
              fill="#071C33"
              fillOpacity="0.92"
            />
            <path
              d="M 330 0 C 440 240, 230 480, 360 720 C 420 830, 330 880, 290 900"
              fill="none"
              stroke="#E5B93C"
              strokeWidth="6"
              strokeOpacity="0.9"
            />
          </svg>
        </div>
      )}

      {/* 3. Architectural Sun & Reticle — brand craft studio pulse */}
      {effect === "crest" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="demo-fx-reticle-h absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-[#D49A22]/75 to-transparent" />
          <div className="demo-fx-reticle-v absolute inset-y-0 w-px bg-gradient-to-b from-transparent via-[#0F4477]/55 to-transparent" />
          <span className="demo-fx-sun-ring" />
        </div>
      )}

      {/* 4. Editorial Sun Gold Hairline Sweep — Swiss magazine cut */}
      {effect === "hairline" && (
        <div
          className={`demo-fx-hairline absolute inset-y-0 w-[3px] bg-gradient-to-b from-transparent via-[#E5B93C] to-transparent shadow-[0_0_24px_rgba(229,185,60,0.85)] ${
            isBwd ? "demo-fx-hairline-bwd" : "demo-fx-hairline-fwd"
          }`}
        />
      )}
    </div>
  );
}
