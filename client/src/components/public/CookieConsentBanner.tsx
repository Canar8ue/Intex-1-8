import { useState } from "react";
import { Link } from "react-router-dom";

export function CookieConsentBanner() {
  const [choice, setChoice] = useState<string | null>(() => {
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
      className="fixed bottom-4 left-4 z-40 max-w-xs rounded-xl border border-[#E2E8EE] bg-white/95 backdrop-blur-sm p-3.5 shadow-md"
    >
      <p className="text-xs leading-relaxed text-[#4E5D6C]">
        Essential cookies support staff security and saved preferences.{" "}
        <Link to="/privacy" className="font-medium text-[#0F4477] underline">
          Privacy Policy
        </Link>
      </p>
      <div className="mt-2.5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => save("essential")}
          className="rounded-full border border-[#E2E8EE] bg-white px-3 py-1 text-xs font-medium text-[#111820] hover:bg-[#F7F9FB] cursor-pointer"
        >
          Essential
        </button>
        <button
          type="button"
          onClick={() => save("accepted")}
          className="rounded-full bg-[#0F4477] px-3.5 py-1 text-xs font-medium text-white hover:bg-[#0B335A] cursor-pointer"
        >
          Accept
        </button>
      </div>
    </aside>
  );
}
