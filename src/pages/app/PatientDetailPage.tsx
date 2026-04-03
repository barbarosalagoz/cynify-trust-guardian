import { useParams, Link } from "react-router-dom";
import { patients, appointments, payments, auditLogs } from "@/data/demoData";
import { journeyStatusLabels, type JourneyStatus } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CalendarDays, CreditCard, Shield, User, ScrollText } from "lucide-react";

const journeySteps: JourneyStatus[] = ["inquiry", "intake", "documents_pending", "consultation_scheduled", "treatment_planned", "arrived", "in_treatment", "post_treatment", "completed"];

const PatientDetailPage = () => {
  const { id } = useParams();
  const patient = patients.find(p => p.id === id);
  if (!patient) return <div className="p-8 text-center text-muted-foreground">Patient not found.</div>;

  const patientAppts = appointments.filter(a => a.patient_id === patient.id);
  const patientPayments = payments.filter(p => p.patient_id === patient.id);
  const patientLogs = auditLogs.filter(l => l.resource_id === patient.id);
  const currentStepIndex = journeySteps.indexOf(patient.journey_status);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/app/patients"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            {patient.first_name} {patient.last_name}
            {patient.sensitivity !== "standard" && <Shield className="h-5 w-5 text-[hsl(var(--cynify-warning))]" />}
          </h1>
          <p className="text-sm text-muted-foreground">{patient.id} · {patient.nationality}</p>
        </div>
      </div>

      {/* Journey timeline */}
      <div className="card-elevated p-5">
        <h3 className="font-display font-semibold text-foreground mb-4">Patient Journey</h3>
        <div className="flex items-center gap-1 overflow-x-auto pb-2">
          {journeySteps.map((step, i) => {
            const isComplete = i <= currentStepIndex;
            const isCurrent = i === currentStepIndex;
            return (
              <div key={step} className="flex items-center">
                <div className="flex flex-col items-center min-w-[80px]">
                  <div className={`h-3 w-3 rounded-full border-2 ${isCurrent ? "border-primary bg-primary" : isComplete ? "border-primary bg-primary/30" : "border-border bg-card"}`} />
                  <span className={`text-[10px] mt-1 text-center ${isCurrent ? "font-semibold text-primary" : isComplete ? "text-foreground" : "text-muted-foreground"}`}>
                    {journeyStatusLabels[step]}
                  </span>
                </div>
                {i < journeySteps.length - 1 && (
                  <div className={`h-0.5 w-6 ${isComplete ? "bg-primary/40" : "bg-border"}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Info grid */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card-elevated p-4">
          <div className="flex items-center gap-2 mb-3"><User className="h-4 w-4 text-primary" /><span className="text-sm font-medium">Patient Info</span></div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Gender</dt><dd className="text-foreground capitalize">{patient.gender || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Date of Birth</dt><dd className="text-foreground">{patient.date_of_birth || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Email</dt><dd className="text-foreground">{patient.email || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Phone</dt><dd className="text-foreground">{patient.phone || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Doctor</dt><dd className="text-foreground">{patient.assigned_doctor_name || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Coordinator</dt><dd className="text-foreground">{patient.assigned_coordinator_name || "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Sensitivity</dt><dd><Badge variant="outline" className="text-[10px]">{patient.sensitivity}</Badge></dd></div>
          </dl>
        </div>
        <div className="card-elevated p-4">
          <div className="flex items-center gap-2 mb-3"><CalendarDays className="h-4 w-4 text-primary" /><span className="text-sm font-medium">Appointments</span></div>
          {patientAppts.length > 0 ? patientAppts.map(a => (
            <div key={a.id} className="mb-2 p-2 rounded bg-muted/30">
              <p className="text-sm font-medium text-foreground">{a.treatment_name}</p>
              <p className="text-xs text-muted-foreground">{new Date(a.scheduled_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · {a.assigned_doctor_name}</p>
              <Badge variant="outline" className="text-[10px] mt-1">{a.status}</Badge>
            </div>
          )) : <p className="text-sm text-muted-foreground">No appointments yet.</p>}
        </div>
        <div className="card-elevated p-4">
          <div className="flex items-center gap-2 mb-3"><CreditCard className="h-4 w-4 text-primary" /><span className="text-sm font-medium">Payments</span></div>
          {patientPayments.length > 0 ? patientPayments.map(p => (
            <div key={p.id} className="mb-2 p-2 rounded bg-muted/30">
              <p className="text-sm font-medium text-foreground">€{p.amount.toLocaleString()} — {p.treatment_name}</p>
              <p className="text-xs text-muted-foreground">{p.reference_id} · {p.method || "Awaiting"}</p>
              <Badge variant="outline" className="text-[10px] mt-1">{p.status}</Badge>
            </div>
          )) : <p className="text-sm text-muted-foreground">No payments recorded.</p>}
        </div>
      </div>

      {/* Activity log */}
      {patientLogs.length > 0 && (
        <div className="card-elevated p-5">
          <div className="flex items-center gap-2 mb-3"><ScrollText className="h-4 w-4 text-primary" /><span className="font-display font-semibold text-foreground">Activity Log</span></div>
          <div className="space-y-2">
            {patientLogs.map(log => (
              <div key={log.id} className="flex items-start gap-3 p-2 rounded bg-muted/20">
                <div className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm text-foreground">{log.details}</p>
                  <p className="text-xs text-muted-foreground">{log.actor_name} · {new Date(log.timestamp).toLocaleString("en-GB")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDetailPage;
