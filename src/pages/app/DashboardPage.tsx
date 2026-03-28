import { dashboardStats, recentActivity } from "@/data/demoData";
import { Users, FileText, ClipboardCheck, Clock, AlertTriangle, Shield, Building2, BarChart3, Upload, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const stats = [
  { label: "Total Patients", value: dashboardStats.totalPatients, icon: Users, color: "text-primary" },
  { label: "New Intake Requests", value: dashboardStats.newIntakeRequests, icon: Upload, color: "text-cynify-teal" },
  { label: "Awaiting Review", value: dashboardStats.documentsAwaitingReview, icon: FileText, color: "text-cynify-warning" },
  { label: "Expiring Retention", value: dashboardStats.expiringRetention, icon: Clock, color: "text-destructive" },
  { label: "Open Incidents", value: dashboardStats.openIncidents, icon: AlertTriangle, color: "text-destructive" },
  { label: "Active Vendors", value: dashboardStats.vendorsActive, icon: Building2, color: "text-primary" },
];

const activityIcons: Record<string, string> = {
  upload: "text-primary", consent: "text-cynify-teal", intake: "text-cynify-success",
  incident: "text-destructive", retention: "text-cynify-warning", vendor: "text-muted-foreground",
};

const DashboardPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
      <p className="text-sm text-muted-foreground mt-1">Istanbul Dental Excellence — Overview</p>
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
      <span className="font-display text-4xl font-extrabold text-primary">{dashboardStats.readinessScore}</span>
    </div>

    {/* Stats grid */}
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((s, i) => (
        <div key={i} className="card-stat">
          <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
          <p className="font-display text-2xl font-bold text-foreground">{s.value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
        </div>
      ))}
    </div>

    {/* Consent + Activity */}
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="card-elevated p-5">
        <h3 className="font-display font-semibold text-foreground mb-4">Consent Completion</h3>
        <div className="space-y-3">
          {[
            { name: "GDPR Data Processing", pct: 97 },
            { name: "Medical Data Sharing", pct: 96 },
            { name: "Cross-Border Transfer", pct: 94 },
            { name: "Marketing Consent", pct: 49 },
          ].map((c, i) => (
            <div key={i}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-foreground">{c.name}</span>
                <span className="text-muted-foreground font-medium">{c.pct}%</span>
              </div>
              <Progress value={c.pct} className="h-1.5" />
            </div>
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
  </div>
);

export default DashboardPage;
