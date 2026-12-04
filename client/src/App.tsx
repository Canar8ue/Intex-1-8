import { Component, Suspense, lazy, useEffect, type ErrorInfo, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { PrototypeProvider } from "./context/PrototypeContext";
import { PublicLayout } from "./layouts/PublicLayout";
import { HomePage } from "./pages/public/HomePage";
import { AboutPage } from "./pages/public/AboutPage";
import { OurWorkPage } from "./pages/public/OurWorkPage";
import { ImpactMapPage } from "./pages/public/ImpactMapPage";
import { BusinessesPage } from "./pages/public/BusinessesPage";
import { AccountabilityPage } from "./pages/public/AccountabilityPage";
import { GetInvolvedPage } from "./pages/public/GetInvolvedPage";
import { UniversityBoardPage } from "./pages/public/UniversityBoardPage";
import { ContactPage } from "./pages/public/ContactPage";
import { DonatePage } from "./pages/public/DonatePage";
import { PrivacyPolicyPage } from "./pages/public/PrivacyPolicyPage";
import { AccessibilityPage } from "./pages/public/AccessibilityPage";
import { TermsPage } from "./pages/public/TermsPage";
import { NotFoundPage } from "./pages/public/NotFoundPage";

const AdminLayout = lazy(() =>
  import("./layouts/AdminLayout").then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboardPage = lazy(() =>
  import("./pages/admin/AdminDashboardPage").then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminLoginPage = lazy(() =>
  import("./pages/admin/AdminLoginPage").then((m) => ({ default: m.AdminLoginPage }))
);
const AdminMailPage = lazy(() =>
  import("./pages/admin/AdminMailPage").then((m) => ({ default: m.AdminMailPage }))
);
const CrmPage = lazy(() =>
  import("./pages/admin/CrmPage").then((m) => ({ default: m.CrmPage }))
);
const WorkersHubPage = lazy(() =>
  import("./pages/admin/WorkersHubPage").then((m) => ({ default: m.WorkersHubPage }))
);
const SiteProgramsHubPage = lazy(() =>
  import("./pages/admin/SiteProgramsHubPage").then((m) => ({ default: m.SiteProgramsHubPage }))
);

const FieldLayout = lazy(() =>
  import("./layouts/FieldLayout").then((m) => ({ default: m.FieldLayout }))
);
const FieldHomePage = lazy(() =>
  import("./pages/field/FieldHomePage").then((m) => ({ default: m.FieldHomePage }))
);
const FieldEntryFormPage = lazy(() =>
  import("./pages/field/FieldEntryFormPage").then((m) => ({ default: m.FieldEntryFormPage }))
);
const FieldInboxPage = lazy(() =>
  import("./pages/field/FieldInboxPage").then((m) => ({ default: m.FieldInboxPage }))
);
const FieldAccountPage = lazy(() =>
  import("./pages/field/FieldAccountPage").then((m) => ({ default: m.FieldAccountPage }))
);

const PrototypesIndexPage = lazy(() =>
  import("./pages/prototypes/PrototypesIndexPage").then((m) => ({ default: m.PrototypesIndexPage }))
);
const DesignOptionScreen = lazy(() =>
  import("./pages/prototypes/DesignOptionScreens").then((m) => ({ default: m.DesignOptionScreen }))
);
const DemoPage = lazy(() =>
  import("./pages/demo/DemoPage").then((m) => ({ default: m.DemoPage }))
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class RouteErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[SRCA RouteErrorBoundary]", error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-md px-6 py-16 text-center">
          <h1 className="text-xl font-bold text-[#111820]">Unable to load this view</h1>
          <p className="mt-2 text-sm text-[#4E5D6C]">
            If you are offline in the Solomon Islands Field App, switch back online or tap reload to use the cached app shell.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
            className="mt-5 rounded-full bg-[#0F4477] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B335A]"
          >
            Reload App
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const ROUTE_TITLES: { match: (path: string) => boolean; title: string }[] = [
  { match: (p) => p === "/", title: "Solomon Rise & Care Association — Education, Clean Water & Local Jobs" },
  { match: (p) => p.startsWith("/work"), title: "Our Work — Solomon Rise & Care Association" },
  { match: (p) => p.startsWith("/impact-map"), title: "Impact Map & Field Reports — SRCA" },
  { match: (p) => p.startsWith("/businesses"), title: "Our Businesses — SRCA" },
  { match: (p) => p.startsWith("/accountability"), title: "Accountability & 990-PF Filings — SRCA" },
  { match: (p) => p.startsWith("/about"), title: "About SRCA — Leadership & Partners" },
  { match: (p) => p.startsWith("/get-involved"), title: "Get Involved — SRCA" },
  { match: (p) => p.startsWith("/donate"), title: "Donate — Solomon Rise & Care Association" },
  { match: (p) => p.startsWith("/university-board"), title: "University Project Board — SRCA" },
  { match: (p) => p.startsWith("/contact"), title: "Contact — Solomon Rise & Care Association" },
  { match: (p) => p.startsWith("/privacy"), title: "Privacy Policy — SRCA" },
  { match: (p) => p.startsWith("/accessibility"), title: "Accessibility Statement (WCAG 2.2 AA) — SRCA" },
  { match: (p) => p.startsWith("/terms"), title: "Terms of Use & Legal Disclaimers — SRCA" },
  { match: (p) => p.startsWith("/field"), title: "SRCA Field PWA — Offline Operations" },
  { match: (p) => p.startsWith("/admin"), title: "SRCA Staff Admin Portal" },
  { match: (p) => p.startsWith("/demo"), title: "Wantok — SRCA Presentation" }
];

function ScrollAndTitleManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const entry = ROUTE_TITLES.find((r) => r.match(pathname));
    if (entry && typeof document !== "undefined") {
      document.title = entry.title;
    }

    if (hash) {
      const targetId = hash.replace(/^#/, "");
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
      return () => window.clearTimeout(timer);
    }

    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo(0, 0);
    }
    return undefined;
  }, [pathname, hash]);

  return null;
}

function RouteFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-[#4E5D6C]" role="status">
      Loading...
    </div>
  );
}

