import { useDashboardStats, useAppointments, useSecurityIncidents, usePayments, useAuditLogs } from "@/hooks/useApiHooks";
import { recentActivity } from "@/data/demoData";
import { Users, CalendarDays, CreditCard, ShieldAlert, ScrollText, BarChart3, ArrowUpRight, Clock, FileText, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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

  if (isLoading || !stats) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const upcomingAppts = appointments.filter(a => ["scheduled", "confirmed"].includes(a.status)).slice(0, 4);
  const pendingPays = payments.filter(p => p.status === "pending" || p.status === "partially_paid").slice(0, 3);
  const activeIncidents = incidents.filter(i => i.status !== "resolved" && i.status !== "closed");

  const statCards = [
    { label: "Total Patients", value: stats.totalPatients, icon: Users, color: "text-primary", link: "/app/patients" },
    { label: "Active Journeys", value: stats.activeJourneys, icon: BarChart3, color: "text-accent", link: "/app/patients" },
    { label: "Upcoming Appointments", value: stats.upcomingAppointments, icon: CalendarDays, color: "text-primary", link: "/app/appointments" },
    { label: "Pending Payments", value: stats.pendingPayments, icon: CreditCard, color: "text-[hsl(var(--cynify-warning))]", link: "/app/payments" },
    { label: "Open Incidents", value: stats.openIncidents, icon: ShieldAlert, color: "text-destructive", link: "/app/security-incidents" },
    { label: "Docs Awaiting Review", value: stats.documentsAwaitingReview, icon: FileText, color: "text-primary", link: "/app/patients" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Operational overview — Istanbul Dental Excellence</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((s, i) => (
          <Link key={i} to={s.link} className="card-stat hover:border-primary/30 transition-colors">
            <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
            <p className="font-display text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </Link>
        ))}
      </div>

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
        <div className="card-elevated p-4 border-[hsl(var(--cynify-warning))]/30">
          <div className="flex items-center gap-2 mb-2"><Clock className="h-4 w-4 text-[hsl(var(--cynify-warning))]" /><span className="text-sm font-medium text-foreground">Retention Alerts</span></div>
          <p className="font-display text-2xl font-bold text-foreground">{stats.retentionAlerts}</p>
          <p className="text-xs text-muted-foreground mt-1">Documents approaching retention expiry</p>
          <Link to="/app/audit-logs" className="text-xs text-primary hover:underline flex items-center gap-1 mt-2">Review in audit log <ArrowUpRight className="h-3 w-3" /></Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-foreground">Upcoming Appointments</h3>
            <Link to="/app/appointments" className="text-xs text-primary hover:underline flex items-center gap-1">View all <ArrowUpRight className="h-3 w-3" /></Link>
          </div>
          <div className="space-y-3">
            {upcomingAppts.map(a => (
              <div key={a.id} className="flex items-start gap-3 p-2.5 rounded-lg bg-muted/30">
                <CalendarDays className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground font-medium truncate">{a.patient_name} — {a.treatment_name}</p>
                  <p className="text-xs text-muted-foreground">{new Date(a.scheduled_at).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {a.assigned_doctor_name}</p>
                </div>
                <Badge variant="outline" className="text-[10px] shrink-0">{a.status}</Badge>
              </div>
            ))}
            {upcomingAppts.length === 0 && <p className="text-sm text-muted-foreground">No upcoming appointments.</p>}
          </div>
        </div>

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
      </div>

      <div>
        <h3 className="font-display font-semibold text-foreground mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: "Add Patient", url: "/app/patients", icon: Users },
            { label: "Schedule Appointment", url: "/app/appointments", icon: CalendarDays },
            { label: "Record Payment", url: "/app/payments", icon: CreditCard },
            { label: "Report Incident", url: "/app/security-incidents", icon: ShieldAlert },
            { label: "View Audit Log", url: "/app/audit-logs", icon: ScrollText },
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
  );
};

export default DashboardPage;
