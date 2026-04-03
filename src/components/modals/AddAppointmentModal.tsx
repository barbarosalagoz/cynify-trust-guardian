import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateAppointment } from "@/hooks/useApiHooks";
import { toast } from "sonner";

interface Props { open: boolean; onOpenChange: (open: boolean) => void; }

export function AddAppointmentModal({ open, onOpenChange }: Props) {
  const [form, setForm] = useState({ patient_name: "", treatment_name: "", assigned_doctor_name: "", scheduled_at: "", duration_minutes: "60", location: "", notes: "" });
  const createAppointment = useCreateAppointment();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_name || !form.scheduled_at) {
      toast.error("Patient name and scheduled date are required.");
      return;
    }
    createAppointment.mutate({
      patient_name: form.patient_name,
      treatment_name: form.treatment_name || undefined,
      assigned_doctor_name: form.assigned_doctor_name || undefined,
      scheduled_at: new Date(form.scheduled_at).toISOString(),
      duration_minutes: parseInt(form.duration_minutes) || 60,
      location: form.location || undefined,
      notes: form.notes || undefined,
    }, {
      onSuccess: () => {
        toast.success("Appointment created successfully");
        onOpenChange(false);
        setForm({ patient_name: "", treatment_name: "", assigned_doctor_name: "", scheduled_at: "", duration_minutes: "60", location: "", notes: "" });
      },
      onError: (err) => toast.error(`Failed: ${err.message}`),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>New Appointment</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="text-sm font-medium mb-1 block">Patient Name *</label><Input value={form.patient_name} onChange={e => setForm(f => ({ ...f, patient_name: e.target.value }))} placeholder="Hans Müller" /></div>
          <div><label className="text-sm font-medium mb-1 block">Treatment</label><Input value={form.treatment_name} onChange={e => setForm(f => ({ ...f, treatment_name: e.target.value }))} placeholder="Dental Implants" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1 block">Doctor</label><Input value={form.assigned_doctor_name} onChange={e => setForm(f => ({ ...f, assigned_doctor_name: e.target.value }))} placeholder="Dr. Ayşe Kaya" /></div>
            <div><label className="text-sm font-medium mb-1 block">Location</label><Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Op Room 2" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1 block">Date & Time *</label><Input type="datetime-local" value={form.scheduled_at} onChange={e => setForm(f => ({ ...f, scheduled_at: e.target.value }))} /></div>
            <div><label className="text-sm font-medium mb-1 block">Duration (min)</label><Input type="number" value={form.duration_minutes} onChange={e => setForm(f => ({ ...f, duration_minutes: e.target.value }))} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createAppointment.isPending}>{createAppointment.isPending ? "Creating..." : "Create Appointment"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
