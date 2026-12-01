export type SrcaLogoMark = "island" | "kapkap";

export const DEFAULT_MARK: SrcaLogoMark = "kapkap";

interface SrcaLogoProps {
  variant?: "full" | "icon";
  tone?: "color" | "black" | "white";
  mark?: SrcaLogoMark;
  className?: string;
}

// Preserved D4 Kapkap Wayfinder paths (kept intact for 1-line switch or ?logo=kapkap preview)
const CARDINAL_ARM = "M 24 2 L 29.6 11.4 L 24 17.6 L 18.4 11.4 Z";
const DIAGONAL_FACET = "M 39.4 8.6 L 37.6 15.6 L 28.8 19.2 L 32.4 10.4 Z";
const CENTER_CORE = "M 24 19.6 L 28.4 24 L 24 28.4 L 19.6 24 Z";

// Bilateral D1 Archipelago Crest paths (left-to-right mirror symmetrical around x = 24)
const ISLAND_DAWN = "M 24 4.5 L 28.5 10.2 L 24 15.9 L 19.5 10.2 Z";
const ISLAND_MAIN_PEAK =
  "M 24 18.6 C 27.2 22.4, 30.6 26.2, 33.4 29.6 L 14.6 29.6 C 17.4 26.2, 20.8 22.4, 24 18.6 Z";
const ISLAND_LEFT_ISLET =
  "M 9.6 22.2 C 7.0 24.8, 4.8 27.2, 3.2 29.6 L 12.2 29.6 C 11.4 27.0, 10.6 24.4, 9.6 22.2 Z";
const ISLAND_RIGHT_ISLET =
  "M 38.4 22.2 C 41.0 24.8, 43.2 27.2, 44.8 29.6 L 35.8 29.6 C 36.6 27.0, 37.4 24.4, 38.4 22.2 Z";
const ISLAND_UPPER_SWELL = "M 4.4 32.4 Q 24 36.8, 43.6 32.4 L 41.2 36.4 Q 24 40.4, 6.8 36.4 Z";
const ISLAND_LOWER_KEEL = "M 11.6 39.2 Q 24 42.6, 36.4 39.2 L 32.8 42.6 Q 24 45.4, 15.2 42.6 Z";

function resolveActiveMark(explicit?: SrcaLogoMark): SrcaLogoMark {
  if (explicit) return explicit;
  if (typeof window !== "undefined") {
    try {
      const param = new URLSearchParams(window.location.search).get("logo");
      if (param === "kapkap" || param === "island") {
        return param;
      }
    } catch {
      // Ignore malformed location state
    }
  }
  return DEFAULT_MARK;
}

export function SrcaLogo({
  variant = "full",
  tone = "color",
  mark,
  className = "h-9 w-auto"
}: SrcaLogoProps) {
  const activeMark = resolveActiveMark(mark);
  const oceanBlue = tone === "color" ? "#0F4477" : tone === "white" ? "#FFFFFF" : "#111820";
  const emerald = tone === "color" ? "#175C3E" : tone === "white" ? "#FFFFFF" : "#111820";
  const gold = tone === "color" ? "#D49A22" : tone === "white" ? "#FFFFFF" : "#111820";
  const ink = tone === "white" ? "#FFFFFF" : "#111820";
  const muted = tone === "white" ? "#D6E2EE" : "#4E5D6C";

  const icon =
    activeMark === "kapkap" ? (
      <>
        {[0, 90, 180, 270].map((deg) => (
          <path
            key={`arm-${deg}`}
            d={CARDINAL_ARM}
            fill={oceanBlue}
            transform={deg === 0 ? undefined : `rotate(${deg} 24 24)`}
          />
        ))}
        {[0, 90, 180, 270].map((deg) => (
          <path
            key={`facet-${deg}`}
            d={DIAGONAL_FACET}
            fill={emerald}
            transform={deg === 0 ? undefined : `rotate(${deg} 24 24)`}
          />
        ))}
        <path d={CENTER_CORE} fill={gold} />
      </>
    ) : (
      <>
        <path d={ISLAND_DAWN} fill={gold} />
        <path d={ISLAND_MAIN_PEAK} fill={emerald} />
        <path d={ISLAND_LEFT_ISLET} fill={emerald} />
        <path d={ISLAND_RIGHT_ISLET} fill={emerald} />
        <path d={ISLAND_UPPER_SWELL} fill={oceanBlue} />
        <path d={ISLAND_LOWER_KEEL} fill={oceanBlue} />
      </>
    );

  if (variant === "icon") {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        className={className}
        role="img"
        aria-label="Solomon Rise and Care mark"
      >
        {icon}
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 264 48"
      className={className}
      role="img"
      aria-label="Solomon Rise and Care Association"
    >
      {icon}
      <text
        x="60"
        y="22"
        fontFamily="var(--font-serif)"
        fontSize="17"
        fontWeight="700"
        fill={ink}
      >
        Solomon Rise &amp; Care
      </text>
      <text
        x="60"
        y="38"
        fontFamily="var(--font-sans)"
        fontSize="10.5"
        fontWeight="500"
        letterSpacing="0.06em"
        fill={muted}
      >
        SOLOMON ISLANDS
      </text>
    </svg>
  );
}
