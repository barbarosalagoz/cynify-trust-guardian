import { useDashboardStats, useAppointments, useSecurityIncidents, usePayments } from "@/hooks/useApiHooks";
import { useWorkflows, useWorkflowRuns, useJobs, useEvidence, useSystemHealth } from "@/hooks/useAutomationHooks";
import { recentActivity } from "@/data/demoData";
import {
  Users, CalendarDays, CreditCard, ShieldAlert, ScrollText, BarChart3,
  ArrowUpRight, Clock, FileText, Loader2, GitBranch, Cog, FileCheck,
  CheckCircle2, XCircle, Play, RefreshCw, AlertTriangle, Activity,
  Shield, Heart,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "react-router-dom";

const activityTypeColors: Record<string, string> = {
  status: "bg-primary", document: "bg-accent", consent: "bg-accent",
  patient: "bg-primary", incident: "bg-destructive", payment: "bg-[hsl(var(--cynify-success))]",
};

const DashboardPage = () => {
  const { data: stats, isLoading } = useDashboardStats();
  const { data: appointments = [] } = useAppointments();
  const { data: incidents = [] } = useSecurityIncidents();
  const { data: payments = [] } = usePayments();
  const { data: workflows = [] } = useWorkflows();
  const { data: runs = [] } = useWorkflowRuns();
  const { data: jobs = [] } = useJobs();
  const { data: evidence = [] } = useEvidence();
  const { data: health } = useSystemHealth();

  if (isLoading || !stats) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const upcomingAppts = appointments.filter(a => ["scheduled", "confirmed"].includes(a.status)).slice(0, 3);
  const pendingPays = payments.filter(p => p.status === "pending" || p.status === "partially_paid").slice(0, 3);
  const activeIncidents = incidents.filter(i => i.status !== "resolved" && i.status !== "closed");
  const runningRuns = runs.filter(r => r.status === "running");
  const failedJobs = jobs.filter(j => j.status === "failed" || j.status === "dead_letter");
  const recentEvidence = evidence.slice(0, 3);

  const healthStatus = health?.status || "healthy";
  const healthColor = healthStatus === "healthy" ? "text-[hsl(var(--cynify-success))]" : healthStatus === "degraded" ? "text-[hsl(var(--cynify-warning))]" : "text-destructive";
  const healthBg = healthStatus === "healthy" ? "bg-[hsl(var(--cynify-success))]/10" : healthStatus === "degraded" ? "bg-[hsl(var(--cynify-warning))]/10" : "bg-destructive/10";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Operational command center — Cynify Automation Engine</p>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${healthBg}`}>
          <Heart className={`h-4 w-4 ${healthColor}`} />
          <span className={`text-xs font-medium ${healthColor} capitalize`}>{healthStatus}</span>
        </div>
      </div>

      {/* System Health Bar */}
      {health && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <div className="card-stat">
            <GitBranch className="h-5 w-5 text-primary mb-2" />
            <p className="font-display text-2xl font-bold text-foreground">{health.workflows.active}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Active Workflows</p>
          </div>
          <div className="card-stat">
            <Play className="h-5 w-5 text-[hsl(var(--cynify-success))] mb-2" />
            <p className="font-display text-2xl font-bold text-foreground">{health.workflows.running}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Running Now</p>
          </div>
          <div className="card-stat">
            <Cog className="h-5 w-5 text-primary mb-2" />
            <p className="font-display text-2xl font-bold text-foreground">{health.job_queue.depth}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Queue Depth</p>
          </div>
          <div className="card-stat">
            <FileCheck className="h-5 w-5 text-[hsl(var(--cynify-success))] mb-2" />
            <p className="font-display text-2xl font-bold text-foreground">{health.evidence.collected_30d}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Evidence (30d)</p>
          </div>
          <div className="card-stat">
            <AlertTriangle className="h-5 w-5 text-[hsl(var(--cynify-warning))] mb-2" />
            <p className="font-display text-2xl font-bold text-foreground">{health.evidence.expiring_soon}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Expiring Soon</p>
          </div>
          <div className="card-stat">
            <XCircle className="h-5 w-5 text-destructive mb-2" />
            <p className="font-display text-2xl font-bold text-foreground">{health.job_queue.dead_letter}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Dead Letter</p>
          </div>
        </div>
      )}

      {/* Automation Status Row */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Running Workflows */}
        <div className="card-elevated p-4 border-primary/20">
          <div className="flex items-center gap-2 mb-3">
            <GitBranch className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">Workflow Runs</span>
          </div>
          {runningRuns.length > 0 ? runningRuns.slice(0, 2).map(run => (
            <div key={run.id} className="mb-3 last:mb-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm text-foreground font-medium truncate">{run.workflow_name}</p>
                <Badge variant="outline" className="text-[10px] text-primary">Running</Badge>
              </div>
              <Progress value={(run.steps_completed / run.steps_total) * 100} className="h-1.5 mb-1" />
              <p className="text-[10px] text-muted-foreground">{run.steps_completed}/{run.steps_total} steps · {run.triggered_by}</p>
            </div>
          )) : <p className="text-sm text-muted-foreground">No workflows currently running</p>}
          <Link to="/app/workflows" className="text-xs text-primary hover:underline flex items-center gap-1 mt-2">View all <ArrowUpRight className="h-3 w-3" /></Link>
        </div>

        {/* Failed Jobs */}
        <div className="card-elevated p-4 border-destructive/20">
          <div className="flex items-center gap-2 mb-3">
            <XCircle className="h-4 w-4 text-destructive" />
            <span className="text-sm font-medium text-foreground">Job Failures</span>
          </div>
          {failedJobs.length > 0 ? failedJobs.slice(0, 2).map(job => (
            <div key={job.id} className="mb-2 last:mb-0">
              <p className="text-sm text-foreground font-medium truncate">{job.name}</p>
              <p className="text-xs text-muted-foreground">Attempt {job.attempts}/{job.max_attempts} · {job.status === "dead_letter" ? "Dead letter" : "Failed"}</p>
            </div>
          )) : <p className="text-sm text-muted-foreground">No job failures</p>}
          <Link to="/app/jobs" className="text-xs text-primary hover:underline flex items-center gap-1 mt-2">View all <ArrowUpRight className="h-3 w-3" /></Link>
        </div>

        {/* Evidence Summary */}
        <div className="card-elevated p-4 border-[hsl(var(--cynify-success))]/20">
          <div className="flex items-center gap-2 mb-3">
            <FileCheck className="h-4 w-4 text-[hsl(var(--cynify-success))]" />
            <span className="text-sm font-medium text-foreground">Recent Evidence</span>
          </div>
          {recentEvidence.map(ev => (
            <div key={ev.id} className="mb-2 last:mb-0">
              <p className="text-sm text-foreground font-medium truncate">{ev.title}</p>
              <p className="text-xs text-muted-foreground">{ev.status} · {ev.category}</p>
            </div>
          ))}
          <Link to="/app/evidence" className="text-xs text-primary hover:underline flex items-center gap-1 mt-2">View all <ArrowUpRight className="h-3 w-3" /></Link>
        </div>
      </div>

      {/* Operations Row */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card-elevated p-4 border-destructive/30">
          <div className="flex items-center gap-2 mb-2"><ShieldAlert className="h-4 w-4 text-destructive" /><span className="text-sm font-medium text-foreground">Open Incidents</span></div>
          {activeIncidents.length > 0 ? activeIncidents.slice(0, 2).map(inc => (
            <div key={inc.id} className="mb-2 last:mb-0"><p className="text-sm text-foreground font-medium">{inc.title}</p><p className="text-xs text-muted-foreground">{inc.id} · {inc.severity} severity</p></div>
          )) : <p className="text-sm text-muted-foreground">No open incidents</p>}
          <Link to="/app/security-incidents" className="text-xs text-primary hover:underline flex items-center gap-1 mt-2">View all <ArrowUpRight className="h-3 w-3" /></Link>
        </div>
        <div className="card-elevated p-4 border-[hsl(var(--cynify-warning))]/30">
          <div className="flex items-center gap-2 mb-2"><CreditCard className="h-4 w-4 text-[hsl(var(--cynify-warning))]" /><span className="text-sm font-medium text-foreground">Pending Payments</span></div>
          {pendingPays.map(p => (<div key={p.id} className="mb-2 last:mb-0"><p className="text-sm text-foreground font-medium">{p.patient_name}</p><p className="text-xs text-muted-foreground">€{p.amount.toLocaleString()} · {p.status === "partially_paid" ? "Partial" : "Pending"}</p></div>))}
          <Link to="/app/payments" className="text-xs text-primary hover:underline flex items-center gap-1 mt-2">View all <ArrowUpRight className="h-3 w-3" /></Link>
        </div>
        <div className="card-elevated p-4">
          <div className="flex items-center gap-2 mb-2"><CalendarDays className="h-4 w-4 text-primary" /><span className="text-sm font-medium text-foreground">Upcoming Appointments</span></div>
          {upcomingAppts.length > 0 ? upcomingAppts.map(a => (
            <div key={a.id} className="mb-2 last:mb-0"><p className="text-sm text-foreground font-medium truncate">{a.patient_name} — {a.treatment_name}</p><p className="text-xs text-muted-foreground">{new Date(a.scheduled_at).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</p></div>
          )) : <p className="text-sm text-muted-foreground">No upcoming appointments</p>}
          <Link to="/app/appointments" className="text-xs text-primary hover:underline flex items-center gap-1 mt-2">View all <ArrowUpRight className="h-3 w-3" /></Link>
        </div>
      </div>

      {/* Activity + Quick Actions */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">Recent Activity</h3>
            <Link to="/app/audit-logs" className="text-xs text-primary hover:underline flex items-center gap-1">Audit log <ArrowUpRight className="h-3 w-3" /></Link>
          </div>
          <div className="space-y-3">
            {recentActivity.map(a => (
              <div key={a.id} className="flex items-start gap-3">
                <div className={`h-2 w-2 rounded-full mt-2 shrink-0 ${activityTypeColors[a.type] || "bg-muted-foreground"}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{a.action}</p>
                  <p className="text-xs text-muted-foreground truncate">{a.subject}</p>
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0">{a.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display font-semibold text-foreground mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { label: "Workflows", url: "/app/workflows", icon: GitBranch },
              { label: "Jobs", url: "/app/jobs", icon: Cog },
              { label: "Evidence", url: "/app/evidence", icon: FileCheck },
              { label: "Audit Log", url: "/app/audit-logs", icon: ScrollText },
              { label: "Incidents", url: "/app/security-incidents", icon: ShieldAlert },
              { label: "Settings", url: "/app/settings", icon: BarChart3 },
            ].map(ql => (
              <Link key={ql.label} to={ql.url} className="card-elevated p-4 flex flex-col items-center gap-2 text-center hover:border-primary/30 transition-colors">
                <ql.icon className="h-5 w-5 text-primary" />
                <span className="text-xs font-medium text-foreground">{ql.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
