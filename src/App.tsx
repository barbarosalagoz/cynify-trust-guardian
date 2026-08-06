import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { CookieConsentProvider } from "@/components/consent/CookieConsentProvider";
import CookieConsentBanner from "@/components/consent/CookieConsentBanner";
import CookiePreferencesModal from "@/components/consent/CookiePreferencesModal";
import ConsentScriptLoader from "@/components/consent/ConsentScriptLoader";
import AppLayout from "@/components/AppLayout";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";
import AboutUsPage from "./pages/site/AboutUsPage";
import AiGovernanceServicePage from "./pages/site/AiGovernanceServicePage";
import BlogArticlePage from "./pages/site/BlogArticlePage";
import SiteBlogPage from "./pages/site/BlogPage";
import CompliancePage from "./pages/site/CompliancePage";
import ContactUsPage from "./pages/site/ContactUsPage";
import HomePage from "./pages/site/HomePage";
import CookiePolicyPage from "./pages/legal/CookiePolicyPage";
import PrivacyNoticePage from "./pages/legal/PrivacyNoticePage";
import AiSystemsPage from "./pages/app/AiSystemsPage";

import AssessmentsPage from "./pages/app/AssessmentsPage";

import AssessmentDetailPage from "./pages/app/AssessmentDetailPage";
import DashboardPage from "./pages/app/DashboardPage";
import GovernanceEvidencePage from "./pages/app/GovernanceEvidencePage";
import GovernanceModulePage from "./pages/app/GovernanceModulePage";
import LeadsPage from "./pages/app/LeadsPage";
import SuperadminPage from "./pages/app/SuperadminPage";
import DeliveryRefundPage from "./pages/DeliveryRefundPage";
import DistanceSalesPage from "./pages/DistanceSalesPage";
import LoginPage from "./pages/LoginPage";
import NotFound from "./pages/NotFound";
import OnboardingPage from "./pages/OnboardingPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import SignUpPage from "./pages/SignUpPage";

const queryClient = new QueryClient();

function ProtectedAppRoute() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { data: workspace, isLoading: workspaceLoading } = useCurrentWorkspace();

  if (authLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (workspaceLoading) return null;

  return workspace ? <AppLayout /> : <Navigate to="/onboarding" replace />;
}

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

function AuthenticatedOnboardingRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? <OnboardingPage /> : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/ai-governance" element={<AiGovernanceServicePage />} />
      <Route path="/compliance" element={<CompliancePage />} />
      <Route path="/about" element={<AboutUsPage />} />
      <Route path="/contact" element={<ContactUsPage />} />
      <Route path="/blog" element={<SiteBlogPage />} />
      <Route path="/blog/:slug" element={<BlogArticlePage />} />
      <Route path="/login" element={<GuestLoginRoute />} />
      <Route path="/signup" element={<GuestSignUpRoute />} />
      <Route path="/onboarding" element={<AuthenticatedOnboardingRoute />} />

      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/delivery-and-refund" element={<DeliveryRefundPage />} />
      <Route path="/distance-sales-agreement" element={<DistanceSalesPage />} />
      <Route path="/tr/gizlilik-politikasi" element={<PrivacyPolicyPage />} />
      <Route path="/tr/teslimat-ve-iade-kosullari" element={<DeliveryRefundPage />} />
      <Route path="/tr/mesafeli-satis-sozlesmesi" element={<DistanceSalesPage />} />

      <Route path="/tr/cerez-politikasi" element={<CookiePolicyPage lang="tr" />} />
      <Route path="/en/cookie-policy" element={<CookiePolicyPage lang="en" />} />
      <Route path="/fr/politique-de-cookies" element={<CookiePolicyPage lang="fr" />} />

      <Route
        path="/tr/gizlilik-ve-kvkk-aydinlatma-metni"
        element={<PrivacyNoticePage lang="tr" />}
      />
      <Route path="/en/privacy-notice" element={<PrivacyNoticePage lang="en" />} />
      <Route
        path="/fr/politique-de-confidentialite"
        element={<PrivacyNoticePage lang="fr" />}
      />

      <Route path="/demo" element={<Navigate to="/contact" replace />} />
      <Route path="/tr/demo" element={<Navigate to="/contact" replace />} />
      <Route path="/pricing" element={<Navigate to="/ai-governance#pricing" replace />} />
      <Route path="/tr/ai-yonetisimi" element={<Navigate to="/ai-governance" replace />} />
      <Route path="/tr/hakkimizda" element={<Navigate to="/about" replace />} />
      <Route path="/tr/iletisim" element={<Navigate to="/contact" replace />} />

      <Route path="/app" element={<ProtectedAppRoute />}>
        <Route index element={<DashboardPage />} />
        <Route path="ai-systems" element={<AiSystemsPage />} />
        <Route path="assessments" element={<AssessmentsPage />} />

        <Route path="assessments/:assessmentId" element={<AssessmentDetailPage />} />
        <Route
          path="frameworks"
          element={<GovernanceModulePage module="frameworks" />}
        />
        <Route path="evidence" element={<GovernanceEvidencePage />} />
        <Route path="risks" element={<GovernanceModulePage module="risks" />} />
        <Route path="actions" element={<GovernanceModulePage module="actions" />} />
        <Route path="reviews" element={<GovernanceModulePage module="reviews" />} />
        <Route path="reports" element={<GovernanceModulePage module="reports" />} />
        <Route
          path="audit-logs"
          element={<GovernanceModulePage module="audit-logs" />}
        />
        <Route path="team" element={<GovernanceModulePage module="team" />} />
        <Route path="settings" element={<GovernanceModulePage module="settings" />} />

        <Route path="patients" element={<Navigate to="/app/ai-systems" replace />} />
        <Route path="patients/:id" element={<Navigate to="/app/ai-systems" replace />} />
        <Route path="appointments" element={<Navigate to="/app/assessments" replace />} />
        <Route path="treatments" element={<Navigate to="/app/actions" replace />} />
        <Route path="payments" element={<Navigate to="/app/settings" replace />} />
        <Route path="workflows" element={<Navigate to="/app/actions" replace />} />
        <Route path="jobs" element={<Navigate to="/app/assessments" replace />} />
        <Route path="security-incidents" element={<Navigate to="/app/risks" replace />} />
        <Route path="documents" element={<Navigate to="/app/evidence" replace />} />
        <Route path="consents" element={<Navigate to="/app/frameworks" replace />} />

        <Route path="superadmin" element={<SuperadminPage />} />
        <Route path="admin/leads" element={<LeadsPage />} />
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
          <BrowserRouter>
            <CookieConsentProvider>
              <ConsentScriptLoader />
              <AppRoutes />
              <CookieConsentBanner />
              <CookiePreferencesModal />
            </CookieConsentProvider>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
