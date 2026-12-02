import type { ReactNode } from "react";
import { HeroWaveDivider, PacificWeaveTexture } from "../ui/MotionPrimitives";

export type InteriorHeroTone = "lagoon" | "emerald" | "sun" | "terracotta" | "navy";

interface InteriorHeroProps {
  tone: InteriorHeroTone;
  eyebrow?: string;
  title: string;
  summary: ReactNode;
  photoSrc?: string;
  photoAlt?: string;
  children?: ReactNode;
}

const TONE_MAP: Record<
  InteriorHeroTone,
  {
    bgClass: string;
    textClass: string;
    mutedClass: string;
    eyebrowClass: string;
    patternClass: string;
    waveAccent: string;
  }
> = {
  lagoon: {
    bgClass: "bg-gradient-to-br from-[#083868] via-[#0D4F8B] to-[#1262A8]",
    textClass: "text-white",
    mutedClass: "text-white/90",
    eyebrowClass: "text-[#F5C423]",
    patternClass: "text-[#6BC5F8]/22",
    waveAccent: "#136F4A"
  },
  emerald: {
    bgClass: "bg-gradient-to-br from-[#0C4F34] via-[#136F4A] to-[#188559]",
    textClass: "text-white",
    mutedClass: "text-white/90",
    eyebrowClass: "text-[#F5C423]",
    patternClass: "text-[#A7E8C5]/22",
    waveAccent: "#0D4F8B"
  },
  sun: {
    bgClass: "bg-gradient-to-br from-[#EEB810] via-[#F5C423] to-[#FAD34D]",
    textClass: "text-[#0E2A47]",
    mutedClass: "text-[#1E354D]",
    eyebrowClass: "text-[#0E2A47]",
    patternClass: "text-[#7A4E00]/16",
    waveAccent: "#0D4F8B"
  },
  terracotta: {
    bgClass: "bg-gradient-to-br from-[#8E2A1B] via-[#B83B28] to-[#CE4934]",
    textClass: "text-white",
    mutedClass: "text-white/92",
    eyebrowClass: "text-[#F5C423]",
    patternClass: "text-[#FAD0C8]/22",
    waveAccent: "#136F4A"
  },
  navy: {
    bgClass: "bg-gradient-to-br from-[#091D33] via-[#0E2A47] to-[#163B61]",
    textClass: "text-white",
    mutedClass: "text-white/88",
    eyebrowClass: "text-[#F5C423]",
    patternClass: "text-[#6BC5F8]/20",
    waveAccent: "#136F4A"
  }
};

/**
 * Bright, culturally grounded interior split-blend hero transitioning
 * smoothly into the Warm Sand (#F8F4E8) content canvas.
 */
export function InteriorHero({
  tone,
  eyebrow,
  title,
  summary,
  photoSrc,
  photoAlt = "",
  children
}: InteriorHeroProps) {
  const t = TONE_MAP[tone];

  return (
    <section className={`relative overflow-hidden ${t.bgClass}`}>
      {/* Subtle repeatable woven pandanus-diamond texture fading softly from left */}
      <PacificWeaveTexture
        fade="left"
        className={`pointer-events-none absolute inset-0 z-[1] ${t.patternClass}`}
      />

      {/* Right-aligned seamlessly masked photography on wider screens */}
      {photoSrc && (
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-[2] hidden md:block w-[56%] lg:w-[58%] overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.08) 12%, rgba(0,0,0,0.52) 30%, rgba(0,0,0,0.92) 52%, #000 72%)",
            WebkitMaskImage:
              "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.08) 12%, rgba(0,0,0,0.52) 30%, rgba(0,0,0,0.92) 52%, #000 72%)"
          }}
        >
          <img
            src={photoSrc}
            alt={photoAlt}
            width={1200}
            height={750}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 pt-12 pb-16 sm:px-8 sm:pt-14 sm:pb-20 lg:px-14 lg:pt-16 lg:pb-24">
        <div className="max-w-2xl">
          {eyebrow && (
            <p className={`srca-eyebrow ${t.eyebrowClass}`}>
              <span>{eyebrow}</span>
            </p>
          )}
          <h1
            className={`mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.15rem] leading-[1.08] ${t.textClass}`}
          >
            {title}
          </h1>
          <p className={`mt-4 max-w-xl text-base sm:text-lg leading-relaxed ${t.mutedClass}`}>
            {summary}
          </p>
          {children && <div className="mt-6">{children}</div>}
        </div>
      </div>

      <HeroWaveDivider accentColor={t.waveAccent} />
    </section>
  );
}
