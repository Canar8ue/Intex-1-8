import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Link2, Mail, Share2, X } from "lucide-react";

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
    description: "Share with your professional network",
    href: `https://www.linkedin.com/sharing/share-offsite/?url=${ENCODED_URL}`,
    external: true
  },
  {
    label: "X",
    description: "Post a quick update",
    href: `https://x.com/intent/post?text=${ENCODED_TEXT}&url=${ENCODED_URL}`,
    external: true
  },
  {
    label: "Facebook",
    description: "Share with friends and community groups",
    href: `https://www.facebook.com/sharer/sharer.php?u=${ENCODED_URL}`,
    external: true
  },
  {
    label: "Email",
    description: "Send a direct note to a friend or donor",
    href: `mailto:?subject=${encodeURIComponent(
      "Solomon Rise & Care Association"
    )}&body=${encodeURIComponent(
      `See how Solomon Rise & Care Association supports families in the Solomon Islands: ${SHARE_URL}`
    )}`,
    external: false
  }
];

function useCopyShareLink() {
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

  return { copied, handleCopy };
}

/**
 * Compact "Spread the Message" button that opens an accessible dialog
 * listing all share channels (copy link, LinkedIn, X, Facebook, Email).
 */
export function SpreadMessageButton() {
  const [open, setOpen] = useState(false);
  const { copied, handleCopy } = useCopyShareLink();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#B9CDE1] bg-white px-6 py-3 text-sm font-medium text-[#111820] hover:bg-[#F7F9FB] transition-colors cursor-pointer"
      >
        <Share2 className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
        <span>Spread the Message</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111820]/45 p-4 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="spread-message-title"
            className="w-full max-w-md rounded-2xl border border-[#D2E0EE] bg-white p-6 text-left shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#0F4477]">
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>No budget? Help for free</span>
                </p>
                <h3
                  id="spread-message-title"
                  className="mt-1.5 font-serif-display text-2xl font-bold text-[#111820]"
                >
                  Spread the Message
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close share options"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8EE] text-[#4E5D6C] hover:bg-[#F7F9FB] hover:text-[#111820] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-sm text-[#4E5D6C]">
              Choose how you&apos;d like to share SRCA&apos;s work with friends, donors, or student teams.
            </p>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border border-[#D2E0EE] bg-[#E8F0F8]/70 px-4 py-3 text-left transition-colors hover:bg-[#E8F0F8] cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0F4477] text-white">
                    {copied ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Link2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-[#111820]">
                      {copied ? "Link copied!" : "Copy link"}
                    </span>
                    <span className="block text-xs text-[#4E5D6C]">solomonriseandcare.com</span>
                  </span>
                </span>
                <span className="text-xs font-bold text-[#0F4477]">
                  {copied ? "Copied" : "Copy"}
                </span>
              </button>

              {SHARE_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border border-[#E2E8EE] bg-white px-4 py-3 transition-colors hover:border-[#B9CDE1] hover:bg-[#F7F9FB]"
                >
                  <span className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F9FB] text-[#111820]">
                      {item.label === "Email" ? (
                        <Mail className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
                      ) : (
                        <Share2 className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
                      )}
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-[#111820]">{item.label}</span>
                      <span className="block text-xs text-[#4E5D6C]">{item.description}</span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#4E5D6C]" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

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
  const { copied, handleCopy } = useCopyShareLink();

  const innerContent = (
    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
      <div className="max-w-xl">
        {eyebrow && (
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#136F4A]">
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
        )}
        <h2
          className={`${eyebrow ? "mt-2" : ""} font-serif-display text-2xl font-bold tracking-tight text-[#0E2A47] sm:text-3xl`}
        >
          {heading}
        </h2>
        {(lead || body) && (
          <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-[#526273]">
            {lead && <strong className="font-semibold text-[#0E2A47]">{lead}</strong>}
            {lead && body ? " " : ""}
            {body}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0D4F8B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#093B6A] transition-colors cursor-pointer"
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
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E3E7EC] bg-white px-4 py-2.5 text-sm font-medium text-[#0E2A47] hover:bg-[#F8F4E8] hover:border-[#CFD6DF] transition-colors"
          >
            {item.label === "Email" && (
              <Mail className="h-3.5 w-3.5 text-[#0D4F8B]" aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    </div>
  );

  if (variant === "card") {
    return (
      <section className="rounded-xl border border-[#E3E7EC] bg-white p-6 sm:p-8 shadow-2xs">
        {innerContent}
      </section>
    );
  }

  return (
    <section className="border-y border-[#E3E7EC] bg-[#E8F2FC]/65 py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">{innerContent}</div>
    </section>
  );
}
