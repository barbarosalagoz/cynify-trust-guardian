import { useParams, Link } from "react-router-dom";
import { cases, statusUpdates, caseStatuses, doctors, hospitals, companies, patients, documents } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, User, Building2, Hospital, Stethoscope, Clock, Eye, EyeOff, FileText, CheckCircle } from "lucide-react";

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

const CaseDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const c = cases.find((c) => c.id === id);

  if (!c) {
    return (
      <div className="space-y-4">
        <Link to="/app/cases" className="text-sm text-primary hover:underline flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to Cases
        </Link>
        <p className="text-muted-foreground">Case not found.</p>
      </div>
    );
  }

  const doctor = doctors.find((d) => d.id === c.doctor);
  const hospital = hospitals.find((h) => h.id === c.hospital);
  const company = companies.find((co) => co.id === c.referringCompany);
  const patient = patients.find((p) => p.id === c.patientId);
  const caseUpdates = statusUpdates.filter((su) => su.caseId === c.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const caseDocs = documents.filter((d) => d.patient === c.patientName);

  // Build status timeline
  const currentStatusIndex = caseStatuses.findIndex((s) => s.key === c.status);

  return (
    <div className="space-y-6">
      <Link to="/app/cases" className="text-sm text-primary hover:underline flex items-center gap-1">
        <ArrowLeft className="h-4 w-4" /> Back to Cases
      </Link>

      {/* Case header */}
      <div className="card-elevated p-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-mono text-sm text-muted-foreground">{c.id}</span>
          <Badge className={getStatusColor(c.status)}>{getStatusLabel(c.status)}</Badge>
        </div>
        <h1 className="font-display text-2xl font-bold text-foreground">{c.service}</h1>
        <p className="text-sm text-muted-foreground mt-1">Created {c.created} · Last update {c.lastUpdate}</p>
      </div>

      {/* Linked entities */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to={`/app/patients/${c.patientId}`} className="card-elevated p-4 hover:border-primary/30 transition-colors">
          <div className="flex items-center gap-2 mb-1.5">
            <User className="h-4 w-4 text-primary" />
            <span className="text-xs text-muted-foreground">Patient</span>
          </div>
          <p className="font-medium text-foreground text-sm">{c.patientName}</p>
          {patient && <p className="text-xs text-muted-foreground">{patient.country}</p>}
        </Link>
        {company && (
          <div className="card-elevated p-4">
            <div className="flex items-center gap-2 mb-1.5">
              <Building2 className="h-4 w-4 text-primary" />
              <span className="text-xs text-muted-foreground">Referring Agency</span>
            </div>
            <p className="font-medium text-foreground text-sm">{company.name}</p>
            <p className="text-xs text-muted-foreground">{company.country}</p>
          </div>
        )}
        {hospital && (
          <div className="card-elevated p-4">
            <div className="flex items-center gap-2 mb-1.5">
              <Hospital className="h-4 w-4 text-accent" />
              <span className="text-xs text-muted-foreground">Hospital / Clinic</span>
            </div>
            <p className="font-medium text-foreground text-sm">{hospital.name}</p>
            <p className="text-xs text-muted-foreground">{hospital.city}, {hospital.country}</p>
          </div>
        )}
        {doctor && (
          <Link to={`/app/doctors/${doctor.id}`} className="card-elevated p-4 hover:border-primary/30 transition-colors">
            <div className="flex items-center gap-2 mb-1.5">
              <Stethoscope className="h-4 w-4 text-primary" />
              <span className="text-xs text-muted-foreground">Doctor</span>
            </div>
            <p className="font-medium text-foreground text-sm">{doctor.name}</p>
            <p className="text-xs text-muted-foreground">{doctor.specialization}</p>
          </Link>
        )}
      </div>

      {/* Status progress */}
      <div>
        <h2 className="font-display text-lg font-semibold text-foreground mb-3">Patient Journey</h2>
        <div className="card-elevated p-5">
          <div className="flex flex-wrap gap-2">
            {caseStatuses.map((s, i) => {
              const isCompleted = i <= currentStatusIndex;
              const isCurrent = i === currentStatusIndex;
              return (
                <div key={s.key} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
                  isCurrent ? "bg-primary/10 text-primary border-primary/20" :
                  isCompleted ? "bg-cynify-success/10 text-cynify-success border-cynify-success/20" :
                  "bg-muted text-muted-foreground border-border"
                }`}>
                  {isCompleted && <CheckCircle className="h-3 w-3" />}
                  {s.label}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Status updates */}
      <div>
        <h2 className="font-display text-lg font-semibold text-foreground mb-3">Status Updates</h2>
        {caseUpdates.length === 0 ? (
          <p className="text-sm text-muted-foreground">No updates recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {caseUpdates.map((su) => (
              <div key={su.id} className="card-elevated p-4">
                <div className="flex items-start gap-3">
                  <div className={`h-2.5 w-2.5 rounded-full mt-1.5 shrink-0 ${su.visibility === "shared" ? "bg-cynify-success" : "bg-cynify-warning"}`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant="outline" className="text-[10px]">{getStatusLabel(su.status)}</Badge>
                      <Badge variant="outline" className={`text-[10px] ${su.visibility === "shared" ? "border-cynify-success/30 text-cynify-success" : "border-cynify-warning/30 text-cynify-warning"}`}>
                        {su.visibility === "shared" ? <><Eye className="h-3 w-3 mr-1" />Shared with agency</> : <><EyeOff className="h-3 w-3 mr-1" />Internal only</>}
                      </Badge>
                    </div>
                    <p className="text-sm text-foreground">{su.note}</p>
                    <p className="text-xs text-muted-foreground mt-1.5">
                      {su.author} · {su.role} · <Clock className="h-3 w-3 inline" /> {new Date(su.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Documents */}
      {caseDocs.length > 0 && (
        <div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-3">Documents</h2>
          <div className="card-elevated overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Document</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Category</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Uploaded</th>
                </tr>
              </thead>
              <tbody>
                {caseDocs.map((d) => (
                  <tr key={d.id} className="border-b last:border-b-0 hover:bg-muted/30">
                    <td className="p-3 font-medium text-foreground flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" />{d.name}</td>
                    <td className="p-3 text-muted-foreground">{d.category}</td>
                    <td className="p-3 text-muted-foreground">{d.uploaded}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CaseDetailPage;
