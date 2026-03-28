import { AlertTriangle, MessageSquare, FolderOpen, Eye, Clock, FileWarning } from "lucide-react";

const problems = [
  { icon: MessageSquare, title: "WhatsApp & Email Chaos", desc: "Patient documents arrive through insecure, fragmented channels with no standard process." },
  { icon: FolderOpen, title: "Scattered Storage", desc: "Sensitive files live in shared folders, USB drives, personal laptops, and random cloud accounts." },
  { icon: Eye, title: "No Access Visibility", desc: "Nobody knows who can see what. Permissions are unclear and unmanaged." },
  { icon: Clock, title: "No Retention Discipline", desc: "Documents are never deleted. There's no lifecycle management or expiration tracking." },
  { icon: FileWarning, title: "No Audit Evidence", desc: "When a regulator or partner asks for proof of controls, there's nothing to show." },
  { icon: AlertTriangle, title: "No Incident Process", desc: "If data is leaked or mishandled, there's no structured way to respond and document it." },
];

const ProblemSection = () => (
  <section className="section-padding bg-background">
    <div className="container">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-3">The Problem</p>
        <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
          Patient Data Handling Is Broken
        </h2>
        <p className="text-muted-foreground text-lg">
          Health tourism organizations handle sensitive medical and identity documents daily — but most lack the 
          infrastructure to do it securely and accountably.
        </p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {problems.map((p, i) => (
          <div key={i} className="card-elevated p-6 group">
            <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center mb-4 group-hover:bg-destructive/20 transition-colors">
              <p.icon className="h-5 w-5 text-destructive" />
            </div>
            <h3 className="font-display font-semibold text-foreground mb-2">{p.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{p.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default ProblemSection;
