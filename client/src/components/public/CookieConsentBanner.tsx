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
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-3xl rounded-lg border border-[#DCDFD9] bg-white p-4 shadow-md sm:flex sm:items-center sm:justify-between sm:gap-4"
    >
      <p className="text-sm text-[#141615]">
        We use essential cookies for staff session security and optional preference storage. Read our{" "}
        <Link to="/privacy" className="font-medium text-[#0E5A58] underline">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <button
          type="button"
          onClick={() => save("essential")}
          className="rounded-md border border-[#DCDFD9] bg-white px-3 py-1.5 text-sm font-medium text-[#141615] hover:bg-[#F7F7F5] cursor-pointer"
        >
          Essential only
        </button>
        <button
          type="button"
          onClick={() => save("accepted")}
          className="rounded-md bg-[#0E5A58] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#0A4341] cursor-pointer"
        >
          Accept
        </button>
      </div>
    </aside>
  );
}
