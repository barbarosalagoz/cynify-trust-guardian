import {
  Users, FileText, ClipboardCheck, ArrowRightLeft, Clock,
  AlertTriangle, Building2, Shield, BarChart3, FileBarChart,
} from "lucide-react";

const modules = [
  { icon: Users, title: "Patient Intake Workflow", desc: "Send secure, branded upload links. Collect passports, medical reports, and consent forms with full tracking and multilingual support." },
  { icon: FileText, title: "Secure Document Management", desc: "Encrypted, metadata-organized document vault with versioning, access controls, sensitivity classification, and activity logging." },
  { icon: ClipboardCheck, title: "Consent & Policy Management", desc: "Structured consent collection with versioned policies, timestamped records, cross-border acknowledgments, and completion tracking." },
  { icon: ArrowRightLeft, title: "Status Updates & Case Tracking", desc: "Continuous, timestamped patient journey updates with shared vs. internal visibility — always keeping the referring agency informed." },
  { icon: Clock, title: "Retention & Deletion Governance", desc: "Configure retention periods per document type. Flag expiring documents, schedule deletions, and maintain auditable deletion logs." },
  { icon: AlertTriangle, title: "Incident Management", desc: "Built-in incident workflow with severity tracking, containment steps, root cause analysis, and resolution documentation." },
  { icon: Building2, title: "Vendor / Third-Party Register", desc: "Track every data-sharing relationship with DPA status, risk assessment levels, shared data categories, and evidence attachments." },
  { icon: Shield, title: "Evidence Center", desc: "Generate audit-ready evidence exports. Demonstrate who did what, when, and with what authorization — across all platform actions." },
  { icon: BarChart3, title: "Readiness Score", desc: "Real-time internal maturity score across access control, consent discipline, retention, incident readiness, and security hygiene." },
  { icon: FileBarChart, title: "Reports & Audit Support", desc: "Generate compliance reports, consent summaries, document activity logs, incident reports, and vendor register exports on demand." },
];

const ModulesSection = () => (
  <section id="modules" className="section-padding bg-background">
    <div className="container">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Platform Modules</p>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
          A Complete Toolkit for Patient Data Operations
        </h2>
        <p className="text-muted-foreground text-lg">
          Ten purpose-built modules covering every aspect of secure patient data handling — from intake to audit evidence.
        </p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-5 max-w-5xl mx-auto">
        {modules.map((m, i) => (
          <div key={i} className="card-elevated p-6 flex items-start gap-4 group">
            <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
              <m.icon className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-display font-semibold text-foreground mb-1">{m.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{m.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default ModulesSection;
