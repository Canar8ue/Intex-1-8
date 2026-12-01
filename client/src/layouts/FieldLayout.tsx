import { Link, NavLink, Outlet } from "react-router-dom";
import { Wifi, WifiOff } from "lucide-react";
import { usePrototype } from "../context/PrototypeContext";
import { SrcaLogo } from "../components/brand/SrcaLogo";

export function FieldLayout() {
  const { isOfflineMode, setIsOfflineMode, offlineQueue, syncOfflineQueue } = usePrototype();

  return (
    <div className="min-h-screen bg-[#EDF2F7] py-4 px-2 sm:py-8">
      <div className="mx-auto flex min-h-[760px] max-w-md flex-col overflow-hidden rounded-2xl border border-[#E2E8EE] bg-white shadow-sm">
        <header className="border-b border-[#E2E8EE] bg-[#0F4477] px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-2">
            <Link to="/" aria-label="SRCA Public Home">
              <SrcaLogo variant="icon" tone="white" className="h-7 w-7" />
            </Link>
            <div className="text-xs font-semibold">SRCA Field App (PWA)</div>
            <button
              type="button"
              onClick={() => setIsOfflineMode(!isOfflineMode)}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium cursor-pointer ${
                isOfflineMode
                  ? "bg-[#D49A22] text-[#111820]"
                  : "bg-[#175C3E] text-white"
              }`}
            >
              {isOfflineMode ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
              {isOfflineMode ? "Offline" : "Online"}
            </button>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-[#DCE8F5]">
            <span>Queued on device: {offlineQueue.length}</span>
            {!isOfflineMode && offlineQueue.length > 0 && (
              <button
                type="button"
                onClick={syncOfflineQueue}
                className="underline font-medium text-white cursor-pointer"
              >
                Sync {offlineQueue.length} now
              </button>
            )}
            <Link to="/admin/mail" className="underline">
              Admin Mail
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4">
          <Outlet />
        </main>

        <nav
          aria-label="Field PWA navigation"
          className="grid grid-cols-3 border-t border-[#E2E8EE] bg-[#F7F9FB] text-center text-xs font-medium"
        >
          <NavLink
            to="/field"
            end
            className={({ isActive }) =>
              `py-3 ${isActive ? "bg-white text-[#0F4477] font-semibold" : "text-[#4E5D6C]"}`
            }
          >
            Queue &amp; Sync
          </NavLink>
          <NavLink
            to="/field/new"
            className={({ isActive }) =>
              `py-3 border-l border-[#E2E8EE] ${
                isActive ? "bg-white text-[#0F4477] font-semibold" : "text-[#4E5D6C]"
              }`
            }
          >
            Record Entry
          </NavLink>
          <NavLink
            to="/field/inbox"
            className={({ isActive }) =>
              `py-3 border-l border-[#E2E8EE] ${
                isActive ? "bg-white text-[#0F4477] font-semibold" : "text-[#4E5D6C]"
              }`
            }
          >
            Field Mail
          </NavLink>
        </nav>
      </div>
    </div>
  );
}
