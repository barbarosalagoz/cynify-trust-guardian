import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { OrganizationProvider } from "@/contexts/OrganizationContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import PurchaseSuccessPage from "./pages/PurchaseSuccessPage";
import PurchaseFailedPage from "./pages/PurchaseFailedPage";
import { FORGOT_PASSWORD_PATH, RESET_PASSWORD_PATH } from "@/lib/authRoutes";
import OnboardingPage from "./pages/OnboardingPage";
import OrganizationSetupPage from "./pages/OrganizationSetupPage";
import ForcedPasswordPage from "./pages/ForcedPasswordPage";
import { WorkspaceRouteGate } from "@/components/auth/WorkspaceRouteGate";
import AppLayout from "./components/AppLayout";
import DashboardPage from "./pages/app/DashboardPage";
import AuditLogsPage from "./pages/app/AuditLogsPage";
import SecurityIncidentsPage from "./pages/app/SecurityIncidentsPage";
import SettingsPage from "./pages/app/SettingsPage";
import WorkflowsPage from "./pages/app/WorkflowsPage";
import JobsPage from "./pages/app/JobsPage";
import EvidencePage from "./pages/app/EvidencePage";
import SuperadminPage from "./pages/app/SuperadminPage";
import LeadsPage from "./pages/app/LeadsPage";
import PurchasesPage from "./pages/app/PurchasesPage";
import DeliveryRefundPage from "./pages/DeliveryRefundPage";
import DistanceSalesPage from "./pages/DistanceSalesPage";
import HomePage from "./pages/site/HomePage";
import WebinarPage from "./pages/site/WebinarPage";
import CookiePolicyPage from "./pages/legal/CookiePolicyPage";
import PrivacyNoticePage from "./pages/legal/PrivacyNoticePage";
import LegalInformationPage from "./pages/legal/LegalInformationPage";
import TermsPage from "./pages/legal/TermsPage";
import PrivacyPage from "./pages/legal/PrivacyPage";
import RefundsPage from "./pages/legal/RefundsPage";
import { CookieConsentProvider } from "@/components/consent/CookieConsentProvider";
import CookieConsentBanner from "@/components/consent/CookieConsentBanner";
import CookiePreferencesModal from "@/components/consent/CookiePreferencesModal";
import ConsentScriptLoader from "@/components/consent/ConsentScriptLoader";
import AiGovernanceServicePage from "./pages/site/AiGovernanceServicePage";
import CompliancePage from "./pages/site/CompliancePage";
import SiteEvidencePage from "./pages/site/EvidencePage";
import QuickCheckPage from "./pages/site/QuickCheckPage";
import AboutUsPage from "./pages/site/AboutUsPage";
import ContactUsPage from "./pages/site/ContactUsPage";
import SiteBlogPage from "./pages/site/BlogPage";
import BlogArticlePage from "./pages/site/BlogArticlePage";
import QuickScanPage from "./pages/site/QuickScanPage";
import ExpertReportPage from "./pages/site/ExpertReportPage";
import TrainingPage from "./pages/site/TrainingPage";
import PricingPage from "./pages/site/PricingPage";
import ComplianceProgrammePage from "./pages/site/ComplianceProgrammePage";
import FounderDiagnosticPage from "./pages/site/FounderDiagnosticPage";
import WorkflowSprintPage from "./pages/site/WorkflowSprintPage";
import AiEnablementPage from "./pages/site/AiEnablementPage";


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

/**
 * Audit finding B-2, the half of it the route table cannot express.
 *
 * A recovery link establishes a real session wherever it lands. Before this,
 * nothing watched for that: supabase-js consumed the `type=recovery` fragment,
 * the visitor ended up signed in on whatever page the project's Site URL
 * pointed at — usually the marketing homepage — and the single-use token was
 * spent with the password unchanged. The reset link appeared to do nothing.
 *
 * requestPasswordReset now sends people straight to /reset-password, so this
 * is the backstop for links that predate that change or that arrive via a
 * differently configured Site URL. It runs inside the router because it needs
 * to navigate, and it holds the user on the reset page until the password is
 * actually replaced.
 */
function PasswordRecoveryHold() {
  const { isPasswordRecovery } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (isPasswordRecovery && pathname !== RESET_PASSWORD_PATH) {
      navigate(RESET_PASSWORD_PATH, { replace: true });
    }
  }, [isPasswordRecovery, pathname, navigate]);

  return null;
}

