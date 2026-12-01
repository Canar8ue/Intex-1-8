interface SrcaLogoProps {
  variant?: "full" | "icon";
  tone?: "color" | "black" | "white";
  className?: string;
}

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
  const boxFill = tone === "color" ? "#FFFFFF" : "none";
  const boxStroke = tone === "color" ? "#D8E2EC" : ink;

  const icon = (
    <>
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="10"
        fill={boxFill}
        stroke={boxStroke}
        strokeWidth={tone === "color" ? 1.5 : 2}
      />
      <circle cx="24" cy="23.5" r="7.2" fill={gold} />
      <path
        d="M10 31.5 C15 27.5, 21 27.5, 24 29.5 C27 31.5, 33 31.5, 38 27.5"
        fill="none"
        stroke={oceanBlue}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M12 37.5 C16.5 34.5, 21.5 34.5, 24 36 C26.5 37.5, 31.5 37.5, 36 34.5"
        fill="none"
        stroke={emerald}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <line x1="24" y1="8.5" x2="24" y2="12" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="13.5" y1="13" x2="16" y2="15.5" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="34.5" y1="13" x2="32" y2="15.5" stroke={gold} strokeWidth="2.2" strokeLinecap="round" />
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
