import { useParams, Link } from "react-router-dom";
import { doctors, cases, hospitals, caseStatuses } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Stethoscope, Star, Mail, Briefcase, Hospital, User } from "lucide-react";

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

const statusColors: Record<string, string> = {
  active: "bg-cynify-success/10 text-cynify-success border-cynify-success/20",
  on_leave: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20",
  inactive: "bg-muted text-muted-foreground border-border",
};

const DoctorDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const doctor = doctors.find((d) => d.id === id);

  if (!doctor) {
    return (
      <div className="space-y-4">
        <Link to="/app/doctors" className="text-sm text-primary hover:underline flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to Doctors
        </Link>
        <p className="text-muted-foreground">Doctor not found.</p>
      </div>
    );
  }

  const hospital = hospitals.find((h) => h.id === doctor.hospital);
  const doctorCases = cases.filter((c) => c.doctor === doctor.id);

  return (
    <div className="space-y-6">
      <Link to="/app/doctors" className="text-sm text-primary hover:underline flex items-center gap-1">
        <ArrowLeft className="h-4 w-4" /> Back to Doctors
      </Link>

      {/* Doctor header */}
      <div className="card-elevated p-6">
        <div className="flex items-start gap-4">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Stethoscope className="h-7 w-7 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="font-display text-2xl font-bold text-foreground">{doctor.name}</h1>
              <Badge className={statusColors[doctor.status]}>{doctor.status.replace("_", " ")}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{doctor.specialization}</p>
            <div className="flex flex-wrap gap-4 mt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Hospital className="h-3.5 w-3.5" />{doctor.hospitalName}</span>
              <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{doctor.email}</span>
              <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-cynify-warning fill-cynify-warning" />{doctor.rating} rating</span>
              <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{doctor.casesCompleted} cases completed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Cases */}
      <div>
        <h2 className="font-display text-lg font-semibold text-foreground mb-3">
          Cases ({doctorCases.length})
        </h2>
        {doctorCases.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active cases assigned.</p>
        ) : (
          <div className="space-y-3">
            {doctorCases.map((c) => (
              <Link key={c.id} to={`/app/cases/${c.id}`} className="card-elevated p-5 block hover:border-primary/30 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                      <Badge className={getStatusColor(c.status)}>{getStatusLabel(c.status)}</Badge>
                    </div>
                    <h3 className="font-display font-semibold text-foreground">{c.service}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mt-2">
                      <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" />{c.patientName}</span>
                      <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{c.referringCompanyName}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 text-xs text-muted-foreground">
                    <p>Updated {c.lastUpdate}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorDetailPage;
