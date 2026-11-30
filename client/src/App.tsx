import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PrototypeProvider } from "./context/PrototypeContext";
import { PublicLayout } from "./layouts/PublicLayout";
import { AdminLayout } from "./layouts/AdminLayout";
import { FieldLayout } from "./layouts/FieldLayout";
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
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { CrmPage } from "./pages/admin/CrmPage";
import { FieldReviewPage } from "./pages/admin/FieldReviewPage";
import { ConsentRegistryPage } from "./pages/admin/ConsentRegistryPage";
import { CmsPage } from "./pages/admin/CmsPage";
import { UniversityReviewPage } from "./pages/admin/UniversityReviewPage";
import { AuditLogPage } from "./pages/admin/AuditLogPage";
import { FieldHomePage } from "./pages/field/FieldHomePage";
import { FieldEntryFormPage } from "./pages/field/FieldEntryFormPage";
import { PrototypesIndexPage } from "./pages/prototypes/PrototypesIndexPage";
import { DesignOptionScreen } from "./pages/prototypes/DesignOptionScreens";

export function AppRoutes() {
  return (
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
      </Route>

      <Route path="/prototypes" element={<PrototypesIndexPage />} />
      <Route path="/prototypes/:designId/:screenId" element={<DesignOptionScreen />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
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
