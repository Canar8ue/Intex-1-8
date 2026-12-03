import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { isDemoIframePreview } from "../../lib/demoWalkthroughBridge";

function hasGlobalPrivacyControl(): boolean {
  if (typeof navigator === "undefined") return false;
  return Boolean(
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
  );
}

export function CookieConsentBanner() {
  const gpcActive = hasGlobalPrivacyControl();
  const [choice, setChoice] = useState<string | null>(() => {
    if (isDemoIframePreview() || gpcActive) return "essential";
    try {
      if (typeof document !== "undefined") {
        const match = document.cookie.match(/(?:^|;\s*)srca_cookie_consent=([^;]+)/);
        if (match?.[1]) return decodeURIComponent(match[1]);
      }
      return window.localStorage.getItem("srca_cookie_consent");
    } catch {
      return null;
    }
  });

  // Automatically honor U.S. Global Privacy Control (GPC) browser opt-out signals
  useEffect(() => {
    if (!gpcActive || isDemoIframePreview()) return;
    try {
      window.localStorage.setItem("srca_cookie_consent", "essential");
    } catch {
      // Ignore storage restrictions
    }
    fetch("/api/preferences/cookies", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choice: "essential" })
    }).catch(() => undefined);
  }, [gpcActive]);

  if (choice) return null;

  const save = (value: "accepted" | "essential") => {
    try {
      window.localStorage.setItem("srca_cookie_consent", value);
    } catch {
      // Ignore storage errors in restricted environments
    }
    setChoice(value);
    fetch("/api/preferences/cookies", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choice: value })
    }).catch(() => undefined);
  };

  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 z-40 max-w-xs rounded-xl border border-[#E3E7EC] bg-white/95 backdrop-blur-sm p-3.5 shadow-md"
    >
      <p className="text-xs leading-relaxed text-[#526273]">
        Essential cookies support security and saved preferences. We do not sell data or run ad
        trackers.{" "}
        <Link to="/privacy" className="font-semibold text-[#0D4F8B] underline">
          Privacy Policy
        </Link>{" "}
        ·{" "}
        <Link to="/accessibility" className="font-semibold text-[#0D4F8B] underline">
          Accessibility
        </Link>
      </p>
      <div className="mt-2.5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => save("essential")}
          className="min-h-[40px] rounded-full border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0E2A47] hover:bg-[#F8F4E8] cursor-pointer"
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => save("accepted")}
          className="min-h-[40px] rounded-full bg-[#0D4F8B] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#093B6A] cursor-pointer"
        >
          Accept
        </button>
      </div>
    </aside>
  );
}
