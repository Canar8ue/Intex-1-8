import { useEffect, useState } from "react";
import { Home, Lock, MessageCircle, PlusCircle, UserPlus, Wifi, WifiOff } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { SrcaLogo } from "../components/brand/SrcaLogo";
import { usePrototype } from "../context/PrototypeContext";
import type { FieldEntry } from "../data/mockSrcaData";
import { isDemoIframePreview } from "../lib/demoWalkthroughBridge";
import { FIELD_STRINGS } from "../lib/fieldI18n";

const ISLAND_DEFAULTS: Array<{ label: string; province: FieldEntry["province"] }> = [
  { label: "Honiara", province: "Guadalcanal" },
  { label: "Auki", province: "Malaita" },
  { label: "Kirakira", province: "Makira" },
  { label: "Ulawa", province: "Makira" },
  { label: "Gizo", province: "Western Province" },
];

function initialsFor(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "W"
  );
}

export function FieldLayout() {
  const {
    isOfflineMode,
    setIsOfflineMode,
    wifiOnlyPhotos,
    offlineQueue,
    fieldLang,
    setFieldLang,
    currentFieldAccount,
    fieldAccounts,
    loginFieldAccount,
    registerFieldAccount,
    ensureRouteData,
  } = usePrototype();

  const { pathname, search } = useLocation();
  const t = FIELD_STRINGS[fieldLang];
  const pendingCount = offlineQueue.length;
  const [unreadChats, setUnreadChats] = useState(0);

  useEffect(() => {
    ensureRouteData("/field");
  }, [ensureRouteData]);

  useEffect(() => {
    if (!currentFieldAccount || isOfflineMode) {
      setUnreadChats(0);
      return;
    }
    let active = true;
    const poll = () => {
      fetch("/api/workers/messages?view=worker", {
        credentials: "include"
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { unreadForWorker?: number } | null) => {
          if (!active || !d) return;
          setUnreadChats(Number(d.unreadForWorker ?? 0));
        })
        .catch(() => undefined);
    };
    poll();
    const timer = window.setInterval(poll, 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [currentFieldAccount, isOfflineMode, pathname]);

  const [authTab, setAuthTab] = useState<"signin" | "create">("signin");
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [pinInput, setPinInput] = useState<string>("");
  const [newName, setNewName] = useState<string>("");
  const [newIsland, setNewIsland] = useState<string>("Honiara");
  const [newProvince, setNewProvince] = useState<FieldEntry["province"]>("Guadalcanal");
  const [newPin, setNewPin] = useState<string>("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState<boolean>(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  useEffect(() => {
    if (!isDemoIframePreview()) return;
    document.documentElement.classList.add("demo-phone-iframe");
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (
        e.key === "ArrowRight" ||
        e.key === "ArrowLeft" ||
        e.key === "PageDown" ||
        e.key === "PageUp" ||
        e.key === " "
      ) {
        e.preventDefault();
        window.parent.postMessage(
          { type: "SRCA_DEMO_KEY", key: e.key, shiftKey: e.shiftKey },
          window.location.origin
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.classList.remove("demo-phone-iframe");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccountId || authBusy) return;
    setAuthBusy(true);
    setAuthError(null);
    const res = await loginFieldAccount(selectedAccountId, pinInput.trim());
    setAuthBusy(false);
    if (!res.ok) {
      setAuthError(res.error || t.wrongPin);
    } else {
      setPinInput("");
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !/^\d{4}$/.test(newPin.trim()) || authBusy) {
      setAuthError(
        fieldLang === "pis"
          ? "Raetem nem blong iu an wan 4-namba PIN."
          : "Enter your name and a 4-digit PIN."
      );
      return;
    }
    setAuthBusy(true);
    setAuthError(null);
    const res = await registerFieldAccount({
      displayName: newName.trim(),
      pin: newPin.trim(),
      defaultIsland: newIsland,
      defaultProvince: newProvince,
    });
    setAuthBusy(false);
    if (!res.ok) {
      setAuthError(
        res.error ||
          (fieldLang === "pis" ? "No save mekem niu akaon nao." : "Could not create account.")
      );
    }
  };

  // GATE SCREEN WHEN NOT SIGNED IN
  if (!currentFieldAccount) {
    return (
      <div lang={fieldLang === "pis" ? "pis" : "en"} className="min-h-screen bg-[#F2F5F8] text-[#111820]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[#F5C423] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0E2A47]"
        >
          Skip to main content
        </a>
        <header className="srca-dark-surface border-b border-white/12 bg-[#0E2A47] text-white">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-2 px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <SrcaLogo variant="icon" tone="white" className="h-8 w-8 shrink-0" />
              <div>
                <div className="text-sm font-bold text-white">{t.brandName}</div>
                <div className="text-[11px] font-medium text-white/75">Solomon Rise</div>
              </div>
            </div>
            <div className="flex rounded-full border border-white/20 bg-white/10 p-0.5" role="group" aria-label="Language">
              <button
                type="button"
                aria-pressed={fieldLang === "en"}
                onClick={() => setFieldLang("en")}
                className={`min-h-[44px] rounded-full px-3 text-xs font-bold transition ${
                  fieldLang === "en" ? "bg-[#F5C423] text-[#0E2A47]" : "text-white/85 hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={fieldLang === "pis"}
                onClick={() => setFieldLang("pis")}
                className={`min-h-[44px] rounded-full px-3 text-xs font-bold transition ${
                  fieldLang === "pis" ? "bg-[#F5C423] text-[#0E2A47]" : "text-white/85 hover:text-white"
                }`}
              >
                Pijin
              </button>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto max-w-lg px-4 py-5">
          <h1 className="text-2xl font-extrabold text-[#111820]">{t.signInTitle}</h1>

          <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#EAE3D5] p-1">
            <button
              type="button"
              onClick={() => {
                setAuthTab("signin");
                setAuthError(null);
              }}
              className={`min-h-[44px] rounded-xl text-xs font-extrabold transition ${
                authTab === "signin" ? "bg-white text-[#0D4F8B] shadow-xs" : "text-[#4E5D6C]"
              }`}
            >
              {t.signInTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab("create");
                setAuthError(null);
              }}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl text-xs font-extrabold transition ${
                authTab === "create" ? "bg-white text-[#136F4A] shadow-xs" : "text-[#4E5D6C]"
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>{t.createAccountTab}</span>
            </button>
          </div>

          {authTab === "signin" ? (
            <div className="mt-4 space-y-3">
              <p className="text-xs font-semibold text-[#4E5D6C]">{t.pickYourName}</p>
              <div className="grid grid-cols-2 gap-2.5">
                {fieldAccounts.map((acc) => {
                  const selected = selectedAccountId === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        setSelectedAccountId(acc.id);
                        setAuthError(null);
                      }}
                      className={`flex min-h-[68px] items-center gap-2.5 rounded-2xl border-2 bg-white p-3 text-left transition active:scale-[0.98] ${
                        selected
                          ? "border-[#0D4F8B] bg-[#E9F0F6]"
                          : "border-[#E3E7EC] hover:border-[#B9CDE1]"
                      }`}
                    >
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                        style={{ backgroundColor: acc.avatarColor }}
                      >
                        {initialsFor(acc.displayName)}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] font-extrabold leading-tight text-[#111820]">
                          {acc.displayName}
                        </span>
                        <span className="block truncate text-[11px] text-[#4E5D6C]">
                          {acc.defaultIsland}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedAccountId && (
                <form
                  onSubmit={handleSignInSubmit}
                  className="srca-card space-y-3 rounded-2xl p-4"
                >
                  <label htmlFor="worker-pin" className="flex items-center gap-1.5 text-sm font-bold">
                    <Lock className="h-4 w-4 text-[#0D4F8B]" aria-hidden="true" />
                    <span>{t.enterPin}</span>
                  </label>
                  <input
                    id="worker-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
                    placeholder="••••"
                    className="min-h-[50px] w-full rounded-xl border-2 border-[#D8CFC0] text-center text-2xl font-extrabold tracking-[0.4em]"
                  />
                  <p className="text-[11px] font-medium text-[#4E5D6C]">{t.demoPinHint}</p>

                  {authError && (
                    <p role="alert" className="rounded-xl bg-[#FEF3F2] px-3 py-2 text-xs font-bold text-[#B42318]">
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={pinInput.length < 4 || authBusy}
                    className="min-h-[52px] w-full rounded-2xl bg-[#0D4F8B] text-base font-extrabold text-white disabled:bg-[#9FB7C8]"
                  >
                    {t.signInBtn}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <form
              onSubmit={handleCreateSubmit}
              className="srca-card mt-4 space-y-3.5 rounded-2xl p-4"
            >
              <div>
                <label htmlFor="new-worker-name" className="mb-1 block text-sm font-bold">
                  {t.yourNameLabel}
                </label>
                <input
                  id="new-worker-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={fieldLang === "pis" ? "Olsem Samuel K." : "e.g. Samuel K."}
                  className="min-h-[48px] w-full rounded-xl border-2 border-[#D8CFC0] px-3.5 text-base font-semibold"
                />
              </div>

              <div>
                <div className="mb-1.5 text-sm font-bold">{t.yourIsland}</div>
                <div className="flex flex-wrap gap-2">
                  {ISLAND_DEFAULTS.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      aria-pressed={newIsland === chip.label}
                      onClick={() => {
                        setNewIsland(chip.label);
                        setNewProvince(chip.province);
                      }}
                      className={`min-h-[44px] rounded-full border-2 px-3.5 text-xs font-bold ${
                        newIsland === chip.label
                          ? "border-[#0D4F8B] bg-[#0D4F8B] text-white"
                          : "border-[#E3E7EC] bg-white text-[#111820]"
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="new-worker-pin" className="mb-1 block text-sm font-bold">
                  {t.pinLabel}
                </label>
                <input
                  id="new-worker-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder={fieldLang === "pis" ? "4 namba (olsem 1234)" : "4 digits (e.g. 1234)"}
                  className="min-h-[48px] w-full rounded-xl border-2 border-[#D8CFC0] px-3.5 text-lg font-extrabold tracking-widest"
                />
              </div>

              {authError && (
                <p role="alert" className="rounded-xl bg-[#FEF3F2] px-3 py-2 text-xs font-bold text-[#B42318]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={!newName.trim() || newPin.length < 4 || authBusy}
                className="min-h-[52px] w-full rounded-2xl bg-[#136F4A] text-base font-extrabold text-white disabled:bg-[#9FB5AD]"
              >
                {t.createAccountBtn}
              </button>
            </form>
          )}
        </main>
      </div>
    );
  }

  return (
    <div lang={fieldLang === "pis" ? "pis" : "en"} className="flex min-h-screen flex-col bg-[#F2F5F8] text-[#111820]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[#F5C423] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0E2A47]"
      >
        Skip to main content
      </a>
      {/* Deep Lagoon Navy Header Bar */}
      <header className="srca-dark-surface sticky top-0 z-30 border-b border-white/12 bg-[#0E2A47] text-white shadow-xs">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-2 px-3 py-2">
          <Link
            to="/field/account"
            aria-label={t.accountTitle}
            className="flex min-h-[44px] min-w-0 items-center gap-2 rounded-full pr-2 hover:bg-white/10 transition-colors"
          >
            <div className="relative shrink-0">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white/75 text-xs font-extrabold text-white"
                style={{ backgroundColor: currentFieldAccount.avatarColor }}
              >
                {initialsFor(currentFieldAccount.displayName)}
              </div>
              {wifiOnlyPhotos && (
                <span
                  title={t.wifiWaitLabel}
                  className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0B2844] bg-[#E5B93C]"
                />
              )}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-white">{t.brandName}</div>
              <div className="truncate text-[11px] font-medium text-white/75">
                {currentFieldAccount.displayName}
              </div>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-1.5">
            <div
              className="flex items-center rounded-full border border-white/20 bg-white/10 p-0.5"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                aria-pressed={fieldLang === "en"}
                onClick={() => setFieldLang("en")}
                className={`min-h-[44px] rounded-full px-3 text-xs font-bold transition ${
                  fieldLang === "en"
                    ? "bg-[#F5C423] text-[#0E2A47] shadow-xs"
                    : "text-white/85 hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                aria-pressed={fieldLang === "pis"}
                onClick={() => setFieldLang("pis")}
                className={`min-h-[44px] rounded-full px-3 text-xs font-bold transition ${
                  fieldLang === "pis"
                    ? "bg-[#F5C423] text-[#0E2A47] shadow-xs"
                    : "text-white/85 hover:text-white"
                }`}
              >
                Pijin
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsOfflineMode(!isOfflineMode)}
              title={t.tapOnlineTest}
              aria-label={
                pendingCount > 0
                  ? `${isOfflineMode ? t.offlineStatus : t.online}, ${pendingCount} queued`
                  : isOfflineMode
                    ? t.offlineStatus
                    : t.online
              }
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-bold transition ${
                isOfflineMode
                  ? "border border-[#E5B93C] bg-[#FBF5E6] text-[#946208]"
                  : pendingCount > 0
                    ? "border border-[#F5C423] bg-[#8A5A00] text-white"
                    : "border border-[#6DD5AC]/40 bg-[#136F4A] text-white"
              }`}
            >
              {isOfflineMode ? <WifiOff className="h-3.5 w-3.5" aria-hidden="true" /> : <Wifi className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>
                {isOfflineMode ? t.offlineStatus : t.online}
                {pendingCount > 0 ? ` · ${pendingCount}` : ""}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-lg flex-1 overflow-x-hidden px-4 pb-28 pt-4">
        <Outlet />
      </main>

      {/* Big Thumb-Friendly Bottom Nav */}
      <nav
        aria-label="Field navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E3E7EC] bg-white/96 backdrop-blur"
      >
        <div className="mx-auto grid max-w-lg grid-cols-3 gap-1 px-2 py-1.5">
          <NavLink
            to="/field"
            end
            className={({ isActive }) =>
              `relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold transition ${
                isActive ? "bg-[#E9F0F6] text-[#0D4F8B]" : "text-[#4E5D6C] hover:bg-[#F2F5F8]"
              }`
            }
          >
            <Home className="h-5 w-5" aria-hidden="true" />
            <span>{t.navHome}</span>
            {pendingCount > 0 && (
              <span className="absolute right-4 top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D49A22] px-1 text-[10px] font-bold text-[#0B2844]">
                {pendingCount}
              </span>
            )}
          </NavLink>

          <NavLink
            to="/field/new"
            className={({ isActive }) =>
              `flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold transition ${
                isActive
                  ? "bg-[#136F4A] text-white shadow-sm"
                  : "bg-[#E8F4EE] text-[#136F4A] hover:bg-[#D8ECE1]"
              }`
            }
          >
            <PlusCircle className="h-5 w-5" aria-hidden="true" />
            <span>{t.navNew}</span>
          </NavLink>

          <NavLink
            to="/field/inbox"
            className={({ isActive }) =>
              `relative flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold transition ${
                isActive ? "bg-[#E9F0F6] text-[#0D4F8B]" : "text-[#4E5D6C] hover:bg-[#F2F5F8]"
              }`
            }
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span>{t.navMessages}</span>
            {unreadChats > 0 && (
              <span className="absolute right-4 top-1.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#0D4F8B] px-1 text-[10px] font-bold text-white">
                {unreadChats}
              </span>
            )}
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
