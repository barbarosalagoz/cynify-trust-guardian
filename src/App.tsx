import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/LoginPage";
import SignUpPage from "./pages/SignUpPage";
import OnboardingPage from "./pages/OnboardingPage";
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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="patients" element={<PatientsPage />} />
            <Route path="patients/:id" element={<PatientDetailPage />} />
            <Route path="appointments" element={<AppointmentsPage />} />
            <Route path="treatments" element={<TreatmentsPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="security-incidents" element={<SecurityIncidentsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
