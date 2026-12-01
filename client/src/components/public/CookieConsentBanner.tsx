import { useState } from "react";
import { Link } from "react-router-dom";

export function CookieConsentBanner() {
  const [choice, setChoice] = useState<string | null>(() => {
    try {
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
  };

  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed bottom-5 right-5 z-40 max-w-sm rounded-xl border border-[#E2E8EE] bg-white p-4 shadow-lg"
    >
      <p className="text-xs leading-relaxed text-[#4E5D6C]">
        We use essential cookies for staff session security and optional preference storage.{" "}
        <Link to="/privacy" className="font-medium text-[#0F4477] underline">
          Privacy Policy
        </Link>
      </p>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => save("essential")}
          className="rounded-full border border-[#E2E8EE] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111820] hover:bg-[#F7F9FB] cursor-pointer"
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => save("accepted")}
          className="rounded-full bg-[#0F4477] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#0B335A] cursor-pointer"
        >
          Accept
        </button>
      </div>
    </aside>
  );
}
