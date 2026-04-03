import { useState } from "react";
import { useAppointments, useUpdateAppointmentStatus } from "@/hooks/useApiHooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, CalendarDays, Loader2 } from "lucide-react";
import { AddAppointmentModal } from "@/components/modals/AddAppointmentModal";
import { toast } from "sonner";
import type { AppointmentStatus } from "@/types/domain";

const statusColors: Record<string, string> = {
  scheduled: "bg-primary/10 text-primary border-primary/20",
  confirmed: "bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))] border-[hsl(var(--cynify-success))]/20",
  in_progress: "bg-accent/10 text-accent border-accent/20",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-destructive/10 text-destructive border-destructive/20",
  no_show: "bg-destructive/10 text-destructive border-destructive/20",
};

const AppointmentsPage = () => {
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data: appointments = [], isLoading } = useAppointments();
  const updateStatus = useUpdateAppointmentStatus();

  const handleStatusChange = (id: string, status: AppointmentStatus) => {
    updateStatus.mutate({ id, status }, {
      onSuccess: () => toast.success(`Appointment ${status === "cancelled" ? "cancelled" : `marked as ${status.replace("_", " ")}`}`),
      onError: (err) => toast.error(`Failed: ${err.message}`),
    });
  };

  const filtered = appointments.filter(a =>
    `${a.patient_name} ${a.treatment_name} ${a.id}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Appointments</h1>
          <p className="text-sm text-muted-foreground mt-1">Schedule and manage patient appointments</p>
        </div>
        <Button onClick={() => setAddOpen(true)}><Plus className="h-4 w-4 mr-2" /> New Appointment</Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search appointments..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : (
        <div className="space-y-3">
          {filtered.map(a => (
            <div key={a.id} className="card-elevated p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <CalendarDays className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-muted-foreground">{a.id}</span>
                      <Badge variant="outline" className={statusColors[a.status]}>{a.status.replace("_", " ")}</Badge>
                    </div>
                    <h3 className="font-medium text-foreground">{a.patient_name} — {a.treatment_name}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(a.scheduled_at).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                      {" · "}{a.duration_minutes} min · {a.assigned_doctor_name || "Unassigned"}
                      {a.location && ` · ${a.location}`}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  {a.status === "scheduled" && <Button variant="outline" size="sm" onClick={() => handleStatusChange(a.id, "confirmed")} disabled={updateStatus.isPending}>Confirm</Button>}
                  {a.status === "confirmed" && <Button variant="outline" size="sm" onClick={() => handleStatusChange(a.id, "in_progress")} disabled={updateStatus.isPending}>Start</Button>}
                  {a.status === "in_progress" && <Button variant="outline" size="sm" onClick={() => handleStatusChange(a.id, "completed")} disabled={updateStatus.isPending}>Complete</Button>}
                  {(a.status === "scheduled" || a.status === "confirmed") && (
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleStatusChange(a.id, "cancelled")} disabled={updateStatus.isPending}>Cancel</Button>
                  )}
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p className="text-center text-muted-foreground py-8">No appointments found.</p>}
        </div>
      )}

      <AddAppointmentModal open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
};

export default AppointmentsPage;
