import { Shield, FileText, Users, ClipboardCheck, Clock, AlertCircle, Building2, BarChart3, Upload, Lock } from "lucide-react";

const features = [
  { icon: Upload, title: "Secure Patient Intake", desc: "Send branded, secure upload links. Collect passports, medical reports, consent forms, and more — with full tracking." },
  { icon: FileText, title: "Document Vault", desc: "Encrypted, metadata-organized document storage with versioning, access controls, and classification." },
  { icon: ClipboardCheck, title: "Consent Management", desc: "Structured consent collection with versioned policies, timestamped records, and cross-border acknowledgments." },
  { icon: Clock, title: "Retention Lifecycle", desc: "Configure retention periods, flag expiring documents, and maintain deletion logs — automatically." },
  { icon: AlertCircle, title: "Incident Response", desc: "Built-in incident workflow with severity tracking, root cause analysis, and resolution documentation." },
  { icon: Building2, title: "Vendor Register", desc: "Track every third-party sharing relationship with DPA status, risk levels, and evidence attachments." },
  { icon: Shield, title: "Evidence Center", desc: "Generate audit-ready evidence exports. Show who did what, when, and with what authorization." },
  { icon: BarChart3, title: "Readiness Score", desc: "Real-time internal maturity score across access control, consent, retention, and more." },
  { icon: Users, title: "Role-Based Access", desc: "Granular permissions for doctors, coordinators, admins, auditors, and external partners." },
  { icon: Lock, title: "Security Controls", desc: "2FA, session management, login activity tracking, and invite-based team onboarding." },
];

const FeaturesSection = () => (
  <section id="features" className="section-padding bg-muted/50">
    <div className="container">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">Platform Modules</p>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
          Everything You Need for Secure Patient Data Operations
        </h2>
        <p className="text-muted-foreground text-lg">
          From document intake to audit evidence — one platform to protect patient data and prove it.
        </p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        {features.map((f, i) => (
          <div key={i} className="card-elevated p-5 text-center group">
            <div className="h-11 w-11 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/20 transition-colors">
              <f.icon className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-display font-semibold text-foreground text-sm mb-1.5">{f.title}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default FeaturesSection;
