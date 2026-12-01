import { useEffect } from "react";
import { Home, MessageSquare, PlusCircle, Wifi, WifiOff } from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { SrcaLogo } from "../components/brand/SrcaLogo";
import { usePrototype } from "../context/PrototypeContext";
import { FIELD_STRINGS } from "../lib/fieldI18n";

export function FieldLayout() {
  const {
    isOfflineMode,
    setIsOfflineMode,
    wifiOnlyPhotos,
    setWifiOnlyPhotos,
    totalKbSynced,
    offlineQueue,
    fieldLang,
    setFieldLang,
  } = usePrototype();

  const { pathname, search } = useLocation();
  const t = FIELD_STRINGS[fieldLang];
  const pendingCount = offlineQueue.length;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA] text-[#0F2C3F]">
      <header className="sticky top-0 z-30 border-b border-[#D5E1EB] bg-white shadow-xs">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <SrcaLogo variant="icon" className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-[#0A5C8A]">{t.brandName}</div>
              <div className="truncate text-[11px] font-medium text-[#4E5D6C]">
                Solomon Rise
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {/* Language Switch: EN | Pijin */}
            <div
              className="flex items-center rounded-full border border-[#CBD8E3] bg-[#F5F7FA] p-0.5"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => setFieldLang("en")}
                className={`min-h-[44px] rounded-full px-3 text-xs font-bold transition ${
                  fieldLang === "en"
                    ? "bg-[#0A5C8A] text-white shadow-xs"
                    : "text-[#354B5E] hover:text-[#0F2C3F]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setFieldLang("pis")}
                className={`min-h-[44px] rounded-full px-3 text-xs font-bold transition ${
                  fieldLang === "pis"
                    ? "bg-[#0A5C8A] text-white shadow-xs"
                    : "text-[#354B5E] hover:text-[#0F2C3F]"
                }`}
              >
                Pijin
              </button>
            </div>

            {/* Online / Offline status toggle */}
            <button
              type="button"
              onClick={() => setIsOfflineMode(!isOfflineMode)}
              title={t.tapOnlineTest}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${
                isOfflineMode
                  ? "border border-[#D9822B] bg-[#FFF4E5] text-[#8A4B08]"
                  : "border border-[#9FD5C1] bg-[#E6F7F0] text-[#0B6649]"
              }`}
            >
              {isOfflineMode ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
              <span>{isOfflineMode ? "Offline" : t.online}</span>
            </button>
          </div>
        </div>

        {/* Plain-language Data Saver bar */}
        <div
          className={`border-t px-3 py-2 text-xs ${
            wifiOnlyPhotos
              ? "border-[#E9C996] bg-[#FFF9ED] text-[#6F440C]"
              : "border-[#E5ECF2] bg-[#F7FAFC] text-[#3B5164]"
          }`}
        >
          <div className="mx-auto flex max-w-lg items-center justify-between gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={wifiOnlyPhotos}
              onClick={() => setWifiOnlyPhotos(!wifiOnlyPhotos)}
              className="flex min-h-[36px] min-w-0 flex-1 items-center gap-2 text-left"
            >
              <span
                className={`inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition ${
                  wifiOnlyPhotos ? "justify-end bg-[#B26B13]" : "justify-start bg-[#B7C7D6]"
                }`}
              >
                <span className="h-4 w-4 rounded-full bg-white shadow-xs" />
              </span>
              <span className="truncate font-semibold">{t.wifiWaitLabel}</span>
            </button>

            <span className="shrink-0 rounded-md bg-white/80 px-2 py-0.5 text-[11px] font-bold text-[#354B5E]">
              {totalKbSynced} KB {t.dataUsedLabel}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 overflow-x-hidden px-4 pb-32 pt-4">
        <Outlet />
      </main>

      {/* Big thumb-friendly bottom navigation */}
      <nav
        aria-label="Field navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#D5E1EB] bg-white/95 backdrop-blur"
      >
        <div className="mx-auto grid max-w-lg grid-cols-3 gap-1 px-2 py-1.5">
          <NavLink
            to="/field"
            end
            className={({ isActive }) =>
              `relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold transition ${
                isActive ? "bg-[#E7F3FA] text-[#0A5C8A]" : "text-[#4E5D6C] hover:bg-[#F3F6F9]"
              }`
            }
          >
            <Home className="h-5 w-5" />
            <span>{t.navHome}</span>
            {pendingCount > 0 && (
              <span className="absolute right-4 top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D97706] px-1 text-[10px] font-bold text-white">
                {pendingCount}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/field/new"
            className={({ isActive }) =>
              `flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold transition ${
                isActive
                  ? "bg-[#0E7C5B] text-white shadow-sm"
                  : "bg-[#E9F7F1] text-[#0E7C5B] hover:bg-[#D8F1E7]"
              }`
            }
          >
            <PlusCircle className="h-5 w-5" />
            <span>{t.navNew}</span>
          </NavLink>

          <NavLink
            to="/field/inbox"
            className={({ isActive }) =>
              `flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold transition ${
                isActive ? "bg-[#E7F3FA] text-[#0A5C8A]" : "text-[#4E5D6C] hover:bg-[#F3F6F9]"
              }`
            }
          >
            <MessageSquare className="h-5 w-5" />
            <span>{t.navMessages}</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
