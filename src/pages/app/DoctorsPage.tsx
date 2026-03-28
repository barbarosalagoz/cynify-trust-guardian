import { doctors } from "@/data/demoData";
import { Stethoscope, Star, Mail, Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const statusColors: Record<string, string> = {
  active: "bg-cynify-success/10 text-cynify-success border-cynify-success/20",
  on_leave: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20",
  inactive: "bg-muted text-muted-foreground border-border",
};

const DoctorsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Doctors</h1>
        <p className="text-sm text-muted-foreground mt-1">Medical professionals across your partner network</p>
      </div>
      <Button>+ Add Doctor</Button>
    </div>

    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      {doctors.map((d) => (
        <Link key={d.id} to={`/app/doctors/${d.id}`} className="card-elevated p-5 block hover:border-primary/30 transition-colors">
          <div className="flex items-start gap-3 mb-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Stethoscope className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="font-display font-semibold text-foreground block truncate">{d.name}</span>
              <p className="text-sm text-muted-foreground">{d.specialization}</p>
            </div>
            <Badge className={statusColors[d.status]}>{d.status.replace("_", " ")}</Badge>
          </div>
          <div className="space-y-1.5 text-xs text-muted-foreground mb-3">
            <span className="flex items-center gap-1.5"><Briefcase className="h-3.5 w-3.5" />{d.hospitalName}</span>
            <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{d.email}</span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-border">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="h-3.5 w-3.5 text-cynify-warning fill-cynify-warning" /> {d.rating}
            </span>
            <span className="text-xs text-muted-foreground">{d.casesCompleted} cases completed</span>
          </div>
        </Link>
      ))}
    </div>
  </div>
);

export default DoctorsPage;
