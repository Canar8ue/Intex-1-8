import type { ReactNode } from "react";

export type InteriorHeroTone = "lagoon" | "emerald" | "sun" | "terracotta" | "navy";

interface InteriorHeroProps {
  tone?: InteriorHeroTone;
  eyebrow?: string;
  title: string;
  summary?: ReactNode;
  maxWidth?: "7xl" | "6xl" | "5xl" | "4xl";
  align?: "left" | "center";
  icon?: ReactNode;
  children?: ReactNode;
}

const EYEBROW_TONE: Record<InteriorHeroTone, string> = {
  lagoon: "text-[#0D4F8B]",
  emerald: "text-[#136F4A]",
  sun: "text-[#8A5A00]",
  terracotta: "text-[#B83B28]",
  navy: "text-[#0D4F8B]"
};

const WIDTH_CLASS: Record<NonNullable<InteriorHeroProps["maxWidth"]>, string> = {
  "7xl": "max-w-7xl px-6 lg:px-8",
  "6xl": "max-w-6xl px-6 lg:px-8",
  "5xl": "max-w-5xl px-6 lg:px-8",
  "4xl": "max-w-4xl px-6 lg:px-8"
};

/**
 * Clean, airy editorial header for interior public pages (only Home keeps a full photo hero).
 */
export function InteriorHero({
  tone = "navy",
  eyebrow,
  title,
  summary,
  maxWidth = "6xl",
  align = "center",
  icon,
  children
}: InteriorHeroProps) {
  const isCentered = align === "center";

  return (
    <header className="border-b border-[#E3E7EC] bg-white">
      <div
        className={`mx-auto ${WIDTH_CLASS[maxWidth]} pt-12 pb-10 sm:pt-16 sm:pb-12 ${
          isCentered ? "text-center" : "text-left"
        }`}
      >
        {icon ? (
          <div className={`flex items-start gap-3.5 ${isCentered ? "justify-center" : ""}`}>
            <span className="mt-1 shrink-0 text-[#0D4F8B]" aria-hidden="true">
              {icon}
            </span>
            <div>
              {eyebrow && (
                <p
                  className={`text-xs font-semibold uppercase tracking-[0.2em] ${EYEBROW_TONE[tone]}`}
                >
                  {eyebrow}
                </p>
              )}
              <h1 className="mt-1.5 font-serif-display text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl lg:text-5xl leading-[1.1]">
                {title}
              </h1>
            </div>
          </div>
        ) : (
          <>
            {eyebrow && (
              <p
                className={`text-xs font-semibold uppercase tracking-[0.2em] ${EYEBROW_TONE[tone]}`}
              >
                {eyebrow}
              </p>
            )}
            <h1 className="mt-2.5 font-serif-display text-3xl font-bold tracking-tight text-[#0E2A47] sm:text-4xl lg:text-5xl leading-[1.1]">
              {title}
            </h1>
          </>
        )}

        {summary && (
          <div
            className={`mt-4 text-base sm:text-lg leading-relaxed text-[#526273] ${
              isCentered ? "mx-auto max-w-2xl" : "max-w-2xl"
            }`}
          >
            {summary}
          </div>
        )}

        {children && (
          <div className={`mt-7 ${isCentered ? "flex justify-center" : ""}`}>{children}</div>
        )}
      </div>
    </header>
  );
}
