import { useEffect, useRef, useState } from "react";
import { Check, Link2, Mail, Share2 } from "lucide-react";

interface ShareMessageBandProps {
  variant?: "section" | "card";
  eyebrow?: string;
  heading?: string;
  lead?: string;
  body?: string;
}

const SHARE_URL = "https://solomonriseandcare.com/";
const SHARE_TEXT =
  "Solomon Rise & Care Association supports education, clean water, safe homes, and local jobs in the Solomon Islands.";
const ENCODED_URL = encodeURIComponent(SHARE_URL);
const ENCODED_TEXT = encodeURIComponent(SHARE_TEXT);

const SHARE_LINKS = [
  {
    label: "LinkedIn",
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${ENCODED_URL}`,
    external: true
  },
  {
    label: "X",
    href: `https://x.com/intent/post?text=${ENCODED_TEXT}&url=${ENCODED_URL}`,
    external: true
  },
  {
    label: "Facebook",
    href: `https://www.facebook.com/sharer/sharer.php?u=${ENCODED_URL}`,
    external: true
  },
  {
    label: "Email",
    href: `mailto:?subject=${encodeURIComponent(
      "Solomon Rise & Care Association"
    )}&body=${encodeURIComponent(
      `See how Solomon Rise & Care Association supports families in the Solomon Islands: ${SHARE_URL}`
    )}`,
    external: false
  }
];

/**
 * Compact zero-cost advocacy band allowing visitors to copy SRCA's canonical URL
 * or open native share intents without third-party tracking scripts or cookies.
 */
export function ShareMessageBand({
  variant = "section",
  eyebrow = "Spread the Word",
  heading = "Share Our Message",
  lead = "No budget? Help for free.",
  body = "Share SRCA's work with friends, donors, or student teams."
}: ShareMessageBandProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(SHARE_URL);
      } else {
        const input = document.createElement("input");
        input.value = SHARE_URL;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback safely when clipboard permissions are unavailable
    }
  };

  const innerContent = (
    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
      <div className="max-w-xl">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#175C3E]">
          <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#111820] sm:text-3xl">
          {heading}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#4E5D6C]">
          <strong className="font-semibold text-[#111820]">{lead}</strong>{" "}
          {body}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-full bg-[#0F4477] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Link copied</span>
            </>
          ) : (
            <>
              <Link2 className="h-4 w-4" aria-hidden="true" />
              <span>Copy link</span>
            </>
          )}
        </button>

        {SHARE_LINKS.map((item) => (
          <a
            key={item.label}
            href={item.href}
            target={item.external ? "_blank" : undefined}
            rel={item.external ? "noreferrer" : undefined}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6EF] bg-white px-4 py-2.5 text-sm font-medium text-[#111820] hover:bg-[#F7F9FB] hover:border-[#B9CDE1] transition-colors"
          >
            {item.label === "Email" && <Mail className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />}
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    </div>
  );

  if (variant === "card") {
    return (
      <section className="rounded-2xl border border-[#E2E8EE] bg-[#F7F9FB] p-7 sm:p-8">
        {innerContent}
      </section>
    );
  }

  return (
    <section className="bg-white py-14 border-b border-[#E2E8EE]">
      <div className="mx-auto max-w-7xl 2xl:max-w-[90rem] px-4 sm:px-6 lg:px-8 xl:px-12">{innerContent}</div>
    </section>
  );
}
