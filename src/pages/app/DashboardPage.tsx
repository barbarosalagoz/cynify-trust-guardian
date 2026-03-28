import { dashboardStats, recentActivity, cases, caseStatuses, patients, incidents, consents } from "@/data/demoData";
import { Users, Briefcase, Building2, Hospital, FileText, Clock, AlertTriangle, Shield, BarChart3, ArrowUpRight, Stethoscope, ClipboardCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";

const stats = [
  { label: "Active Cases", value: dashboardStats.activeCases, icon: Briefcase, color: "text-primary", link: "/app/cases" },
  { label: "Partner Companies", value: dashboardStats.partnerCompanies, icon: Building2, color: "text-cynify-teal", link: "/app/companies" },
  { label: "Partner Hospitals", value: dashboardStats.partnerHospitals, icon: Hospital, color: "text-accent", link: "/app/hospitals" },
  { label: "Total Patients", value: dashboardStats.totalPatients, icon: Users, color: "text-primary", link: "/app/patients" },
  { label: "Docs Awaiting Review", value: dashboardStats.documentsAwaitingReview, icon: FileText, color: "text-cynify-warning", link: "/app/documents" },
  { label: "Open Incidents", value: dashboardStats.openIncidents, icon: AlertTriangle, color: "text-destructive", link: "/app/incidents" },
];

const activityIcons: Record<string, string> = {
  upload: "text-primary", consent: "text-cynify-teal", intake: "text-cynify-success", status: "text-accent",
  incident: "text-destructive", retention: "text-cynify-warning", vendor: "text-muted-foreground",
};

const getStatusLabel = (key: string) => caseStatuses.find((s) => s.key === key)?.label || key;

const quickLinks = [
  { label: "Add Patient", url: "/app/patients", icon: Users },
  { label: "Create Case", url: "/app/cases", icon: Briefcase },
  { label: "View Documents", url: "/app/documents", icon: FileText },
  { label: "Report Incident", url: "/app/incidents", icon: AlertTriangle },
  { label: "Team & Roles", url: "/app/team", icon: Stethoscope },
  { label: "Readiness Score", url: "/app/readiness", icon: BarChart3 },
];

const DashboardPage = () => {
  const pendingConsents = consents.reduce((sum, c) => sum + c.pending, 0);
  const activeIncidents = incidents.filter((i) => i.status !== "resolved").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Istanbul Dental Excellence — Operational Overview</p>
      </div>

      {/* Readiness banner */}
      <div className="card-elevated p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <BarChart3 className="h-7 w-7 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-display text-lg font-bold text-foreground">Readiness Score</span>
            <Badge className="bg-cynify-success/10 text-cynify-success border-cynify-success/20">Good</Badge>
          </div>
          <Progress value={dashboardStats.readinessScore} className="h-2 mb-1" />
          <p className="text-xs text-muted-foreground">{dashboardStats.readinessScore}/100 — Consent and access control leading. Retention setup needs attention.</p>
        </div>
        <Link to="/app/readiness" className="font-display text-4xl font-extrabold text-primary hover:underline">{dashboardStats.readinessScore}</Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((s, i) => (
          <Link key={i} to={s.link} className="card-stat hover:border-primary/30 transition-colors">
            <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
            <p className="font-display text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </Link>
        ))}
      </div>

      {/* Attention needed */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card-elevated p-4 border-cynify-warning/30">
          <div className="flex items-center gap-2 mb-2">
            <ClipboardCheck className="h-4 w-4 text-cynify-warning" />
            <span className="text-sm font-medium text-foreground">Pending Consents</span>
          </div>
          <p className="font-display text-2xl font-bold text-foreground">{pendingConsents}</p>
          <Link to="/app/consents" className="text-xs text-primary hover:underline flex items-center gap-1 mt-1">
            Review consents <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="card-elevated p-4 border-destructive/30">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <span className="text-sm font-medium text-foreground">Active Incidents</span>
          </div>
          <p className="font-display text-2xl font-bold text-foreground">{activeIncidents}</p>
          <Link to="/app/incidents" className="text-xs text-primary hover:underline flex items-center gap-1 mt-1">
            View incidents <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="card-elevated p-4 border-cynify-warning/30">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-4 w-4 text-cynify-warning" />
            <span className="text-sm font-medium text-foreground">Retention Alerts</span>
          </div>
          <p className="font-display text-2xl font-bold text-foreground">{dashboardStats.expiringRetention}</p>
          <Link to="/app/retention" className="text-xs text-primary hover:underline flex items-center gap-1 mt-1">
            View retention <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Cases + Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">Recent Cases</h3>
            <Link to="/app/cases" className="text-xs text-primary hover:underline flex items-center gap-1">View all <ArrowUpRight className="h-3 w-3" /></Link>
          </div>
          <div className="space-y-3">
            {cases.slice(0, 4).map((c) => (
              <Link key={c.id} to={`/app/cases/${c.id}`} className="flex items-start gap-3 p-2.5 rounded-lg bg-muted/30 hover:bg-muted/60 transition-colors">
                <Briefcase className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground font-medium truncate">{c.patientName} — {c.service}</p>
                  <p className="text-xs text-muted-foreground">{c.referringCompanyName} → {c.hospitalName}</p>
                </div>
                <Badge variant="outline" className="text-[10px] shrink-0">{getStatusLabel(c.status)}</Badge>
              </Link>
            ))}
          </div>
        </div>

        <div className="card-elevated p-5">
          <h3 className="font-display font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {recentActivity.slice(0, 5).map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <div className={`h-2 w-2 rounded-full mt-2 shrink-0 ${activityIcons[a.type] || "text-muted-foreground"} bg-current`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{a.action}</p>
                  <p className="text-xs text-muted-foreground truncate">{a.subject}</p>
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div>
        <h3 className="font-display font-semibold text-foreground mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickLinks.map((ql) => (
            <Link key={ql.label} to={ql.url} className="card-elevated p-4 flex flex-col items-center gap-2 text-center hover:border-primary/30 transition-colors">
              <ql.icon className="h-5 w-5 text-primary" />
              <span className="text-xs font-medium text-foreground">{ql.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Security posture */}
      <div className="card-elevated p-4 bg-muted/30 border-dashed">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary shrink-0" />
          <p className="text-xs text-muted-foreground">
            <strong>Security posture:</strong> All document access is audit-logged. Partner visibility is controlled per-case with consent-aware data sharing. This workspace operates under a least-privilege access model with multi-tenant data isolation.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
