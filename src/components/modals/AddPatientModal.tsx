import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreatePatient } from "@/hooks/useApiHooks";
import { toast } from "sonner";
import type { JourneyStatus } from "@/types/domain";

interface Props { open: boolean; onOpenChange: (open: boolean) => void; }

export function AddPatientModal({ open, onOpenChange }: Props) {
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", phone: "", nationality: "", date_of_birth: "", gender: "" as string, sensitivity: "standard" as string, notes: "" });
  const createPatient = useCreatePatient();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.first_name || !form.last_name || !form.nationality) {
      toast.error("First name, last name, and nationality are required.");
      return;
    }
    createPatient.mutate({
      first_name: form.first_name,
      last_name: form.last_name,
      email: form.email || undefined,
      phone: form.phone || undefined,
      nationality: form.nationality,
      date_of_birth: form.date_of_birth || undefined,
      gender: (form.gender || undefined) as "male" | "female" | "other" | undefined,
      sensitivity: form.sensitivity as "standard" | "elevated" | "critical",
      journey_status: "inquiry" as JourneyStatus,
      notes: form.notes || undefined,
    }, {
      onSuccess: () => {
        toast.success("Patient created successfully");
        onOpenChange(false);
        setForm({ first_name: "", last_name: "", email: "", phone: "", nationality: "", date_of_birth: "", gender: "", sensitivity: "standard", notes: "" });
      },
      onError: (err) => toast.error(`Failed to create patient: ${err.message}`),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Add Patient</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1 block">First Name *</label><Input value={form.first_name} onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} placeholder="Hans" /></div>
            <div><label className="text-sm font-medium mb-1 block">Last Name *</label><Input value={form.last_name} onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} placeholder="Müller" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1 block">Email</label><Input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="hans@mail.de" /></div>
            <div><label className="text-sm font-medium mb-1 block">Phone</label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+49 170 ..." /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1 block">Nationality *</label><Input value={form.nationality} onChange={e => setForm(f => ({ ...f, nationality: e.target.value }))} placeholder="Germany" /></div>
            <div><label className="text-sm font-medium mb-1 block">Date of Birth</label><Input type="date" value={form.date_of_birth} onChange={e => setForm(f => ({ ...f, date_of_birth: e.target.value }))} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">Gender</label>
              <Select value={form.gender} onValueChange={v => setForm(f => ({ ...f, gender: v }))}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Sensitivity</label>
              <Select value={form.sensitivity} onValueChange={v => setForm(f => ({ ...f, sensitivity: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="standard">Standard</SelectItem><SelectItem value="elevated">Elevated</SelectItem><SelectItem value="critical">Critical</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <div><label className="text-sm font-medium mb-1 block">Notes</label><Input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional intake notes..." /></div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createPatient.isPending}>{createPatient.isPending ? "Creating..." : "Create Patient"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
