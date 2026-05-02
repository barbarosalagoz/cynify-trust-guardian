import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Shield, ClipboardList, FileCheck, AlertTriangle, Clock, Activity,
  ArrowUpRight, GitBranch, Cog, ScrollText, ShieldAlert, BarChart3,
  Upload, Plus, UserPlus, FileText, CheckCircle2, Building2, Layers,
} from "lucide-react";

type Framework = "nis2" | "soc2" | "multi";

const FRAMEWORKS: { id: Framework; label: string }[] = [
  { id: "nis2", label: "NIS2" },
  { id: "soc2", label: "SOC 2" },
  { id: "multi", label: "Multi-Framework" },
];

const KPI_NIS2 = [
  { icon: Shield, value: "68%", label: "NIS2 Readiness Score", sub: "Current readiness", tone: "text-primary" },
  { icon: ClipboardList, value: "24", label: "Open Actions", sub: "Tasks requiring owner", tone: "text-primary" },
  { icon: FileCheck, value: "86", label: "Evidence Items", sub: "Collected this quarter", tone: "text-[hsl(var(--cynify-success))]" },
  { icon: AlertTriangle, value: "5", label: "High Risk Areas", sub: "Needs attention", tone: "text-destructive" },
  { icon: Clock, value: "7", label: "Expiring Evidence", sub: "Review required", tone: "text-[hsl(var(--cynify-warning))]" },
  { icon: Activity, value: "2", label: "Open Incidents", sub: "Security events", tone: "text-destructive" },
];

const KPI_SOC2 = [
  { icon: Shield, value: "62%", label: "SOC 2 Readiness Score", sub: "Current readiness", tone: "text-primary" },
  { icon: ClipboardList, value: "31", label: "Open Controls", sub: "Controls requiring action", tone: "text-primary" },
  { icon: FileCheck, value: "74", label: "Evidence Items", sub: "Collected for audit", tone: "text-[hsl(var(--cynify-success))]" },
  { icon: FileText, value: "6", label: "Policy Gaps", sub: "Documents missing or outdated", tone: "text-[hsl(var(--cynify-warning))]" },
  { icon: Building2, value: "9", label: "Vendor Reviews", sub: "Pending security reviews", tone: "text-[hsl(var(--cynify-warning))]" },
  { icon: ScrollText, value: "12", label: "Audit Requests", sub: "Auditor evidence requests", tone: "text-primary" },
];

const KPI_MULTI = [
  { icon: Shield, value: "65%", label: "Combined Readiness", sub: "NIS2 + SOC 2 average", tone: "text-primary" },
  { icon: Layers, value: "2", label: "Active Frameworks", sub: "NIS2 · SOC 2", tone: "text-primary" },
  { icon: ClipboardList, value: "55", label: "Open Actions", sub: "Across frameworks", tone: "text-primary" },
  { icon: FileCheck, value: "160", label: "Shared Evidence", sub: "Reused across frameworks", tone: "text-[hsl(var(--cynify-success))]" },
  { icon: AlertTriangle, value: "8", label: "High Risk Areas", sub: "Combined view", tone: "text-destructive" },
  { icon: Activity, value: "4", label: "Open Incidents", sub: "Security events", tone: "text-destructive" },
];

const NIS2_WORKFLOW = [
  { name: "Gap Assessment", status: "70% complete", value: 70, tone: "bg-primary" },
  { name: "Evidence Collection", status: "In progress", value: 45, tone: "bg-primary" },
  { name: "Management Review", status: "Pending", value: 10, tone: "bg-[hsl(var(--cynify-warning))]" },
  { name: "Remediation Plan", status: "Open", value: 5, tone: "bg-muted-foreground" },
];

const SOC2_WORKFLOW = [
  { name: "Scope Definition", status: "In progress", value: 60, tone: "bg-primary" },
  { name: "Control Mapping", status: "55% complete", value: 55, tone: "bg-primary" },
  { name: "Evidence Collection", status: "In progress", value: 40, tone: "bg-primary" },
  { name: "Internal Review", status: "Pending", value: 15, tone: "bg-[hsl(var(--cynify-warning))]" },
  { name: "Auditor Request Prep", status: "Not started", value: 0, tone: "bg-muted-foreground" },
];

const NIS2_ACTIONS = [
  "Assign owner for incident response policy",
  "Upload access review evidence",
  "Review backup recovery control",
  "Complete supplier risk questionnaire",
];

const SOC2_ACTIONS = [
  "Upload access review evidence",
  "Complete vendor risk review",
  "Review incident response policy",
  "Add backup recovery test evidence",
  "Assign owner for change management control",
];

const NIS2_EVIDENCE = [
  { name: "Access Review Report", status: "verified", tone: "text-[hsl(var(--cynify-success))]" },
  { name: "Backup Configuration Snapshot", status: "collected", tone: "text-primary" },
  { name: "Incident Response Policy", status: "uploaded", tone: "text-primary" },
  { name: "Firewall Rule Review", status: "pending review", tone: "text-[hsl(var(--cynify-warning))]" },
];