function AppRoutes() {
  return (
    <>
    <PasswordRecoveryHold />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/ai-governance" element={<AiGovernanceServicePage />} />
      <Route path="/quick-scan" element={<QuickScanPage />} />
      <Route path="/mini-test" element={<QuickScanPage />} />
      <Route path="/expert-report" element={<ExpertReportPage />} />
      <Route path="/egitim" element={<TrainingPage />} />
      <Route path="/uyum-programi" element={<ComplianceProgrammePage />} />
      <Route path="/compliance-programme" element={<Navigate to="/uyum-programi" replace />} />
      <Route path="/founder-diagnostic" element={<FounderDiagnosticPage />} />
      <Route path="/workflow-sprint" element={<WorkflowSprintPage />} />
      <Route path="/ai-enablement" element={<AiEnablementPage />} />

      {/* Paddle returns the buyer here after a completed checkout. Not gated:
          the buyer is a customer, not necessarily a workspace user. */}
      <Route path="/purchase/success" element={<PurchaseSuccessPage />} />
      <Route path="/purchase/failed" element={<PurchaseFailedPage />} />

      <Route path="/pricing" element={<PricingPage />} />
      <Route path="/fiyatlandirma" element={<Navigate to="/pricing" replace />} />
      <Route path="/compliance" element={<CompliancePage />} />
      <Route path="/evidence" element={<SiteEvidencePage />} />
      {/* Built at its final /services path per the approved route restructure,
          so it does not need redirecting when the rest of the ladder moves. */}
      <Route path="/services/article50-quick-check" element={<QuickCheckPage />} />
      <Route path="/about" element={<AboutUsPage />} />
      <Route path="/contact" element={<ContactUsPage />} />
      <Route path="/blog" element={<SiteBlogPage />} />
      <Route path="/webinar" element={<WebinarPage />} />
      <Route path="/blog/:slug" element={<BlogArticlePage />} />
      <Route path="/login" element={<GuestLoginRoute />} />
      <Route path="/signup" element={<GuestSignUpRoute />} />
      {/* Password recovery. Deliberately outside WorkspaceRouteGate: a recovery
          session is authenticated, so the gate would route it to
          /change-password or /organization-setup before the user ever gets to
          set the password the link was issued for. */}
      <Route path={FORGOT_PASSWORD_PATH} element={<ForgotPasswordPage />} />
      <Route path={RESET_PASSWORD_PATH} element={<ResetPasswordPage />} />

      {/* Legal pages */}
      {/* Privacy consolidated onto /privacy (site audit B-1). Two different
          privacy policies were live: this route served a version with no AI
          transparency section, and it was the one listed in the sitemap.
          Edge-level 301s live in public/_redirects; these client-side
          redirects cover in-app navigation, which never reaches the edge. */}
      <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/refunds" element={<RefundsPage />} />
      <Route path="/delivery-and-refund" element={<DeliveryRefundPage />} />
      <Route path="/distance-sales-agreement" element={<DistanceSalesPage />} />
      <Route path="/tr/gizlilik-politikasi" element={<Navigate to="/privacy" replace />} />
      <Route path="/tr/teslimat-ve-iade-kosullari" element={<DeliveryRefundPage />} />
      <Route path="/tr/mesafeli-satis-sozlesmesi" element={<DistanceSalesPage />} />

      {/* Cookie policy (tr / en) */}
      <Route path="/tr/cerez-politikasi" element={<CookiePolicyPage lang="tr" />} />
      <Route path="/en/cookie-policy" element={<CookiePolicyPage lang="en" />} />

      {/* Privacy notice (tr / en) */}
      <Route path="/tr/gizlilik-ve-kvkk-aydinlatma-metni" element={<PrivacyNoticePage lang="tr" />} />
      <Route path="/en/privacy-notice" element={<PrivacyNoticePage lang="en" />} />

      {/* Legal information (tr / en) */}
      <Route path="/tr/yasal-bilgiler" element={<LegalInformationPage lang="tr" />} />
      <Route path="/en/legal-information" element={<LegalInformationPage lang="en" />} />

      {/* French locale retired — everything falls back to the Turkish homepage */}
      <Route path="/fr" element={<Navigate to="/" replace />} />
      <Route path="/fr/*" element={<Navigate to="/" replace />} />

      {/* Legacy marketing URLs */}
      <Route path="/demo" element={<Navigate to="/contact" replace />} />
      <Route path="/tr/demo" element={<Navigate to="/contact" replace />} />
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
          <Route path="workflows" element={<WorkflowsPage />} />
          <Route path="jobs" element={<JobsPage />} />
          <Route path="evidence" element={<EvidencePage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
          <Route path="security-incidents" element={<SecurityIncidentsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="superadmin" element={<SuperadminPage />} />
          <Route path="admin/leads" element={<LeadsPage />} />
          <Route path="admin/purchases" element={<PurchasesPage />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
    </>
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
