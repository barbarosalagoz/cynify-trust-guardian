import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/LoginPage";
import AppLayout from "./components/AppLayout";
import DashboardPage from "./pages/app/DashboardPage";
import PatientsPage from "./pages/app/PatientsPage";
import DocumentsPage from "./pages/app/DocumentsPage";
import ConsentsPage from "./pages/app/ConsentsPage";
import RetentionPage from "./pages/app/RetentionPage";
import IncidentsPage from "./pages/app/IncidentsPage";
import VendorsPage from "./pages/app/VendorsPage";
import EvidencePage from "./pages/app/EvidencePage";
import ReadinessPage from "./pages/app/ReadinessPage";
import AssessmentsPage from "./pages/app/AssessmentsPage";
import PocPage from "./pages/app/PocPage";
import CustomerSuccessPage from "./pages/app/CustomerSuccessPage";
import ReportsPage from "./pages/app/ReportsPage";
import TeamPage from "./pages/app/TeamPage";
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
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="patients" element={<PatientsPage />} />
            <Route path="documents" element={<DocumentsPage />} />
            <Route path="consents" element={<ConsentsPage />} />
            <Route path="retention" element={<RetentionPage />} />
            <Route path="incidents" element={<IncidentsPage />} />
            <Route path="vendors" element={<VendorsPage />} />
            <Route path="evidence" element={<EvidencePage />} />
            <Route path="readiness" element={<ReadinessPage />} />
            <Route path="assessments" element={<AssessmentsPage />} />
            <Route path="poc" element={<PocPage />} />
            <Route path="success" element={<CustomerSuccessPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="team" element={<TeamPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
