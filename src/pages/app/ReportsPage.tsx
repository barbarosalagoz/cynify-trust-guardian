import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  usePatients, useDocuments, useConsents, useAuditLogs, useSecurityIncidents,
} from "@/hooks/useApiHooks";
import { BarChart3, Download, FileCheck, FileText, ShieldAlert, ScrollText, Users } from "lucide-react";
import { consentTypeLabels } from "@/types/domain";
import { demoCompany } from "@/data/demoData";
import { toast } from "sonner";

const REQUIRED = ["kvkk_gdpr_notice", "explicit_consent", "medical_data_processing"] as const;

const ReportsPage = () => {
  const { data: patients = [] } = usePatients();
  const { data: documents = [] } = useDocuments();
  const { data: consents = [] } = useConsents();
  const { data: auditLogs = [] } = useAuditLogs();
  const { data: incidents = [] } = useSecurityIncidents();

  const active = patients.filter(p => !["completed", "archived"].includes(p.journey_status));
  const docsPending = documents.filter(d => d.status === "pending_review");
  const openIncidents = incidents.filter(i => i.status !== "resolved" && i.status !== "closed");

  const missingConsentPatients = patients
    .map(p => {
      const granted = consents
        .filter(c => c.patient_id === p.id && (c.status === "granted" || c.status === "acknowledged"))
        .map(c => c.type);
      const missing = REQUIRED.filter(r => !granted.includes(r));
      return { p, missing };
    })
    .filter(x => x.missing.length > 0);

  const handleExport = () => toast.success("Management report export prepared (demo)");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">Management-ready summary of patient data risks, missing consents, incidents and audit activity.</p>
        </div>
        <Button onClick={handleExport}><Download className="h-4 w-4 mr-2" /> Export Report</Button>
      </div>

      <div className="card-elevated p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Organization</p>
        <h2 className="font-display text-xl font-semibold text-foreground mt-1">{demoCompany.name}</h2>
        <p className="text-sm text-muted-foreground">{demoCompany.type} · {demoCompany.country}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { icon: Users, label: "Active patients", value: active.length, tone: "text-primary" },
          { icon: FileCheck, label: "Patients with consent gaps", value: missingConsentPatients.length, tone: "text-[hsl(var(--cynify-warning))]" },
          { icon: FileText, label: "Documents pending review", value: docsPending.length, tone: "text-primary" },
          { icon: ShieldAlert, label: "Open incidents", value: openIncidents.length, tone: "text-destructive" },
          { icon: ScrollText, label: "Recent audit events", value: auditLogs.length, tone: "text-primary" },
        ].map(s => (
          <div key={s.label} className="card-stat">
            <s.icon className={`h-5 w-5 mb-2 ${s.tone}`} />
            <p className="font-display text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="card-elevated p-5">
        <div className="flex items-center gap-2 mb-3">
          <FileCheck className="h-4 w-4 text-primary" />
          <h3 className="font-display font-semibold text-sm text-foreground">Patients with missing consents</h3>
        </div>
        {missingConsentPatients.length === 0 ? (
          <p className="text-sm text-muted-foreground">No consent gaps detected.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {missingConsentPatients.map(({ p, missing }) => (
              <li key={p.id} className="py-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-foreground">{p.first_name} {p.last_name} <span className="text-[11px] text-muted-foreground">· {p.nationality}</span></p>
                  <p className="text-[11px] text-muted-foreground">{missing.map(m => consentTypeLabels[m]).join(" · ")}</p>
                </div>
                <Badge variant="outline" className="text-[10px] text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/30">{missing.length} missing</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card-elevated p-5">
        <div className="flex items-center gap-2 mb-3">
          <ShieldAlert className="h-4 w-4 text-destructive" />
          <h3 className="font-display font-semibold text-sm text-foreground">Open incidents</h3>
        </div>
        {openIncidents.length === 0 ? (
          <p className="text-sm text-muted-foreground">No open incidents.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {openIncidents.map(i => (
              <li key={i.id} className="py-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm text-foreground truncate">{i.title}</p>
                  <p className="text-[11px] text-muted-foreground">{i.id} · {i.incident_type} · Reported by {i.reporter_name}</p>
                </div>
                <Badge variant="outline" className="text-[10px] text-destructive border-destructive/30">{i.severity}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card-elevated p-5">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="h-4 w-4 text-primary" />
          <h3 className="font-display font-semibold text-sm text-foreground">Latest audit events</h3>
        </div>
        <ul className="divide-y divide-border/60">
          {auditLogs.slice(0, 10).map(log => (
            <li key={log.id} className="py-2 text-sm">
              <div className="flex items-start justify-between gap-2">
                <p className="text-foreground truncate"><span className="font-mono text-[10px] text-muted-foreground mr-1">{log.action}</span>{log.details}</p>
                <span className="text-[11px] text-muted-foreground shrink-0">{new Date(log.timestamp).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-[11px] text-muted-foreground italic">
        Reports support KVKK, GDPR and NIS2 readiness through evidence, controlled workflows and audit visibility. Cynify does not provide legal advice or official certification.
      </p>
    </div>
  );
};

export default ReportsPage;