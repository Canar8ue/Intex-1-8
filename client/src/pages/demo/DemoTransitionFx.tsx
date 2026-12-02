import type { DemoTransitionEffect } from "./DemoSlides";

/**
 * 9 clean, story-matched web-native slide transition accents — every single one
 * plays cleanly in reverse when navigating backward (`direction === "backward"`).
 * Strictly GPU-composited (transform, opacity, stroke-dashoffset) and pointer-events-none.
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
  if (seq === 0) {
    return null;
  }

  const isBwd = direction === "backward";

  return (
    <div
      key={`${seq}-${effect}-${direction}`}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* 1. Wantok Breath Ripples — blooms outward forward, draws inward backward */}
      {effect === "ripples" && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className={`demo-fx-ripple demo-fx-ripple-1 ${isBwd ? "demo-fx-ripple-bwd" : ""}`}
          />
          <span
            className={`demo-fx-ripple demo-fx-ripple-2 ${isBwd ? "demo-fx-ripple-bwd" : ""}`}
          />
          <span
            className={`demo-fx-ripple demo-fx-ripple-3 ${isBwd ? "demo-fx-ripple-bwd" : ""}`}
          />
        </div>
      )}

      {/* 2. Pacific Ocean Swells — sweeps right-to-left forward, left-to-right backward */}
      {effect === "waves" && (
        <div className={`absolute inset-0 ${isBwd ? "scale-x-[-1]" : ""}`}>
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className={`demo-fx-wave ${isBwd ? "demo-fx-wave-bwd-1" : "demo-fx-wave-1"} absolute inset-y-0 left-[-35%] h-full w-[170%]`}
          >
            <path
              d="M 180 0 C 310 210, 80 420, 220 640 C 320 790, 190 860, 140 900 L 1280 900 C 1380 680, 1180 450, 1300 220 C 1360 105, 1310 35, 1260 0 Z"
              fill="#0F4477"
              fillOpacity="0.9"
            />
          </svg>
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className={`demo-fx-wave ${isBwd ? "demo-fx-wave-bwd-2" : "demo-fx-wave-2"} absolute inset-y-0 left-[-35%] h-full w-[170%]`}
          >
            <path
              d="M 240 0 C 120 230, 350 470, 190 700 C 110 815, 220 875, 260 900 L 1160 900 C 1070 670, 1270 430, 1130 190 C 1070 90, 1140 30, 1190 0 Z"
              fill="#175C3E"
              fillOpacity="0.84"
            />
          </svg>
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className={`demo-fx-wave ${isBwd ? "demo-fx-wave-bwd-3" : "demo-fx-wave-3"} absolute inset-y-0 left-[-35%] h-full w-[170%]`}
          >
            <path
              d="M 330 0 C 440 240, 230 480, 360 720 C 420 830, 330 880, 290 900 L 820 900 C 920 680, 720 440, 850 200 C 905 95, 845 30, 800 0 Z"
              fill="#071C33"
              fillOpacity="0.94"
            />
            <path
              d="M 330 0 C 440 240, 230 480, 360 720 C 420 830, 330 880, 290 900"
              fill="none"
              stroke="#E5B93C"
              strokeWidth="6"
              strokeOpacity="0.92"
            />
          </svg>
        </div>
      )}

      {/* 3. Equatorial Sunrise Horizon — rises bottom-to-top forward, sets top-to-bottom backward */}
      {effect === "sunrise" && (
        <div className="absolute inset-0">
          <div
            className={`demo-fx-sunrise-glow ${isBwd ? "demo-fx-sunrise-glow-bwd" : ""} absolute inset-x-[-20%] bottom-[-45vh] h-[95vh] rounded-t-full bg-gradient-to-t from-[#D49A22]/85 via-[#E5B93C]/55 to-transparent`}
          />
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className={`demo-fx-sunrise-arc ${isBwd ? "demo-fx-sunrise-arc-bwd" : ""} absolute inset-0 h-full w-full`}
          >
            <path
              d="M -120 920 Q 720 260 1560 920"
              fill="none"
              stroke="#E5B93C"
              strokeWidth="5"
              strokeOpacity="0.9"
            />
            <path
              d="M -120 960 Q 720 350 1560 960"
              fill="none"
              stroke="#0F4477"
              strokeWidth="3"
              strokeOpacity="0.55"
            />
          </svg>
        </div>
      )}

      {/* 4. Before/After Split-Blade Shutter — sweeps left-to-right forward, right-to-left backward */}
      {effect === "split-wipe" && (
        <div
          className={`demo-fx-blade absolute inset-y-0 left-0 flex items-center ${
            isBwd ? "demo-fx-blade-bwd" : "demo-fx-blade-fwd"
          }`}
        >
          <div className="relative h-full w-[3px] -translate-x-1/2 bg-gradient-to-b from-[#0F4477] via-[#E5B93C] to-[#175C3E] shadow-[0_0_26px_rgba(229,185,60,0.75)]">
            <div className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#E5B93C] bg-[#0F4477] shadow-xl">
              <span className="flex items-center gap-1 text-white">
                <span className="h-2.5 w-0.5 rounded-full bg-white/85" />
                <span className="h-3.5 w-0.5 rounded-full bg-[#E5B93C]" />
                <span className="h-2.5 w-0.5 rounded-full bg-white/85" />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 5. Woven Pandanus Louvers — drops top-to-bottom L->R forward, rises bottom-to-top R->L backward */}
      {effect === "louvers" && (
        <div className="absolute inset-0 grid grid-cols-5">
          {[
            "bg-[#0F4477]/90",
            "bg-[#175C3E]/88",
            "bg-[#0A2540]/92",
            "bg-[#D49A22]/88",
            "bg-[#0F4477]/88"
          ].map((bg, i) => {
            const delayMs = isBwd ? (4 - i) * 48 : i * 48;
            return (
              <div
                key={i}
                className={`demo-fx-louver ${isBwd ? "demo-fx-louver-bwd" : ""} h-full w-full ${bg}`}
                style={{ animationDelay: `${delayMs}ms` }}
              />
            );
          })}
        </div>
      )}

      {/* 6. Handover Switchover Bridge — arcs sweep L->R forward, R->L backward */}
      {effect === "handover-bridge" && (
        <div className={`absolute inset-0 flex items-center justify-center ${isBwd ? "scale-x-[-1]" : ""}`}>
          <svg
            viewBox="0 0 1440 600"
            preserveAspectRatio="none"
            className="h-[72vh] w-full"
          >
            <path
              d="M -60 440 C 340 440, 480 140, 720 300 C 960 460, 1100 160, 1500 160"
              fill="none"
              stroke="#0F4477"
              strokeWidth="4.5"
              strokeLinecap="round"
              className="demo-fx-bridge-arc-1"
            />
            <path
              d="M -60 190 C 320 190, 480 460, 720 300 C 960 140, 1120 420, 1500 420"
              fill="none"
              stroke="#175C3E"
              strokeWidth="4"
              strokeLinecap="round"
              className="demo-fx-bridge-arc-2"
            />
            <circle
              cx="720"
              cy="300"
              r="22"
              fill="#E5B93C"
              className="demo-fx-bridge-node"
            />
          </svg>
        </div>
      )}

      {/* 7. 3D Portal Unfold — clean stage-only transition with no center line overlay */}

      {/* 9. Golden Dawn Curtain — sweeps bottom-to-top forward, top-to-bottom backward */}
      {effect === "dawn-curtain" && (
        <div className="absolute inset-0">
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className={`demo-fx-dawn-layer ${isBwd ? "demo-fx-dawn-bwd-1" : "demo-fx-dawn-1"} absolute inset-x-0 top-[-35%] h-[170%] w-full`}
          >
            <path
              d="M 0 180 Q 360 90 720 150 T 1440 130 L 1440 760 Q 1080 690 720 750 T 0 720 Z"
              fill="#071C33"
              fillOpacity="0.94"
            />
            <path
              d="M 0 180 Q 360 90 720 150 T 1440 130"
              fill="none"
              stroke="#E5B93C"
              strokeWidth="6"
              strokeOpacity="0.92"
            />
          </svg>
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className={`demo-fx-dawn-layer ${isBwd ? "demo-fx-dawn-bwd-2" : "demo-fx-dawn-2"} absolute inset-x-0 top-[-35%] h-[170%] w-full`}
          >
            <path
              d="M 0 260 Q 420 180 840 240 T 1440 210 L 1440 660 Q 1020 730 600 660 T 0 690 Z"
              fill="#D49A22"
              fillOpacity="0.32"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
