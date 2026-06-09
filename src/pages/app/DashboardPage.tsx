import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import {
  Users, FileText, FileCheck, ShieldAlert, ScrollText, BarChart3,
  UserPlus, Upload, Plus, ArrowUpRight, Activity, AlertTriangle,
  CheckCircle2, Clock,
} from "lucide-react";
import {
  usePatients, useDocuments, useConsents, useAuditLogs, useSecurityIncidents,
} from "@/hooks/useApiHooks";
import { journeyStatusLabels, consentTypeLabels, documentCategoryLabels } from "@/types/domain";
import { demoCompany } from "@/data/demoData";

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

const REQUIRED_CONSENTS: Array<keyof typeof consentTypeLabels> = [
  "kvkk_gdpr_notice", "explicit_consent", "medical_data_processing",
];

const DashboardPage = () => {
  const { data: patients = [] } = usePatients();
  const { data: documents = [] } = useDocuments();
  const { data: consents = [] } = useConsents();
  const { data: auditLogs = [] } = useAuditLogs();
  const { data: incidents = [] } = useSecurityIncidents();

  const activePatients = patients.filter(p => !["completed", "archived"].includes(p.journey_status));
  const docsPending = documents.filter(d => d.status === "pending_review");
  const openIncidents = incidents.filter(i => i.status !== "resolved" && i.status !== "closed");

  // Patients with at least one required consent missing/pending/revoked
  const patientsMissingConsent = patients.filter(p => {
    const granted = consents
      .filter(c => c.patient_id === p.id && (c.status === "granted" || c.status === "acknowledged"))
      .map(c => c.type);
    return REQUIRED_CONSENTS.some(req => !granted.includes(req));
  });

  const recentAudit = [...auditLogs]
    .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
    .slice(0, 8);

  const recentPatients = [...patients]
    .sort((a, b) => +new Date(b.updated_at) - +new Date(a.updated_at))
    .slice(0, 6);

  const KPIS = [
    { icon: Users, value: activePatients.length, label: "Active Patients", sub: "In an active journey", tone: "text-primary" },
    { icon: FileCheck, value: patientsMissingConsent.length, label: "Missing Consents", sub: "Patients with gaps", tone: "text-[hsl(var(--cynify-warning))]" },
    { icon: FileText, value: docsPending.length, label: "Documents Awaiting Review", sub: "Pending approval", tone: "text-primary" },
    { icon: AlertTriangle, value: openIncidents.length, label: "Open Risks & Incidents", sub: "Needs attention", tone: "text-destructive" },
    { icon: ScrollText, value: auditLogs.length, label: "Recent Audit Events", sub: "Last 7 days", tone: "text-primary" },
    { icon: Activity, value: patients.filter(p => p.sensitivity !== "standard").length, label: "Elevated Sensitivity", sub: "Extra access controls", tone: "text-[hsl(var(--cynify-warning))]" },
  ];

  const QUICK_ACTIONS = [
    { label: "Add Patient", icon: UserPlus, url: "/app/patients" },
    { label: "Upload Document", icon: Upload, url: "/app/documents" },
    { label: "Record Consent", icon: FileCheck, url: "/app/consents" },
    { label: "Report Incident", icon: ShieldAlert, url: "/app/security-incidents" },
    { label: "Open Audit Log", icon: ScrollText, url: "/app/audit-logs" },
    { label: "Generate Report", icon: BarChart3, url: "/app/reports" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Patient data trust overview for {demoCompany.name} — active patients, consents, documents and audit events.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[hsl(var(--cynify-success))]/10">
          <CheckCircle2 className="h-4 w-4 text-[hsl(var(--cynify-success))]" />
          <span className="text-xs font-medium text-[hsl(var(--cynify-success))]">KVKK · GDPR · NIS2 readiness on track</span>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {KPIS.map((k) => (
          <div key={k.label} className="card-stat">
            <k.icon className={`h-5 w-5 mb-2 ${k.tone}`} />
            <p className="font-display text-2xl font-bold text-foreground">{k.value}</p>
            <p className="text-xs font-medium text-foreground mt-0.5">{k.label}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Active patients + Missing consents */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Section icon={Users} title="Recent Patients" link="/app/patients" linkLabel="Open Patients">
          <ul className="space-y-2">
            {recentPatients.map(p => (
              <li key={p.id}>
                <Link to={`/app/patients/${p.id}`} className="flex items-center justify-between gap-2 p-2 rounded hover:bg-muted/40 transition-colors">
                  <div className="min-w-0">
                    <p className="text-sm text-foreground truncate">{p.first_name} {p.last_name}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{p.nationality} · {p.treatment_interest ?? "—"}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0">{journeyStatusLabels[p.journey_status]}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={FileCheck} title="Missing Consent Records" link="/app/consents" linkLabel="Open Consents">
          {patientsMissingConsent.length === 0 ? (
            <p className="text-sm text-muted-foreground">All active patients have the required consents in place.</p>
          ) : (
            <ul className="space-y-2">
              {patientsMissingConsent.slice(0, 6).map(p => {
                const granted = consents
                  .filter(c => c.patient_id === p.id && (c.status === "granted" || c.status === "acknowledged"))
                  .map(c => c.type);
                const missing = REQUIRED_CONSENTS.filter(r => !granted.includes(r));
                return (
                  <li key={p.id} className="p-2 rounded bg-muted/30">
                    <div className="flex justify-between gap-2">
                      <Link to={`/app/patients/${p.id}`} className="text-sm text-foreground hover:underline">
                        {p.first_name} {p.last_name}
                      </Link>
                      <span className="text-[10px] text-muted-foreground">{missing.length} missing</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                      {missing.map(m => consentTypeLabels[m].replace(" Acknowledged", "")).join(" · ")}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>

        <Section icon={FileText} title="Documents Awaiting Review" link="/app/documents" linkLabel="Open Documents">
          {docsPending.length === 0 ? (
            <p className="text-sm text-muted-foreground">No documents pending review.</p>
          ) : (
            <ul className="space-y-2">
              {docsPending.slice(0, 6).map(d => (
                <li key={d.id} className="flex items-start justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="text-foreground truncate">{d.title}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{d.patient_name} · {documentCategoryLabels[d.category]}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/30">Pending</Badge>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      {/* Risks + Audit events */}
      <div className="grid lg:grid-cols-3 gap-4">
        <Section icon={ShieldAlert} title="Open Risks & Incidents" link="/app/security-incidents" linkLabel="View incidents">
          {openIncidents.length === 0 ? (
            <p className="text-sm text-muted-foreground">No open incidents.</p>
          ) : (
            <ul className="space-y-2">
              {openIncidents.map(i => (
                <li key={i.id} className="flex items-start justify-between text-sm gap-2">
                  <div className="min-w-0">
                    <p className="text-foreground truncate">{i.title}</p>
                    <p className="text-[11px] text-muted-foreground">{i.id} · {i.incident_type}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px] shrink-0 text-destructive border-destructive/30">{i.severity}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section icon={ScrollText} title="Recent Audit Events" link="/app/audit-logs" linkLabel="Open Audit Log">
          <ul className="space-y-2">
            {recentAudit.map(log => (
              <li key={log.id} className="flex items-start gap-2 text-sm">
                <Clock className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-foreground truncate"><span className="font-mono text-[10px] text-muted-foreground mr-1">{log.action}</span>{log.details}</p>
                  <p className="text-[11px] text-muted-foreground">{log.actor_name} · {new Date(log.timestamp).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</p>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={BarChart3} title="Management Snapshot" link="/app/reports" linkLabel="Open Reports">
          <ul className="space-y-1.5 text-sm text-foreground">
            <li className="flex justify-between"><span className="text-muted-foreground">Active patients</span><span className="font-semibold">{activePatients.length}</span></li>
            <li className="flex justify-between"><span className="text-muted-foreground">Patients with consent gaps</span><span className="font-semibold">{patientsMissingConsent.length}</span></li>
            <li className="flex justify-between"><span className="text-muted-foreground">Documents pending review</span><span className="font-semibold">{docsPending.length}</span></li>
            <li className="flex justify-between"><span className="text-muted-foreground">Open incidents</span><span className="font-semibold">{openIncidents.length}</span></li>
            <li className="flex justify-between"><span className="text-muted-foreground">Audit events (recent)</span><span className="font-semibold">{auditLogs.length}</span></li>
          </ul>
        </Section>
      </div>

      {/* Quick actions */}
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