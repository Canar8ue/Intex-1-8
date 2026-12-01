import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { RefreshCw, Wifi, WifiOff } from "lucide-react";
import { usePrototype } from "../context/PrototypeContext";
import { SrcaLogo } from "../components/brand/SrcaLogo";

export function FieldLayout() {
  const {
    isOfflineMode,
    setIsOfflineMode,
    wifiOnlyPhotos,
    setWifiOnlyPhotos,
    totalKbSynced,
    offlineQueue,
    isSyncing,
    syncOfflineQueue,
    uploadPendingWifiPhotos
  } = usePrototype();

  const [headerNotice, setHeaderNotice] = useState<string | null>(null);

  const pendingSyncCount = offlineQueue.filter((i) => !i.textSyncedAwaitingPhoto).length;
  const pendingPhotoCount = offlineQueue.filter((i) => i.textSyncedAwaitingPhoto).length;

  const handleHeaderSync = async () => {
    const res = await syncOfflineQueue();
    if (res.error) {
      setHeaderNotice(res.error);
      return;
    }
    const extra = pendingPhotoCount > 0 && !wifiOnlyPhotos ? await uploadPendingWifiPhotos() : 0;
    setHeaderNotice(
      `Synced ${res.synced} entry(s)${extra > 0 ? ` + ${extra} photo(s)` : ""} (${res.kbUsed} KB).`
    );
  };

  return (
    <div className="min-h-screen bg-[#EDF2F7] py-3 px-2 sm:py-6">
      <div className="mx-auto flex min-h-[780px] max-w-md flex-col overflow-hidden rounded-2xl border border-[#DCE6EF] bg-white shadow-sm">
        <header className="border-b border-[#0B335A] bg-[#0F4477] px-4 py-3 text-white">
          <div className="flex items-center justify-between gap-2">
            <Link to="/" aria-label="SRCA Public Home" className="flex items-center gap-2 min-w-0">
              <SrcaLogo variant="icon" tone="white" className="h-7 w-7 shrink-0" />
              <span className="truncate text-xs font-bold tracking-wide">SRCA Field App</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setHeaderNotice(null);
                setIsOfflineMode(!isOfflineMode);
              }}
              aria-label={isOfflineMode ? "Switch to Online mode" : "Simulate Offline airplane mode"}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                isOfflineMode
                  ? "bg-[#D49A22] text-[#111820]"
                  : "bg-[#175C3E] text-white"
              }`}
            >
              {isOfflineMode ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
              <span>{isOfflineMode ? "Offline" : "Online"}</span>
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#0A325A] px-2.5 py-1.5 text-[11px] text-[#E2ECF5]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={wifiOnlyPhotos}
                onChange={(e) => setWifiOnlyPhotos(e.target.checked)}
                className="accent-[#D49A22] rounded"
              />
              <span>Wi-Fi only photos</span>
            </label>

            <span className="tabular-nums text-[#C9DAEC]">
              Synced: <strong className="text-white">{totalKbSynced} KB</strong>
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#DCE8F5] tabular-nums">
            <span>
              Queue: <strong className="text-white">{offlineQueue.length}</strong>
              {pendingPhotoCount > 0 ? ` (${pendingPhotoCount} awaiting Wi-Fi)` : ""}
            </span>

            <div className="flex items-center gap-3">
              {!isOfflineMode && pendingSyncCount > 0 && (
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={handleHeaderSync}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 font-semibold text-white hover:bg-white/25 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${isSyncing ? "animate-spin" : ""}`} />
                  <span>{isSyncing ? "Syncing..." : `Sync ${pendingSyncCount}`}</span>
                </button>
              )}
              <Link to="/admin/field-review" className="underline hover:text-white">
                Admin Review
              </Link>
            </div>
          </div>

          {headerNotice && (
            <p className="mt-1.5 rounded bg-[#0A325A] px-2 py-1 text-[11px] text-[#E8F4EE]">
              {headerNotice}
            </p>
          )}
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4">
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
              `py-3 transition-colors ${
                isActive ? "bg-white text-[#0F4477] font-semibold" : "text-[#4E5D6C]"
              }`
            }
          >
            Home &amp; Queue
          </NavLink>
          <NavLink
            to="/field/new"
            className={({ isActive }) =>
              `py-3 border-l border-[#E2E8EE] transition-colors ${
                isActive ? "bg-white text-[#0F4477] font-semibold" : "text-[#4E5D6C]"
              }`
            }
          >
            Record Entry
          </NavLink>
          <NavLink
            to="/field/inbox"
            className={({ isActive }) =>
              `py-3 border-l border-[#E2E8EE] transition-colors ${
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
