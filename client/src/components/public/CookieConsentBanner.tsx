import { useState } from "react";
import { Link } from "react-router-dom";
import { isDemoIframePreview } from "../../lib/demoWalkthroughBridge";

export function CookieConsentBanner() {
  const [choice, setChoice] = useState<string | null>(() => {
    if (isDemoIframePreview()) return "essential";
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
        Essential cookies support staff security and saved preferences.{" "}
        <Link to="/privacy" className="font-medium text-[#0D4F8B] underline">
          Privacy Policy
        </Link>
      </p>
      <div className="mt-2.5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => save("essential")}
          className="rounded-full border border-[#E3E7EC] bg-white px-3 py-1 text-xs font-medium text-[#0E2A47] hover:bg-[#F8F4E8] cursor-pointer"
        >
          Essential
        </button>
        <button
          type="button"
          onClick={() => save("accepted")}
          className="rounded-full bg-[#0D4F8B] px-3.5 py-1 text-xs font-medium text-white hover:bg-[#093B6A] cursor-pointer"
        >
          Accept
        </button>
      </div>
    </aside>
  );
}
