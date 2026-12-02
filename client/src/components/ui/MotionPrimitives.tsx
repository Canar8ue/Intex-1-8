import { type ReactNode, useEffect, useRef, useState } from "react";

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
