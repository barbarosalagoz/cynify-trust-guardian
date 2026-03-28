import { useParams, Link } from "react-router-dom";
import { patients, cases, statusUpdates, documents, caseStatuses, doctors, hospitals, companies } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User, Briefcase, Building2, Hospital, Stethoscope, FileText, Clock, Eye, EyeOff } from "lucide-react";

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

const PatientDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const patient = patients.find((p) => p.id === id);

  if (!patient) {
    return (
      <div className="space-y-4">
        <Link to="/app/patients" className="text-sm text-primary hover:underline flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to Patients
        </Link>
        <p className="text-muted-foreground">Patient not found.</p>
      </div>
    );
  }

  const patientCases = cases.filter((c) => c.patientId === patient.id);
  const patientDocs = documents.filter((d) => d.patient === patient.name);
  const caseIds = patientCases.map((c) => c.id);
  const patientUpdates = statusUpdates.filter((su) => caseIds.includes(su.caseId))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-6">
      <Link to="/app/patients" className="text-sm text-primary hover:underline flex items-center gap-1">
        <ArrowLeft className="h-4 w-4" /> Back to Patients
      </Link>

      {/* Patient header */}
      <div className="card-elevated p-6">
        <div className="flex items-start gap-4">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <User className="h-7 w-7 text-primary" />
          </div>
          <div className="flex-1">
            <h1 className="font-display text-2xl font-bold text-foreground">{patient.name}</h1>
            <p className="text-sm text-muted-foreground mt-1">{patient.id} · {patient.country} · {patient.service}</p>
            <div className="flex items-center gap-3 mt-3">
              <Badge variant="outline" className="text-xs">Intake: {patient.intake}%</Badge>
              <Badge variant="outline" className="text-xs">{patient.documents} documents</Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Cases */}
      <div>
        <h2 className="font-display text-lg font-semibold text-foreground mb-3">Cases</h2>
        {patientCases.length === 0 ? (
          <p className="text-sm text-muted-foreground">No cases linked to this patient.</p>
        ) : (
          <div className="space-y-3">
            {patientCases.map((c) => {
              const doctor = doctors.find((d) => d.id === c.doctor);
              const hospital = hospitals.find((h) => h.id === c.hospital);
              const company = companies.find((co) => co.id === c.referringCompany);
              return (
                <Link key={c.id} to={`/app/cases/${c.id}`} className="card-elevated p-5 block hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-xs text-muted-foreground">{c.id}</span>
                    <Badge className={getStatusColor(c.status)}>{getStatusLabel(c.status)}</Badge>
                  </div>
                  <h3 className="font-display font-semibold text-foreground mb-2">{c.service}</h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {company && <span className="flex items-center gap-1"><Building2 className="h-3.5 w-3.5" />{company.name}</span>}
                    {hospital && <span className="flex items-center gap-1"><Hospital className="h-3.5 w-3.5" />{hospital.name}</span>}
                    {doctor && <span className="flex items-center gap-1"><Stethoscope className="h-3.5 w-3.5" />{doctor.name}</span>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Created {c.created} · Last update {c.lastUpdate}</p>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Status Timeline */}
      <div>
        <h2 className="font-display text-lg font-semibold text-foreground mb-3">Status History</h2>
        {patientUpdates.length === 0 ? (
          <p className="text-sm text-muted-foreground">No status updates yet.</p>
        ) : (
          <div className="space-y-3">
            {patientUpdates.map((su) => (
              <div key={su.id} className="card-elevated p-4">
                <div className="flex items-start gap-3">
                  <div className={`h-2.5 w-2.5 rounded-full mt-1.5 shrink-0 ${su.visibility === "shared" ? "bg-cynify-success" : "bg-cynify-warning"}`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-mono text-xs text-muted-foreground">{su.caseId}</span>
                      <Badge variant="outline" className="text-[10px]">{getStatusLabel(su.status)}</Badge>
                      <Badge variant="outline" className={`text-[10px] ${su.visibility === "shared" ? "border-cynify-success/30 text-cynify-success" : "border-cynify-warning/30 text-cynify-warning"}`}>
                        {su.visibility === "shared" ? <><Eye className="h-3 w-3 mr-1" />Shared</> : <><EyeOff className="h-3 w-3 mr-1" />Internal</>}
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
      <div>
        <h2 className="font-display text-lg font-semibold text-foreground mb-3">Documents</h2>
        {patientDocs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
        ) : (
          <div className="card-elevated overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Document</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Category</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Uploaded</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {patientDocs.map((d) => (
                  <tr key={d.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium text-foreground flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" />{d.name}</td>
                    <td className="p-3 text-muted-foreground">{d.category}</td>
                    <td className="p-3 text-muted-foreground">{d.uploaded}</td>
                    <td className="p-3"><Badge variant="outline">{d.status.replace("_", " ")}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientDetailPage;
