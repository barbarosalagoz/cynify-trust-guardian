import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import {
  GitBranch, ListChecks, FileCheck, ShieldAlert, ScrollText,
  ArrowUpRight, Activity, AlertTriangle, CheckCircle2, Clock,
} from "lucide-react";
import { useAuditLogs, useSecurityIncidents } from "@/hooks/useApiHooks";
import { useWorkflows, useJobs, useEvidence } from "@/hooks/useAutomationHooks";
import { demoOrganization } from "@/data/governanceDemoData";

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`card-elevated p-5 ${className}`}>{children}</div>
);

const Section = ({ icon: Icon, title, link, linkLabel, children }: { icon: any; title: string; link?: string; linkLabel?: string; children: React.ReactNode }) => (
  <Card>
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h3 className="font-display font-semibold text-sm text-foreground">{title}</h3>
      </div>
      {link && (
        <Link to={link} className="text-xs text-primary hover:underline flex items-center gap-1">
          {linkLabel ?? "View all"} <ArrowUpRight className="h-3 w-3" />
        </Link>
      )}
    </div>
    {children}
  </Card>
);

const severityTone: Record<string, string> = {
  info: "bg-primary/10 text-primary border-primary/20",
  warning: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
  critical: "bg-destructive/10 text-destructive border-destructive/20",
  low: "bg-muted text-muted-foreground",
  medium: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
  high: "bg-destructive/10 text-destructive border-destructive/20",
};

const DashboardPage = () => {
  const { data: auditLogs = [] } = useAuditLogs();
  const { data: incidents = [] } = useSecurityIncidents();
  const { data: workflows = [] } = useWorkflows();
  const { data: jobs = [] } = useJobs();
  const { data: evidence = [] } = useEvidence();

  const activeWorkflows = workflows.filter((w) => w.status === "active");
  const failedJobs = jobs.filter((j) => j.status === "failed" || j.status === "dead_letter");
  const verifiedEvidence = evidence.filter((e) => e.status === "verified");
  const expiringEvidence = evidence.filter((e) => e.status === "expired" || e.status === "failed");
  const openIncidents = incidents.filter((i) => !["resolved", "closed"].includes(i.status));

  const stats = [
    { icon: GitBranch, label: "Active workflows", value: activeWorkflows.length, tone: "text-primary", link: "/app/workflows" },
    { icon: FileCheck, label: "Verified evidence", value: verifiedEvidence.length, tone: "text-[hsl(var(--cynify-success))]", link: "/app/evidence" },
    { icon: AlertTriangle, label: "Evidence needing action", value: expiringEvidence.length, tone: "text-[hsl(var(--cynify-warning))]", link: "/app/evidence" },
    { icon: ShieldAlert, label: "Open risks", value: openIncidents.length, tone: "text-destructive", link: "/app/security-incidents" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Governance overview</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Readiness, evidence, actions and reporting for {demoOrganization.name}.
          </p>
        </div>
        <Badge variant="outline" className="text-xs font-normal">
          <Activity className="h-3 w-3 mr-1.5" /> {jobs.length} jobs tracked
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ icon: Icon, label, value, tone, link }) => (
          <Link key={label} to={link} className="block">
            <Card className="h-full hover:border-primary/40 transition-colors">
              <Icon className={`h-4 w-4 ${tone}`} />
              <p className="mt-3 text-2xl font-semibold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Section icon={ShieldAlert} title="Open risks" link="/app/security-incidents">
          {openIncidents.length === 0 ? (
            <p className="text-sm text-muted-foreground">No open risks. All findings are resolved or closed.</p>
          ) : (
            <ul className="space-y-3">
              {openIncidents.slice(0, 4).map((i) => (
                <li key={i.id} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-foreground truncate">{i.title}</p>
                    <p className="text-xs text-muted-foreground">{i.incident_type} · {i.id}</p>
                  </div>
                  <Badge variant="outline" className={`text-[10px] shrink-0 ${severityTone[i.severity] ?? ""}`}>{i.severity}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section icon={ListChecks} title="Automation health" link="/app/jobs" linkLabel="View jobs">
          <ul className="space-y-3 text-sm">
            <li className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-[hsl(var(--cynify-success))]" /> Completed jobs</span>
              <span className="text-foreground">{jobs.filter((j) => j.status === "completed").length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> Queued / running</span>
              <span className="text-foreground">{jobs.filter((j) => ["queued", "running", "retrying"].includes(j.status)).length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-muted-foreground flex items-center gap-2"><AlertTriangle className="h-3.5 w-3.5 text-destructive" /> Failed / dead letter</span>
              <span className="text-foreground">{failedJobs.length}</span>
            </li>
          </ul>
        </Section>
      </div>

      <Section icon={ScrollText} title="Recent audit activity" link="/app/audit-logs">
        <ul className="divide-y divide-border/60">
          {auditLogs.slice(0, 6).map((log) => (
            <li key={log.id} className="py-2.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-foreground truncate">{log.details ?? log.action}</p>
                <p className="text-xs text-muted-foreground">{log.actor_name} · {new Date(log.timestamp).toLocaleString()}</p>
              </div>
              <Badge variant="outline" className={`text-[10px] shrink-0 ${severityTone[log.severity] ?? ""}`}>{log.severity}</Badge>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
};

export default DashboardPage;
