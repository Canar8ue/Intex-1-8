import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ChevronRight,
  ExternalLink,
  Globe,
  HardHat,
  LayoutDashboard,
  LogOut,
  Mail,
  ShieldCheck,
  Smartphone,
  Users
} from "lucide-react";
import { SrcaLogo } from "../components/brand/SrcaLogo";
import { usePrototype } from "../context/PrototypeContext";
import { StaffRole } from "../data/mockSrcaData";
import { AdminLoginPage } from "../pages/admin/AdminLoginPage";

interface AdminNavItem {
  to: string;
  label: string;
  mobileLabel: string;
  end?: boolean;
  icon: typeof LayoutDashboard;
  badgeCount?: number;
  badgeTone?: "danger" | "warning";
  matchPrefixes?: string[];
}

const ROUTE_TITLES: { prefix: string; title: string }[] = [
  { prefix: "/admin/workers", title: "Workers" },
  { prefix: "/admin/field-review", title: "Workers" },
  { prefix: "/admin/crm", title: "Donors & Contacts" },
  { prefix: "/admin/mail", title: "Email" },
  { prefix: "/admin/site", title: "Site & Programs" },
  { prefix: "/admin/university", title: "Site & Programs" },
  { prefix: "/admin/cms", title: "Site & Programs" },
  { prefix: "/admin/consent", title: "Site & Programs" },
  { prefix: "/admin/audit", title: "Site & Programs" },
  { prefix: "/admin/login", title: "Staff Sign-In" }
];

