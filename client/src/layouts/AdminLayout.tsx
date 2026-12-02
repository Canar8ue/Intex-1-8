import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  FilePenLine,
  GraduationCap,
  History,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  ShieldCheck,
  Smartphone,
  Users,
  X
} from "lucide-react";
import { SrcaLogo } from "../components/brand/SrcaLogo";
import { usePrototype } from "../context/PrototypeContext";
import { StaffRole } from "../data/mockSrcaData";
import { AdminLoginPage } from "../pages/admin/AdminLoginPage";

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
  icon: typeof LayoutDashboard;
  badgeCount?: number;
  badgeTone?: "danger" | "warning";
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const ROUTE_TITLES: { prefix: string; title: string }[] = [
  { prefix: "/admin/mail", title: "Mail & AI Assistant" },
  { prefix: "/admin/crm", title: "Lite CRM & AI Triage" },
  { prefix: "/admin/field-review", title: "Field Review & Conflicts" },
  { prefix: "/admin/consent", title: "Consent Registry" },
  { prefix: "/admin/cms", title: "Site CMS" },
  { prefix: "/admin/university", title: "University Board" },
  { prefix: "/admin/audit", title: "Audit Log" },
  { prefix: "/admin/login", title: "MFA & Role Sign-In" }
];

const SECONDARY_ROUTES = [
  "/admin/consent",
  "/admin/cms",
  "/admin/university",
  "/admin/audit",
  "/admin/login"
];

