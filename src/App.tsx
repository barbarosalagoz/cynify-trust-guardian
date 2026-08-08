import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { OrganizationProvider } from "@/contexts/OrganizationContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import OnboardingPage from "./pages/OnboardingPage";
import OrganizationSetupPage from "./pages/OrganizationSetupPage";
import ForcedPasswordPage from "./pages/ForcedPasswordPage";
import { WorkspaceRouteGate } from "@/components/auth/WorkspaceRouteGate";
import AppLayout from "./components/AppLayout";
import DashboardPage from "./pages/app/DashboardPage";
import PatientsPage from "./pages/app/PatientsPage";
import PatientDetailPage from "./pages/app/PatientDetailPage";
import AppointmentsPage from "./pages/app/AppointmentsPage";
import TreatmentsPage from "./pages/app/TreatmentsPage";
import PaymentsPage from "./pages/app/PaymentsPage";
import AuditLogsPage from "./pages/app/AuditLogsPage";
import SecurityIncidentsPage from "./pages/app/SecurityIncidentsPage";
import SettingsPage from "./pages/app/SettingsPage";
import WorkflowsPage from "./pages/app/WorkflowsPage";
import JobsPage from "./pages/app/JobsPage";
import EvidencePage from "./pages/app/EvidencePage";
import SuperadminPage from "./pages/app/SuperadminPage";
import LeadsPage from "./pages/app/LeadsPage";
import DocumentsPage from "./pages/app/DocumentsPage";
import ConsentsPage from "./pages/app/ConsentsPage";
import ReportsPage from "./pages/app/ReportsPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import DeliveryRefundPage from "./pages/DeliveryRefundPage";
import DistanceSalesPage from "./pages/DistanceSalesPage";
import HomePage from "./pages/site/HomePage";
import WebinarPage from "./pages/site/WebinarPage";
import CookiePolicyPage from "./pages/legal/CookiePolicyPage";
import PrivacyNoticePage from "./pages/legal/PrivacyNoticePage";
import { CookieConsentProvider } from "@/components/consent/CookieConsentProvider";
import CookieConsentBanner from "@/components/consent/CookieConsentBanner";
import CookiePreferencesModal from "@/components/consent/CookiePreferencesModal";
import ConsentScriptLoader from "@/components/consent/ConsentScriptLoader";
import AiGovernanceServicePage from "./pages/site/AiGovernanceServicePage";
import CompliancePage from "./pages/site/CompliancePage";
import AboutUsPage from "./pages/site/AboutUsPage";
import ContactUsPage from "./pages/site/ContactUsPage";
import SiteBlogPage from "./pages/site/BlogPage";
import BlogArticlePage from "./pages/site/BlogArticlePage";
import QuickScanPage from "./pages/site/QuickScanPage";
import ExpertReportPage from "./pages/site/ExpertReportPage";

const queryClient = new QueryClient();

function GuestLoginRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/app" replace /> : <LoginPage />;
}

function GuestSignUpRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <Navigate to="/app" replace /> : <SignUpPage />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/ai-governance" element={<AiGovernanceServicePage />} />
      <Route path="/quick-scan" element={<QuickScanPage />} />
      <Route path="/expert-report" element={<ExpertReportPage />} />
      <Route path="/compliance" element={<CompliancePage />} />
      <Route path="/about" element={<AboutUsPage />} />
      <Route path="/contact" element={<ContactUsPage />} />
      <Route path="/blog" element={<SiteBlogPage />} />
      <Route path="/webinar" element={<WebinarPage />} />
      <Route path="/blog/:slug" element={<BlogArticlePage />} />
      <Route path="/login" element={<GuestLoginRoute />} />
      <Route path="/signup" element={<GuestSignUpRoute />} />

      {/* Legal pages */}
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/delivery-and-refund" element={<DeliveryRefundPage />} />
      <Route path="/distance-sales-agreement" element={<DistanceSalesPage />} />
      <Route path="/tr/gizlilik-politikasi" element={<PrivacyPolicyPage />} />
      <Route path="/tr/teslimat-ve-iade-kosullari" element={<DeliveryRefundPage />} />
      <Route path="/tr/mesafeli-satis-sozlesmesi" element={<DistanceSalesPage />} />

      {/* Cookie policy (tr / en / fr) */}
      <Route path="/tr/cerez-politikasi" element={<CookiePolicyPage lang="tr" />} />
      <Route path="/en/cookie-policy" element={<CookiePolicyPage lang="en" />} />
      <Route path="/fr/politique-de-cookies" element={<CookiePolicyPage lang="fr" />} />

      {/* Privacy notice (tr / en / fr) */}
      <Route path="/tr/gizlilik-ve-kvkk-aydinlatma-metni" element={<PrivacyNoticePage lang="tr" />} />
      <Route path="/en/privacy-notice" element={<PrivacyNoticePage lang="en" />} />
      <Route path="/fr/politique-de-confidentialite" element={<PrivacyNoticePage lang="fr" />} />

      {/* Legacy marketing URLs */}
      <Route path="/demo" element={<Navigate to="/contact" replace />} />
      <Route path="/tr/demo" element={<Navigate to="/contact" replace />} />
      <Route path="/pricing" element={<Navigate to="/ai-governance#pricing" replace />} />
      <Route path="/tr/ai-yonetisimi" element={<Navigate to="/ai-governance" replace />} />
      <Route path="/tr/hakkimizda" element={<Navigate to="/about" replace />} />
      <Route path="/tr/iletisim" element={<Navigate to="/contact" replace />} />

      {/* Workspace routes — governed by the canonical state machine */}
      <Route element={<WorkspaceRouteGate />}>
        <Route path="/change-password" element={<ForcedPasswordPage />} />
        <Route path="/organization-setup" element={<OrganizationSetupPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="patients" element={<PatientsPage />} />
          <Route path="patients/:id" element={<PatientDetailPage />} />
          <Route path="appointments" element={<AppointmentsPage />} />
          <Route path="treatments" element={<TreatmentsPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="workflows" element={<WorkflowsPage />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="evidence" element={<EvidencePage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
          <Route path="security-incidents" element={<SecurityIncidentsPage />} />
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="consents" element={<ConsentsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="superadmin" element={<SuperadminPage />} />
          <Route path="admin/leads" element={<LeadsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <LanguageProvider>
        <AuthProvider>
          <OrganizationProvider>
            <BrowserRouter>
              <CookieConsentProvider>
                <ConsentScriptLoader />
                <AppRoutes />
                <CookieConsentBanner />
                <CookiePreferencesModal />
              </CookieConsentProvider>
            </BrowserRouter>
          </OrganizationProvider>
        </AuthProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
