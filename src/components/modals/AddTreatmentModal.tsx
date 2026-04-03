import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateTreatment } from "@/hooks/useApiHooks";
import { toast } from "sonner";

interface Props { open: boolean; onOpenChange: (open: boolean) => void; }

export function AddTreatmentModal({ open, onOpenChange }: Props) {
  const [form, setForm] = useState({ name: "", category: "", description: "", duration_estimate: "", base_price: "", status: "active" });
  const createTreatment = useCreateTreatment();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.category) { toast.error("Name and category are required."); return; }
    createTreatment.mutate({
      name: form.name,
      category: form.category,
      description: form.description || undefined,
      duration_estimate: form.duration_estimate || undefined,
      base_price: form.base_price ? parseFloat(form.base_price) : undefined,
      currency: "EUR",
      status: form.status as "active" | "inactive" | "draft",
    }, {
      onSuccess: () => {
        toast.success("Treatment created successfully");
        onOpenChange(false);
        setForm({ name: "", category: "", description: "", duration_estimate: "", base_price: "", status: "active" });
      },
      onError: (err) => toast.error(`Failed: ${err.message}`),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Add Treatment</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="text-sm font-medium mb-1 block">Treatment Name *</label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Dental Implants (Full Arch)" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1 block">Category *</label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="Dental" /></div>
            <div><label className="text-sm font-medium mb-1 block">Duration Estimate</label><Input value={form.duration_estimate} onChange={e => setForm(f => ({ ...f, duration_estimate: e.target.value }))} placeholder="3–5 days" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm font-medium mb-1 block">Base Price (EUR)</label><Input type="number" value={form.base_price} onChange={e => setForm(f => ({ ...f, base_price: e.target.value }))} placeholder="8500" /></div>
            <div>
              <label className="text-sm font-medium mb-1 block">Status</label>
              <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="draft">Draft</SelectItem><SelectItem value="inactive">Inactive</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <div><label className="text-sm font-medium mb-1 block">Description</label><Input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Full arch implant restoration..." /></div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={createTreatment.isPending}>{createTreatment.isPending ? "Creating..." : "Create Treatment"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