const ROLE_SUMMARY: Record<StaffRole, string> = {
  admin: "Full Mail, AI, CRM, CSV export & site publishing",
  editor: "Mail, AI triage, field approvals & site publishing",
  viewer: "Read-only inspection across workspace views"
};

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
    conflicts
  } = usePrototype();
  const [moreOpen, setMoreOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] text-sm text-[#4E5D6C]">
        Checking staff session...
      </div>
    );
  }

  if (!staffSession || !mfaVerified) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#111820]">
        <header className="border-b border-[#E2E8EE] bg-white">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
            <Link to="/" aria-label="SRCA Public Home">
              <SrcaLogo variant="full" tone="color" className="h-8 w-auto" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8EE] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111820] hover:bg-[#F7F9FB]"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3 text-[#4E5D6C]" aria-hidden="true" />
            </Link>
          </div>
        </header>
        <main className="flex-1 px-4 py-6">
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
  const fieldAttentionCount = pendingReviews + openConflicts;

  const currentTitle =
    ROUTE_TITLES.find((r) => pathname.startsWith(r.prefix))?.title ?? "Operations Overview";
  const isSecondaryRoute = SECONDARY_ROUTES.some((prefix) => pathname.startsWith(prefix));

  const navGroups: NavGroup[] = [
    {
      heading: "Workspace",
      items: [
        { to: "/admin", label: "Overview", end: true, icon: LayoutDashboard },
        { to: "/admin/mail", label: "Mail & AI Assistant", icon: Mail },
        {
          to: "/admin/crm",
          label: "Lite CRM",
          icon: Users,
          badgeCount: overdueInquiries,
          badgeTone: "danger"
        }
      ]
    },
    {
      heading: "Field & Content",
      items: [
        {
          to: "/admin/field-review",
          label: "Field Review",
          icon: ClipboardCheck,
          badgeCount: fieldAttentionCount,
          badgeTone: "warning"
        },
        { to: "/admin/consent", label: "Consent Registry", icon: FileCheck2 },
        { to: "/admin/cms", label: "Site CMS", icon: FilePenLine },
        { to: "/admin/university", label: "University Board", icon: GraduationCap }
      ]
    },
    {
      heading: "Security & Access",
      items: [
        { to: "/admin/audit", label: "Audit Log", icon: History },
        { to: "/admin/login", label: "MFA & Role Sign-In", icon: KeyRound }
      ]
    }
  ];

  const mobileTabs: {
    to: string;
    label: string;
    end?: boolean;
    icon: typeof LayoutDashboard;
    badgeCount?: number;
    badgeTone?: "danger" | "warning";
  }[] = [
    { to: "/admin", label: "Overview", end: true, icon: LayoutDashboard },
    { to: "/admin/mail", label: "Mail", icon: Mail },
    {
      to: "/admin/crm",
      label: "CRM",
      icon: Users,
      badgeCount: overdueInquiries,
      badgeTone: "danger"
    },
    {
      to: "/admin/field-review",
      label: "Review",
      icon: ClipboardCheck,
      badgeCount: fieldAttentionCount,
      badgeTone: "warning"
    }
  ];

  const renderNavGroups = (onNavigate?: () => void) => (
    <div className="space-y-5">
      {navGroups.map((group) => (
        <div key={group.heading}>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4E5D6C]">
            {group.heading}
          </p>
          <div className="mt-1.5 space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex min-h-[42px] items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? "bg-[#EBF2F9] text-[#0F4477] font-semibold ring-1 ring-[#D2E0EE]"
                        : "font-medium text-[#4E5D6C] hover:bg-white hover:text-[#111820]"
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badgeCount !== undefined && item.badgeCount > 0 && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                        item.badgeTone === "danger"
                          ? "bg-[#FEF3F2] text-[#B42318]"
                          : "bg-[#FBF5E6] text-[#946208]"
                      }`}
                    >
                      {item.badgeCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA] text-[#111820]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8EE] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 sm:h-16 max-w-[96rem] items-center justify-between gap-3 px-3.5 sm:px-6 lg:px-8 xl:px-10">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link to="/admin" aria-label="SRCA Admin Overview" className="shrink-0">
              <SrcaLogo variant="icon" tone="color" className="h-7 w-7 sm:hidden" />
              <SrcaLogo variant="full" tone="color" className="hidden sm:block h-8 w-auto" />
            </Link>

            <span className="sm:hidden text-sm font-bold text-[#111820] truncate">
              {currentTitle}
            </span>

            <span className="hidden sm:inline-block h-5 w-px bg-[#E2E8EE]" aria-hidden="true" />

            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-sm min-w-0">
              <Link
                to="/admin"
                className="font-medium text-[#4E5D6C] hover:text-[#111820] transition-colors shrink-0"
              >
                Admin
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#4E5D6C] shrink-0" aria-hidden="true" />
              <span className="font-semibold text-[#111820] truncate">{currentTitle}</span>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 text-xs shrink-0">
            <Link
              to="/field"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#E2E8EE] bg-white px-3 py-1.5 font-medium text-[#111820] hover:bg-[#F7F9FB] transition-colors"
            >
              <Smartphone className="h-3.5 w-3.5 text-[#0F4477]" aria-hidden="true" />
              <span>Field PWA</span>
            </Link>

            <Link
              to="/"
              className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#E2E8EE] bg-white px-3 py-1.5 font-medium text-[#111820] hover:bg-[#F7F9FB] transition-colors"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3 text-[#4E5D6C]" aria-hidden="true" />
            </Link>

            <span className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#175C3E]/30 bg-[#E8F4EE] px-2.5 sm:px-3 py-1.5 font-semibold text-[#175C3E]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">MFA</span>
              <span className="hidden sm:inline">MFA verified</span>
            </span>

            {staffSession.originalRole === "admin" ? (
              <label className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-2.5 sm:px-3 py-1">
                <span className="hidden sm:inline text-[#4E5D6C]">Preview</span>
                <select
                  value={role}
                  onChange={(e) => switchDemoRole(e.target.value as StaffRole)}
                  className="bg-transparent font-semibold text-[#111820] focus:outline-none cursor-pointer"
                  aria-label="Preview staff role"
                >
                  <option value="admin">admin</option>
                  <option value="editor">editor</option>
                  <option value="viewer">viewer</option>
                </select>
              </label>
            ) : (
              <span className="inline-flex min-h-[36px] items-center rounded-full border border-[#E2E8EE] bg-[#F7F9FB] px-3 py-1 font-semibold capitalize text-[#111820]">
                {role}
              </span>
            )}

            <button
              type="button"
              onClick={logoutStaff}
              aria-label="Sign out of Admin"
              title="Sign Out"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E2E8EE] bg-white px-2.5 sm:px-3 py-1.5 font-medium text-[#4E5D6C] hover:bg-[#F7F9FB] hover:text-[#111820] cursor-pointer transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[96rem] flex-1 gap-6 px-3.5 py-4 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-8 xl:px-10 lg:grid-cols-[232px_1fr] xl:grid-cols-[252px_1fr]">
        <aside className="hidden lg:block lg:sticky lg:top-22 lg:self-start space-y-5">
          <nav aria-label="Admin navigation">{renderNavGroups()}</nav>

          <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 shadow-2xs space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#111820]">Access Level</span>
              <span className="rounded-full bg-[#EBF2F9] px-2.5 py-0.5 font-semibold capitalize text-[#0F4477]">
                {role}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#4E5D6C]">{ROLE_SUMMARY[role]}</p>
          </div>
        </aside>

        <main className="min-w-0 space-y-4 sm:space-y-5">
          {role === "viewer" && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D2E0EE] bg-[#EBF2F9] px-4 py-2.5 text-xs text-[#0F4477]"
            >
              <span>
                <strong>Read-only viewer mode:</strong>{" "}
                {staffSession.originalRole === "admin"
                  ? "switch Preview Role to editor or admin in the top bar to approve, edit, or export records."
                  : "sign in with an editor or admin account to approve, edit, or export records."}
              </span>
            </div>
          )}
          <Outlet />
        </main>
      </div>

      {/* Mobile "More" Slide-Up Sheet (Jakob's Law iOS/Android bottom sheet) */}
      {moreOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex flex-col justify-end">
          <button
            type="button"
            aria-label="Close admin menu"
            onClick={() => setMoreOpen(false)}
            className="fixed inset-0 bg-[#111820]/35 backdrop-blur-[1px]"
          />
          <div
            role="dialog"
            aria-label="More admin tools"
            className="relative z-10 max-h-[82vh] overflow-y-auto rounded-t-3xl border-t border-[#E2E8EE] bg-[#F7F9FB] px-4 pb-24 pt-4 shadow-xl"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#CBD5E1]" aria-hidden="true" />
            <div className="mb-4 flex items-center justify-between px-1">
              <p className="text-sm font-bold text-[#111820]">Admin Menu &amp; Tools</p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8EE] bg-white text-[#111820]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-[#E2E8EE] bg-white p-3 space-y-1">
                <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4E5D6C]">
                  More Views
                </p>
                {[
                  { to: "/admin/consent", label: "Consent Registry", icon: FileCheck2 },
                  { to: "/admin/cms", label: "Site CMS", icon: FilePenLine },
                  { to: "/admin/university", label: "University Board", icon: GraduationCap },
                  { to: "/admin/audit", label: "Audit Log", icon: History },
                  { to: "/admin/login", label: "MFA & Role Sign-In", icon: KeyRound }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMoreOpen(false)}
                      className={({ isActive }) =>
                        `flex min-h-[44px] items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                          isActive
                            ? "bg-[#EBF2F9] font-semibold text-[#0F4477]"
                            : "font-medium text-[#111820] hover:bg-[#F7F9FB]"
                        }`
                      }
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#4E5D6C]" aria-hidden="true" />
                    </NavLink>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-[#E2E8EE] bg-white p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111820]">Access Level</span>
                  <span className="rounded-full bg-[#EBF2F9] px-2.5 py-0.5 font-semibold capitalize text-[#0F4477]">
                    {role}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#4E5D6C]">{ROLE_SUMMARY[role]}</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <Link
                  to="/field"
                  onClick={() => setMoreOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#E2E8EE] bg-white px-3 py-2 font-semibold text-[#111820]"
                >
                  <Smartphone className="h-4 w-4 text-[#0F4477]" aria-hidden="true" />
                  <span>Field PWA</span>
                </Link>
                <Link
                  to="/"
                  onClick={() => setMoreOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#E2E8EE] bg-white px-3 py-2 font-semibold text-[#111820]"
                >
                  <span>Public Site</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#4E5D6C]" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Mobile Bottom Tab Bar (Jakob's Law: thumb-zone 5-tab navigation) */}
      <nav
        aria-label="Mobile admin tabs"
        className="lg:hidden fixed inset-x-0 bottom-0 z-50 border-t border-[#E2E8EE] bg-white/95 backdrop-blur-sm pb-safe"
      >
        <div className="grid grid-cols-5">
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                onClick={() => setMoreOpen(false)}
                className={({ isActive }) =>
                  `relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] transition-colors ${
                    isActive && !moreOpen
                      ? "font-semibold text-[#0F4477]"
                      : "font-medium text-[#4E5D6C] hover:text-[#111820]"
                  }`
                }
              >
                <div className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {tab.badgeCount !== undefined && tab.badgeCount > 0 && (
                    <span
                      className={`absolute -right-2.5 -top-1.5 inline-flex min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-4 tabular-nums ${
                        tab.badgeTone === "danger"
                          ? "bg-[#B42318] text-white"
                          : "bg-[#C88A19] text-white"
                      }`}
                    >
                      {tab.badgeCount}
                    </span>
                  )}
                </div>
                <span className="truncate max-w-full">{tab.label}</span>
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] transition-colors cursor-pointer ${
              moreOpen || isSecondaryRoute
                ? "font-semibold text-[#0F4477]"
                : "font-medium text-[#4E5D6C] hover:text-[#111820]"
            }`}
          >
            {moreOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
            <span>More</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
