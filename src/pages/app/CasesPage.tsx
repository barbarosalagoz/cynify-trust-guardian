import { cases, caseStatuses } from "@/data/demoData";
import { Briefcase, Building2, Hospital, Stethoscope, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const getStatusLabel = (key: string) => caseStatuses.find((s) => s.key === key)?.label || key;
const getStatusColor = (key: string) => {
  const s = caseStatuses.find((s) => s.key === key);
  if (!s) return "bg-muted text-muted-foreground";
  if (s.color.includes("success")) return "bg-cynify-success/10 text-cynify-success border-cynify-success/20";
  if (s.color.includes("warning")) return "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20";
  if (s.color.includes("teal")) return "bg-accent/10 text-accent border-accent/20";
  if (s.color.includes("primary")) return "bg-primary/10 text-primary border-primary/20";
  return "bg-muted text-muted-foreground border-border";
};

const CasesPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Cases</h1>
        <p className="text-sm text-muted-foreground mt-1">Patient treatment cases linked to referring agencies, hospitals, and doctors</p>
      </div>
      <Button>+ Create Case</Button>
    </div>

    <div className="space-y-3">
      {cases.map((c) => (
        <Link key={c.id} to={`/app/cases/${c.id}`} className="card-elevated p-5 block hover:border-primary/30 transition-colors">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                <Badge className={getStatusColor(c.status)}>{getStatusLabel(c.status)}</Badge>
              </div>
              <h3 className="font-display font-semibold text-foreground mb-0.5">{c.service}</h3>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mt-2">
                <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" />{c.patientName}</span>
                <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{c.referringCompanyName}</span>
                <span className="flex items-center gap-1"><Hospital className="h-3.5 w-3.5" />{c.hospitalName}</span>
                <span className="flex items-center gap-1"><Stethoscope className="h-3.5 w-3.5" />{c.doctorName}</span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-muted-foreground">Created {c.created}</p>
              <p className="text-xs text-muted-foreground">Updated {c.lastUpdate}</p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  </div>
);

export default CasesPage;