export function AppRoutes() {
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/work" element={<OurWorkPage />} />
          <Route path="/work/:pillar" element={<OurWorkPage />} />
          <Route path="/impact-map" element={<ImpactMapPage />} />
          <Route path="/businesses" element={<BusinessesPage />} />
          <Route path="/accountability" element={<AccountabilityPage />} />
          <Route path="/get-involved" element={<GetInvolvedPage />} />
          <Route path="/donate" element={<DonatePage />} />
          <Route path="/university-board" element={<UniversityBoardPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
          <Route path="/accessibility" element={<AccessibilityPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="login" element={<AdminLoginPage />} />
          <Route path="workers" element={<WorkersHubPage />} />
          <Route path="mail" element={<AdminMailPage />} />
          <Route path="crm" element={<CrmPage />} />
          <Route path="site" element={<SiteProgramsHubPage />} />
          <Route path="field-review" element={<WorkersHubPage initialTab="approvals" />} />
          <Route path="consent" element={<SiteProgramsHubPage initialTab="consent" />} />
          <Route path="cms" element={<SiteProgramsHubPage initialTab="cms" />} />
          <Route path="university" element={<SiteProgramsHubPage initialTab="university" />} />
          <Route path="audit" element={<SiteProgramsHubPage initialTab="audit" />} />
        </Route>

        <Route path="/field" element={<FieldLayout />}>
          <Route index element={<FieldHomePage />} />
          <Route path="new" element={<FieldEntryFormPage />} />
          <Route path="inbox" element={<FieldInboxPage />} />
          <Route path="account" element={<FieldAccountPage />} />
        </Route>

        <Route path="/demo" element={<DemoPage />} />

        <Route path="/prototypes" element={<PrototypesIndexPage />} />
        <Route path="/prototypes/:designId/:screenId" element={<DesignOptionScreen />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
}

export default function App() {
  return (
    <PrototypeProvider>
      <BrowserRouter>
        <ScrollAndTitleManager />
        <AppRoutes />
      </BrowserRouter>
    </PrototypeProvider>
  );
}