const SOC2_EVIDENCE = [
  { name: "User Access Review", status: "uploaded", tone: "text-primary" },
  { name: "Backup Test Record", status: "pending review", tone: "text-[hsl(var(--cynify-warning))]" },
  { name: "Security Awareness Training Log", status: "verified", tone: "text-[hsl(var(--cynify-success))]" },
  { name: "Vendor Risk Questionnaire", status: "collected", tone: "text-primary" },
  { name: "Incident Response Policy", status: "needs update", tone: "text-destructive" },
];

const RISK_CONTROLS = [
  { name: "Identity & Access Management", level: "Medium risk", tone: "text-[hsl(var(--cynify-warning))]" },
  { name: "Backup & Recovery", level: "High risk", tone: "text-destructive" },
  { name: "Supplier Security", level: "Medium risk", tone: "text-[hsl(var(--cynify-warning))]" },
  { name: "Incident Reporting", level: "Needs review", tone: "text-primary" },
];

const TSC = [
  { name: "Security", status: "In progress", tone: "text-primary" },
  { name: "Availability", status: "Needs review", tone: "text-[hsl(var(--cynify-warning))]" },
  { name: "Confidentiality", status: "In progress", tone: "text-primary" },
  { name: "Processing Integrity", status: "Not scoped", tone: "text-muted-foreground" },
  { name: "Privacy", status: "Not scoped", tone: "text-muted-foreground" },
];

const DEADLINES = [
  "Quarterly evidence review",
  "Management readiness review",
  "Supplier risk update",
  "Incident response test",
];

const INCIDENTS = [
  { name: "Suspicious login attempt", sev: "medium", tone: "text-[hsl(var(--cynify-warning))]" },
  { name: "Unauthorized folder access attempt", sev: "high", tone: "text-destructive" },
];

const AUTOMATION = [
  { name: "Weekly evidence reminder", status: "running", tone: "text-[hsl(var(--cynify-success))]" },
  { name: "Policy review notification", status: "scheduled", tone: "text-primary" },
  { name: "Expiring evidence check", status: "running", tone: "text-[hsl(var(--cynify-success))]" },
];

const AUDIT_REQUESTS = [
  "Access control screenshots",
  "Risk assessment documentation",
  "Security policy approval evidence",
  "Vendor review records",
  "Change management logs",
];

const QUICK_ACTIONS = [
  { label: "Start Readiness Check", icon: Shield, url: "/app/workflows" },
  { label: "Upload Evidence", icon: Upload, url: "/app/evidence" },
  { label: "Create Action", icon: Plus, url: "/app/workflows" },
  { label: "Add Control", icon: ShieldAlert, url: "/app/treatments" },
  { label: "Generate Report", icon: BarChart3, url: "/app/audit-logs" },
  { label: "Invite Team Member", icon: UserPlus, url: "/app/settings" },
];

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`card-elevated p-5 ${className}`}>{children}</div>
);

const SectionHeader = ({ icon: Icon, title, link, linkLabel }: { icon: any; title: string; link?: string; linkLabel?: string }) => (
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
);

