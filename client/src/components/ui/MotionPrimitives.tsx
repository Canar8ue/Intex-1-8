import { type ReactNode, useEffect, useId, useRef, useState } from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: 0 | 1 | 2 | 3;
}

/**
 * Lightweight scroll-reveal wrapper using IntersectionObserver and pure CSS
 * transform/opacity transitions. Defaults to visible in JSDOM and when
 * prefers-reduced-motion is enabled.
 */
export function Reveal({ children, className = "", delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(
    () => typeof IntersectionObserver === "undefined" || prefersReducedMotion()
  );

  useEffect(() => {
    if (visible) return undefined;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.02, rootMargin: "0px 0px 40px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  const delayClass =
    delay === 1
      ? "srca-delay-1"
      : delay === 2
        ? "srca-delay-2"
        : delay === 3
          ? "srca-delay-3"
          : "";

  return (
    <div
      ref={ref}
      className={`srca-reveal ${delayClass} ${visible ? "is-visible" : ""} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

interface CountUpNumberProps {
  value: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Displays a live numeric metric immediately on initial render (SSR/test safe),
 * then runs a smooth cubic ease-out count-up when scrolled into view in a
 * motion-enabled browser, and smoothly animates subsequent live updates.
 */
export function CountUpNumber({
  value,
  suffix = "",
  durationMs = 1400,
  className = ""
}: CountUpNumberProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [displayValue, setDisplayValue] = useState<number>(value);
  const hasAnimatedOnViewRef = useRef(false);
  const prevValueRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  const runAnimation = (from: number, to: number, duration: number) => {
    if (
      typeof window === "undefined" ||
      typeof window.requestAnimationFrame !== "function" ||
      prefersReducedMotion() ||
      from === to
    ) {
      setDisplayValue(to);
      return;
    }

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * eased);
      setDisplayValue(current);
      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || prefersReducedMotion()) {
      hasAnimatedOnViewRef.current = true;
      return undefined;
    }
    const el = spanRef.current;
    if (!el || hasAnimatedOnViewRef.current) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimatedOnViewRef.current) {
            hasAnimatedOnViewRef.current = true;
            const target = prevValueRef.current;
            const start = Math.round(target * 0.15);
            runAnimation(start, target, durationMs);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [durationMs]);

  useEffect(() => {
    if (prevValueRef.current !== value) {
      const from = prevValueRef.current;
      prevValueRef.current = value;
      if (hasAnimatedOnViewRef.current) {
        runAnimation(from, value, 700);
      } else {
        setDisplayValue(value);
      }
    }
  }, [value]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <span ref={spanRef} className={className}>
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  );
}

/**
 * Subtle original kapkap-inspired geometric compass/lattice corner mark
 * echoing Solomon Islands shell inlay geometry.
 */
export function KapkapCornerAccent({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 2 L19 13 L30 16 L19 19 L16 30 L13 19 L2 16 L13 13 Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M16 9 L23 16 L16 23 L9 16 Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="2.2" fill="currentColor" />
    </svg>
  );
}

/**
 * Smooth upward roll-up counter for live KPI changes without highlight boxes.
 */
export function RollingNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [displayValue, setDisplayValue] = useState(value);
  const [rollTick, setRollTick] = useState(0);
  const prevRef = useRef(value);

  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = value;
    if (value === from) return undefined;

    if (value < from) {
      setDisplayValue(value);
      return undefined;
    }

    if (typeof window === "undefined" || typeof window.requestAnimationFrame !== "function" || prefersReducedMotion()) {
      setDisplayValue(value);
      return undefined;
    }

    const diff = value - from;
    if (diff <= 12) {
      let current = from;
      let timerId = 0;
      const stepNext = () => {
        current += 1;
        setDisplayValue(current);
        setRollTick((t) => t + 1);
        if (current < value) {
          timerId = window.setTimeout(stepNext, 130);
        }
      };
      stepNext();
      return () => {
        if (timerId) window.clearTimeout(timerId);
      };
    }

    setRollTick((t) => t + 1);
    const startTime = performance.now();
    const duration = 720;
    let rafId = 0;
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(from + diff * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };
    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [value]);

  return (
    <span className="inline-block overflow-hidden align-bottom">
      <span key={rollTick} className={rollTick > 0 ? "kpi-roll-up" : "inline-block"}>
        {displayValue.toLocaleString()}
        {suffix}
      </span>
    </span>
  );
}

/**
 * Repeatable Solomon Islands laulau woven pandanus & stepped shell-inlay diamond texture
 * (geometric diamond lattice with zero circles).
 */
export function PacificWeaveTexture({
  className = "pointer-events-none absolute inset-0",
  fade = "left"
}: {
  className?: string;
  fade?: "left" | "edges" | "corner" | "none";
}) {
  const patternId = useId();
  const maskImage =
    fade === "left"
      ? "linear-gradient(102deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.58) 44%, rgba(0,0,0,0.08) 76%, transparent 94%)"
      : fade === "edges"
        ? "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, transparent 28%, transparent 72%, rgba(0,0,0,0.85) 100%)"
        : fade === "corner"
          ? "radial-gradient(circle at 100% 100%, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.35) 48%, transparent 78%)"
          : undefined;

  return (
    <div
      className={className}
      style={
        maskImage
          ? {
              maskImage,
              WebkitMaskImage: maskImage
            }
          : undefined
      }
      aria-hidden="true"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={patternId} width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M0 24 L24 0 L48 24 L24 48 Z" stroke="currentColor" strokeWidth="1.05" fill="none" />
            <path d="M24 9 L39 24 L24 39 L9 24 Z" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.68" fill="none" />
            <path d="M0 0 L10 10 M48 0 L38 10 M0 48 L10 38 M48 48 L38 38" stroke="currentColor" strokeWidth="0.95" strokeOpacity="0.55" />
            <path d="M24 18 L30 24 L24 30 L18 24 Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.7" />
            <path d="M24 0 V5 M24 43 V48 M0 24 H5 M43 24 H48" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

/**
 * Asymmetric coastal wave transitioning cleanly from vibrant hero bands into Warm Sand (#F8F4E8).
 */
export function HeroWaveDivider({
  accentColor = "#136F4A"
}: {
  accentColor?: string;
}) {
  return (
    <div className="pointer-events-none relative w-full overflow-hidden leading-none" aria-hidden="true">
      <svg
        viewBox="0 0 1440 88"
        preserveAspectRatio="none"
        className="block h-12 sm:h-16 lg:h-[76px] w-full"
      >
        <defs>
          <linearGradient id="heroWavePatternFade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0" />
            <stop offset="45%" stopColor={accentColor} stopOpacity="0.16" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.24" />
          </linearGradient>
        </defs>
        <path
          d="M0,48 C280,84 620,12 980,44 C1190,62 1340,34 1440,18 L1440,88 L0,88 Z"
          fill="#F8F4E8"
        />
        <path
          d="M620,42 C820,24 1020,56 1220,38 C1320,28 1390,22 1440,18 L1440,88 L620,88 Z"
          fill="url(#heroWavePatternFade)"
        />
      </svg>
    </div>
  );
}

/**
 * Dual-layered ocean wave divider (Sky Crest #4FB8F0 + Deep Navy #0E2A47) above the footer.
 */
export function FooterDualWave() {
  return (
    <div className="w-full overflow-hidden leading-none" aria-hidden="true">
      <svg
        viewBox="0 0 1440 40"
        preserveAspectRatio="none"
        className="block h-9 w-full"
      >
        <path
          d="M0,22 C360,2 720,36 1080,14 C1260,3 1380,10 1440,18 L1440,40 L0,40 Z"
          fill="#4FB8F0"
        />
        <path
          d="M0,28 C340,10 740,38 1120,18 C1280,10 1380,16 1440,22 L1440,40 L0,40 Z"
          fill="#0E2A47"
        />
      </svg>
    </div>
  );
}
