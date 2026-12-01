interface SrcaLogoProps {
  variant?: "full" | "icon";
  tone?: "color" | "black" | "white";
  className?: string;
}

const CARDINAL_ARM = "M 24 2 L 29.6 11.4 L 24 17.6 L 18.4 11.4 Z";
const DIAGONAL_FACET = "M 39.4 8.6 L 37.6 15.6 L 28.8 19.2 L 32.4 10.4 Z";
const CENTER_CORE = "M 24 19.6 L 28.4 24 L 24 28.4 L 19.6 24 Z";

export function SrcaLogo({
  variant = "full",
  tone = "color",
  className = "h-9 w-auto"
}: SrcaLogoProps) {
  const oceanBlue = tone === "color" ? "#0F4477" : tone === "white" ? "#FFFFFF" : "#111820";
  const emerald = tone === "color" ? "#175C3E" : tone === "white" ? "#FFFFFF" : "#111820";
  const gold = tone === "color" ? "#D49A22" : tone === "white" ? "#FFFFFF" : "#111820";
  const ink = tone === "white" ? "#FFFFFF" : "#111820";
  const muted = tone === "white" ? "#D6E2EE" : "#4E5D6C";

  const icon = (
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