export function AdminLayout() {
  const {
    staffSession,
    authLoading,
    role,
    mfaVerified,
    logoutStaff,
    switchDemoRole,
    inquiries,
    fieldEntries,
    conflicts,
    ensureRouteData
  } = usePrototype();
  const { pathname } = useLocation();
  const [unreadWorkerChats, setUnreadWorkerChats] = useState(0);

  useEffect(() => {
    ensureRouteData("/admin");
  }, [ensureRouteData]);

  useEffect(() => {
    if (!staffSession || !mfaVerified) return;
    let active = true;
    const poll = () => {
      fetch("/api/workers/messages", { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { unreadForAdmin?: number } | null) => {
          if (active && d && typeof d.unreadForAdmin === "number") {
            setUnreadWorkerChats(d.unreadForAdmin);
          }
        })
        .catch(() => undefined);
    };
    poll();
    const timer = window.setInterval(poll, 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [staffSession, mfaVerified, pathname]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F2F5F8] text-sm text-[#526273]">
        Checking staff session...
      </div>
    );
  }

  if (!staffSession || !mfaVerified) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F2F5F8] text-[#0E2A47]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[#F5C423] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0E2A47]"
        >
          Skip to main content
        </a>
        <header className="border-b border-white/12 bg-[#0E2A47]">
          <div className="mx-auto flex h-15 max-w-5xl items-center justify-between px-4 sm:px-6">
            <Link to="/" aria-label="SRCA Public Home">
              <SrcaLogo variant="full" tone="white" className="h-8 w-auto" />
            </Link>
            <Link
              to="/"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3 text-white/80" aria-hidden="true" />
            </Link>
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="flex-1 px-4 py-6">
          <AdminLoginPage />
        </main>
      </div>
    );
  }

  const overdueInquiries = inquiries.filter(
    (i) => i.businessDaysOpen >= 5 && i.status === "New"
  ).length;
  const pendingReviews = fieldEntries.filter((e) => e.reviewStatus === "pending").length;
  const openConflicts = conflicts.filter((c) => !c.resolvedChoice).length;
  const workersAttentionCount = pendingReviews + openConflicts + unreadWorkerChats;

  const currentTitle =
    ROUTE_TITLES.find((r) => pathname.startsWith(r.prefix))?.title ?? "Overview";

  const navItems: AdminNavItem[] = [
    {
      to: "/admin",
      label: "Overview",
      mobileLabel: "Overview",
      end: true,
      icon: LayoutDashboard
    },
    {
      to: "/admin/workers",
      label: "Workers",
      mobileLabel: "Workers",
      icon: HardHat,
      badgeCount: workersAttentionCount,
      badgeTone: "warning",
      matchPrefixes: ["/admin/workers", "/admin/field-review"]
    },
    {
      to: "/admin/crm",
      label: "Donors & Contacts",
      mobileLabel: "Donors",
      icon: Users,
      badgeCount: overdueInquiries,
      badgeTone: "danger"
    },
    {
      to: "/admin/mail",
      label: "Email",
      mobileLabel: "Email",
      icon: Mail
    },
    {
      to: "/admin/site",
      label: "Site & Programs",
      mobileLabel: "Site",
      icon: Globe,
      matchPrefixes: [
        "/admin/site",
        "/admin/university",
        "/admin/cms",
        "/admin/consent",
        "/admin/audit"
      ]
    }
  ];

  const isItemActive = (item: AdminNavItem, routeActive: boolean) => {
    if (routeActive) return true;
    return Boolean(item.matchPrefixes?.some((prefix) => pathname.startsWith(prefix)));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F2F5F8] text-[#0E2A47]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-[#F5C423] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#0E2A47]"
      >
        Skip to main content
      </a>
      <header className="srca-dark-surface sticky top-0 z-30 border-b border-white/12 bg-[#0E2A47] text-white shadow-xs">
        <div className="mx-auto flex h-14 sm:h-16 max-w-[96rem] items-center justify-between gap-3 px-3.5 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link to="/admin" aria-label="SRCA Admin Overview" className="shrink-0">
              <SrcaLogo variant="icon" tone="white" className="h-7 w-7 sm:hidden" />
              <SrcaLogo variant="full" tone="white" className="hidden sm:block h-8 w-auto" />
            </Link>

            <span className="sm:hidden text-sm font-bold text-white truncate">
              {currentTitle}
            </span>

            <span className="hidden sm:inline-block h-5 w-px bg-white/20" aria-hidden="true" />

            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-sm min-w-0">
              <Link
                to="/admin"
                className="font-medium text-white/75 hover:text-white transition-colors shrink-0"
              >
                Admin
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-white/60 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-white truncate">{currentTitle}</span>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 text-xs shrink-0">
            <Link
              to="/field"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-medium text-white hover:bg-white/20 transition-colors"
            >
              <Smartphone className="h-3.5 w-3.5 text-[#E5B93C]" aria-hidden="true" />
              <span>Field App</span>
            </Link>

            <Link
              to="/"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 font-medium text-white hover:bg-white/20 transition-colors"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3 text-white/80" aria-hidden="true" />
            </Link>

            <span className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#6DD5AC]/40 bg-[#175C3E] px-2.5 sm:px-3 py-1.5 font-semibold text-white">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">MFA</span>
              <span className="hidden sm:inline">MFA verified</span>
            </span>

            {staffSession.originalRole === "admin" ? (
              <label className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-2.5 sm:px-3 py-1 focus-within:ring-2 focus-within:ring-[#F5C423]">
                <span className="hidden sm:inline text-white/75">Role</span>
                <select
                  value={role}
                  onChange={(e) => switchDemoRole(e.target.value as StaffRole)}
                  className="bg-transparent font-semibold text-white focus-visible:outline-none cursor-pointer [&>option]:text-[#111820]"
                  aria-label="Preview staff role"
                >
                  <option value="admin">admin</option>
                  <option value="editor">editor</option>
                  <option value="viewer">viewer</option>
                </select>
              </label>
            ) : (
              <span className="inline-flex min-h-[36px] items-center rounded-full border border-white/25 bg-white/12 px-3 py-1 font-semibold capitalize text-white">
                {role}
              </span>
            )}

            <button
              type="button"
              onClick={logoutStaff}
              aria-label="Sign out of Admin"
              title="Sign Out"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 sm:px-3 py-1.5 font-medium text-white/90 hover:bg-white/20 hover:text-white cursor-pointer transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[96rem] flex-1 gap-6 px-3.5 py-4 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-8 xl:px-10 lg:grid-cols-[224px_1fr] xl:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block lg:sticky lg:top-22 lg:self-start">
          <nav
            aria-label="Admin navigation"
            className="space-y-1 rounded-2xl border border-[#E3E7EC] bg-white p-2 shadow-2xs"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => {
                    const active = isItemActive(item, isActive);
                    return `flex min-h-[44px] items-center justify-between gap-2.5 rounded-xl px-3.5 py-2 text-sm transition-colors ${
                      active
                        ? "bg-[#0D4F8B] text-white font-semibold shadow-2xs"
                        : "font-medium text-[#526273] hover:bg-[#F2F5F8] hover:text-[#0E2A47]"
                    }`;
                  }}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badgeCount !== undefined && item.badgeCount > 0 && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                        item.badgeTone === "danger"
                          ? "bg-[#FCECE8] text-[#B83B28]"
                          : "bg-[#FFF8E6] text-[#8A5A00]"
                      }`}
                    >
                      {item.badgeCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <main id="main-content" tabIndex={-1} className="min-w-0 space-y-4 sm:space-y-5">
          {role === "viewer" && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#CFE0F2] bg-[#E8F2FC] px-4 py-2.5 text-xs text-[#0D4F8B]"
            >
              <span>
                <strong>Read-only viewer mode:</strong>{" "}
                {staffSession.originalRole === "admin"
                  ? "switch Role to editor or admin in the top bar to approve, edit, or export records."
                  : "sign in with an editor or admin account to approve, edit, or export records."}
              </span>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (Jakob's Law: exact 5 primary sections) */}
      <nav
        aria-label="Mobile admin tabs"
        className="lg:hidden fixed inset-x-0 bottom-0 z-50 border-t border-[#E3E7EC] bg-white/96 backdrop-blur-sm pb-safe"
      >
        <div className="grid grid-cols-5">
          {navItems.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) => {
                  const active = isItemActive(tab, isActive);
                  return `relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] transition-colors ${
                    active
                      ? "font-semibold text-[#0D4F8B]"
                      : "font-medium text-[#526273] hover:text-[#0E2A47]"
                  }`;
                }}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {tab.badgeCount !== undefined && tab.badgeCount > 0 && (
                    <span
                      className={`absolute -right-2.5 -top-1.5 inline-flex min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-4 tabular-nums ${
                        tab.badgeTone === "danger"
                          ? "bg-[#B83B28] text-white"
                          : "bg-[#F5C423] text-[#0E2A47]"
                      }`}
                    >
                      {tab.badgeCount}
                    </span>
                  )}
                </div>
                <span className="truncate max-w-full">{tab.mobileLabel}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
