import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreatePayment } from "@/hooks/useApiHooks";
import { toast } from "sonner";

interface Props { open: boolean; onOpenChange: (open: boolean) => void; }

export function RecordPaymentModal({ open, onOpenChange }: Props) {
  const [form, setForm] = useState({ patient_name: "", treatment_name: "", amount: "", method: "", status: "pending", notes: "" });
  const createPayment = useCreatePayment();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_name || !form.amount) { toast.error("Patient name and amount are required."); return; }
    createPayment.mutate({
      patient_name: form.patient_name,
      treatment_name: form.treatment_name || undefined,
      amount: parseFloat(form.amount),
      currency: "EUR",
      status: form.status as "pending" | "paid",
      method: form.method || undefined,
      notes: form.notes || undefined,
    }, {
      onSuccess: () => {
        toast.success("Payment recorded successfully");
        onOpenChange(false);
        setForm({ patient_name: "", treatment_name: "", amount: "", method: "", status: "pending", notes: "" });
      },
      onError: (err) => toast.error(`Failed: ${err.message}`),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Record Payment</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="text-sm font-medium mb-1 block">Patient Name *</label><Input value={form.patient_name} onChange={e => setForm(f => ({ ...f, patient_name: e.target.value }))} placeholder="Hans Müller" /></div>
          <div><label className="text-sm font-medium mb-1 block">Treatment</label><Input value={form.treatment_name} onChange={e => setForm(f => ({ ...f, treatment_name: e.target.value }))} placeholder="Dental Implants" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1 block">Amount (EUR) *</label><Input type="number" step="0.01" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} placeholder="8500" /></div>
            <div>
              <label className="text-sm font-medium mb-1 block">Method</label>
              <Select value={form.method} onValueChange={v => setForm(f => ({ ...f, method: v }))}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent><SelectItem value="Bank Transfer">Bank Transfer</SelectItem><SelectItem value="Credit Card">Credit Card</SelectItem><SelectItem value="Cash">Cash</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Status</label>
            <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="pending">Pending</SelectItem><SelectItem value="paid">Paid</SelectItem><SelectItem value="partially_paid">Partially Paid</SelectItem></SelectContent>
            </Select>
          </div>
          <div><label className="text-sm font-medium mb-1 block">Notes</label><Input value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Optional notes..." /></div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createPayment.isPending}>{createPayment.isPending ? "Recording..." : "Record Payment"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
