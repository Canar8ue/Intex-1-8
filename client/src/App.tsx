import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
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
import { PrivacyPolicyPage } from "./pages/public/PrivacyPolicyPage";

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
const FieldReviewPage = lazy(() =>
  import("./pages/admin/FieldReviewPage").then((m) => ({ default: m.FieldReviewPage }))
);
const ConsentRegistryPage = lazy(() =>
  import("./pages/admin/ConsentRegistryPage").then((m) => ({ default: m.ConsentRegistryPage }))
);
const CmsPage = lazy(() =>
  import("./pages/admin/CmsPage").then((m) => ({ default: m.CmsPage }))
);
const UniversityReviewPage = lazy(() =>
  import("./pages/admin/UniversityReviewPage").then((m) => ({ default: m.UniversityReviewPage }))
);
const AuditLogPage = lazy(() =>
  import("./pages/admin/AuditLogPage").then((m) => ({ default: m.AuditLogPage }))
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

function RouteFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-[#4E5D6C]" role="status">
      Loading...
    </div>
  );
}

export function AppRoutes() {
  return (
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
          <Route path="/university-board" element={<UniversityBoardPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="login" element={<AdminLoginPage />} />
          <Route path="mail" element={<AdminMailPage />} />
          <Route path="crm" element={<CrmPage />} />
          <Route path="field-review" element={<FieldReviewPage />} />
          <Route path="consent" element={<ConsentRegistryPage />} />
          <Route path="cms" element={<CmsPage />} />
          <Route path="university" element={<UniversityReviewPage />} />
          <Route path="audit" element={<AuditLogPage />} />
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
  );
}

export default function App() {
  return (
    <PrototypeProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </PrototypeProvider>
  );
}