const DashboardPage = () => {
  const [framework, setFramework] = useState<Framework>("nis2");

  const kpis = framework === "soc2" ? KPI_SOC2 : framework === "multi" ? KPI_MULTI : KPI_NIS2;
  const workflow = framework === "soc2" ? SOC2_WORKFLOW : NIS2_WORKFLOW;
  const actions = framework === "soc2" ? SOC2_ACTIONS : NIS2_ACTIONS;
  const evidence = framework === "soc2" ? SOC2_EVIDENCE : NIS2_EVIDENCE;
  const workflowTitle = framework === "soc2" ? "SOC 2 Readiness Workflow" : framework === "multi" ? "Multi-Framework Readiness" : "NIS2 Readiness Workflow";
  const actionsTitle = framework === "soc2" ? "Priority SOC 2 Actions" : "Priority Compliance Actions";
  const evidenceTitle = framework === "soc2" ? "Recent SOC 2 Evidence" : "Recent Evidence";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Operational command center for NIS2 readiness, evidence, risks, and compliance workflows.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[hsl(var(--cynify-success))]/10">
          <Shield className="h-4 w-4 text-[hsl(var(--cynify-success))]" />
          <span className="text-xs font-medium text-[hsl(var(--cynify-success))]">Readiness: On Track</span>
        </div>
      </div>

      {/* Insight banner */}
      <div className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 flex items-start gap-3">
        <Layers className="h-4 w-4 text-primary mt-0.5 shrink-0" />
        <p className="text-sm text-foreground">
          Cynify translates NIS2 obligations into actions, evidence, ownership, and executive visibility.
        </p>
      </div>

      {/* Framework selector */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Framework</span>
        <div className="inline-flex rounded-lg border border-border bg-card p-1">
          {FRAMEWORKS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFramework(f.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                framework === f.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((k) => (
          <div key={k.label} className="card-stat">
            <k.icon className={`h-5 w-5 mb-2 ${k.tone}`} />
            <p className="font-display text-2xl font-bold text-foreground">{k.value}</p>
            <p className="text-xs font-medium text-foreground mt-0.5">{k.label}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Workflow + Actions + Evidence */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          <SectionHeader icon={GitBranch} title={workflowTitle} link="/app/workflows" linkLabel="View workflow" />
          <div className="space-y-3">
            {workflow.map((w) => (
              <div key={w.name}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-foreground font-medium">{w.name}</span>
                  <span className="text-muted-foreground">{w.status}</span>
                </div>
                <Progress value={w.value} className="h-1.5" />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionHeader icon={ClipboardList} title={actionsTitle} link="/app/workflows" linkLabel="View all actions" />
          <ul className="space-y-2">
            {actions.map((a) => (
              <li key={a} className="flex items-start gap-2 text-sm text-foreground">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionHeader icon={FileCheck} title={evidenceTitle} link="/app/evidence" linkLabel="Open Evidence Vault" />
          <ul className="space-y-2">
            {evidence.map((e) => (
              <li key={e.name} className="flex items-start justify-between text-sm gap-2">
                <span className="text-foreground truncate">{e.name}</span>
                <span className={`text-xs ${e.tone} shrink-0`}>{e.status}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Risk/TSC + Report + Deadlines */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card>
          {framework === "soc2" ? (
            <>
              <SectionHeader icon={Shield} title="Trust Services Criteria" link="/app/treatments" linkLabel="Open criteria map" />
              <ul className="space-y-2">
                {TSC.map((t) => (
                  <li key={t.name} className="flex items-center justify-between text-sm">
                    <span className="text-foreground">{t.name}</span>
                    <span className={`text-xs ${t.tone}`}>{t.status}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <SectionHeader icon={ShieldAlert} title="Risk & Control Status" link="/app/treatments" linkLabel="Open Risk Tracker" />
              <ul className="space-y-2">
                {RISK_CONTROLS.map((r) => (
                  <li key={r.name} className="flex items-center justify-between text-sm">
                    <span className="text-foreground">{r.name}</span>
                    <span className={`text-xs ${r.tone}`}>{r.level}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <Card>
          <SectionHeader icon={BarChart3} title={framework === "soc2" ? "Executive SOC 2 Report" : "Executive Readiness Report"} link="/app/audit-logs" linkLabel="Generate report" />
          <ul className="space-y-1.5 text-sm text-foreground">
            <li className="flex justify-between"><span className="text-muted-foreground">Readiness score</span><span className="font-semibold">{kpis[0].value}</span></li>
            <li className="flex justify-between"><span className="text-muted-foreground">Open risk areas</span><span className="font-semibold">{framework === "soc2" ? "6" : "5"}</span></li>
            <li className="flex justify-between"><span className="text-muted-foreground">Evidence status</span><span className="font-semibold text-[hsl(var(--cynify-success))]">On track</span></li>
            <li className="flex justify-between"><span className="text-muted-foreground">Overdue actions</span><span className="font-semibold">3</span></li>
            <li className="flex justify-between"><span className="text-muted-foreground">Next review</span><span className="font-semibold">May 18</span></li>
          </ul>
        </Card>

        <Card>
          <SectionHeader icon={Clock} title="Upcoming Reviews & Deadlines" link="/app/appointments" linkLabel="View calendar" />
          <ul className="space-y-2">
            {DEADLINES.map((d) => (
              <li key={d} className="flex items-start gap-2 text-sm text-foreground">
                <Clock className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Incidents + Automation + Audit Requests (SOC2) */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="border-destructive/30">
          <SectionHeader icon={ShieldAlert} title="Open Security Incidents" link="/app/security-incidents" linkLabel="View incidents" />
          <ul className="space-y-2">
            {INCIDENTS.map((i) => (
              <li key={i.name} className="flex items-start justify-between text-sm gap-2">
                <span className="text-foreground">{i.name}</span>
                <Badge variant="outline" className={`text-[10px] ${i.tone}`}>{i.sev}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionHeader icon={Cog} title="Automation Jobs" link="/app/jobs" linkLabel="View automations" />
          <ul className="space-y-2">
            {AUTOMATION.map((a) => (
              <li key={a.name} className="flex items-center justify-between text-sm">
                <span className="text-foreground">{a.name}</span>
                <span className={`text-xs ${a.tone}`}>{a.status}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionHeader icon={FileText} title={framework === "soc2" ? "Auditor Request Queue" : "Recent Activity"} link="/app/audit-logs" linkLabel="Open audit requests" />
          <ul className="space-y-2">
            {(framework === "soc2" ? AUDIT_REQUESTS : ["Evidence uploaded by team", "Workflow run completed", "Policy approval recorded", "Vendor review submitted"]).map((a) => (
              <li key={a} className="flex items-start gap-2 text-sm text-foreground">
                <ScrollText className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="font-display font-semibold text-foreground mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {QUICK_ACTIONS.map((q) => (
            <Link key={q.label} to={q.url} className="card-elevated p-4 flex flex-col items-center gap-2 text-center hover:border-primary/30 transition-colors">
              <q.icon className="h-5 w-5 text-primary" />
              <span className="text-xs font-medium text-foreground">{q.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
