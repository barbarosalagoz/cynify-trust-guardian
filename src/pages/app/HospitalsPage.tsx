import { hospitals } from "@/data/demoData";
import { Hospital, MapPin, Stethoscope, Mail, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statusColors: Record<string, string> = {
  active: "bg-cynify-success/10 text-cynify-success border-cynify-success/20",
  pending: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20",
};

const HospitalsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Hospitals & Clinics</h1>
        <p className="text-sm text-muted-foreground mt-1">Partner medical facilities in your network</p>
      </div>
      <Button>+ Add Hospital / Clinic</Button>
    </div>

    <div className="grid md:grid-cols-2 gap-4">
      {hospitals.map((h) => (
        <div key={h.id} className="card-elevated p-5">
          <div className="flex items-start gap-3 mb-3">
            <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
              <Hospital className="h-5 w-5 text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-semibold text-foreground truncate">{h.name}</span>
                <Badge className={statusColors[h.status]}>{h.status}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{h.type}</p>
            </div>
          </div>
          <div className="space-y-1.5 text-xs text-muted-foreground mb-3">
            <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{h.city}, {h.country}</span>
            <span className="flex items-center gap-1.5"><Stethoscope className="h-3.5 w-3.5" />{h.doctorCount} doctors on staff</span>
            <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{h.email}</span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-border">
            <span className="text-xs text-muted-foreground">Contact: {h.contactPerson}</span>
            <span className="text-xs text-muted-foreground">{h.partnerCompanies.length} partner agencies</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default HospitalsPage;
