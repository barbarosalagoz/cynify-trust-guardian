import { companies } from "@/data/demoData";
import { Building2, Globe, Mail, Phone, Users, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statusColors: Record<string, string> = {
  active: "bg-cynify-success/10 text-cynify-success border-cynify-success/20",
  pending: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20",
  inactive: "bg-muted text-muted-foreground border-border",
};

const CompaniesPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Companies & Partners</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage referring health tourism agencies and partner organizations</p>
      </div>
      <Button>+ Add Company</Button>
    </div>

    <div className="grid gap-4">
      {companies.map((c) => (
        <div key={c.id} className="card-elevated p-5 flex flex-col sm:flex-row items-start gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-display font-semibold text-foreground">{c.name}</span>
              <Badge className={statusColors[c.status]}>{c.status}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{c.type} · {c.country}</p>
            <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{c.email}</span>
              <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{c.phone}</span>
              {c.website && <span className="flex items-center gap-1"><Globe className="h-3.5 w-3.5" />{c.website}</span>}
            </div>
          </div>
          <div className="flex gap-6 text-center shrink-0">
            <div>
              <p className="font-display text-xl font-bold text-foreground">{c.patientsReferred}</p>
              <p className="text-[10px] text-muted-foreground">Patients Referred</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-foreground">{c.partnersCount}</p>
              <p className="text-[10px] text-muted-foreground">Partner Clinics</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default CompaniesPage;
