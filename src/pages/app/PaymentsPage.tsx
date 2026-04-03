import { useState } from "react";
import { usePayments } from "@/hooks/useApiHooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, CreditCard, Loader2 } from "lucide-react";
import { RecordPaymentModal } from "@/components/modals/RecordPaymentModal";

const statusColors: Record<string, string> = {
  pending: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
  paid: "bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))] border-[hsl(var(--cynify-success))]/20",
  failed: "bg-destructive/10 text-destructive border-destructive/20",
  refunded: "bg-muted text-muted-foreground",
  partially_paid: "bg-primary/10 text-primary border-primary/20",
};

const PaymentsPage = () => {
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data: payments = [], isLoading } = usePayments();

  const filtered = payments.filter(p =>
    `${p.patient_name} ${p.reference_id} ${p.id}`.toLowerCase().includes(search.toLowerCase())
  );

  const totalReceived = payments.filter(p => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const totalPending = payments.filter(p => p.status === "pending" || p.status === "partially_paid").reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Payments</h1>
          <p className="text-sm text-muted-foreground mt-1">Payment tracking and reconciliation</p>
        </div>
        <Button onClick={() => setAddOpen(true)}><CreditCard className="h-4 w-4 mr-2" /> Record Payment</Button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="card-stat"><p className="text-xs text-muted-foreground mb-1">Total Received</p><p className="font-display text-2xl font-bold text-[hsl(var(--cynify-success))]">€{totalReceived.toLocaleString()}</p></div>
        <div className="card-stat"><p className="text-xs text-muted-foreground mb-1">Pending</p><p className="font-display text-2xl font-bold text-[hsl(var(--cynify-warning))]">€{totalPending.toLocaleString()}</p></div>
        <div className="card-stat"><p className="text-xs text-muted-foreground mb-1">Transactions</p><p className="font-display text-2xl font-bold text-foreground">{payments.length}</p></div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by patient, reference, or amount..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : (
        <div className="card-elevated overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Reference</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Patient</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Treatment</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Amount</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Method</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.reference_id || p.id}</td>
                  <td className="px-4 py-3 text-foreground font-medium">{p.patient_name}</td>
                  <td className="px-4 py-3 text-foreground">{p.treatment_name || "—"}</td>
                  <td className="px-4 py-3 text-foreground font-medium">€{p.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-foreground">{p.method || "—"}</td>
                  <td className="px-4 py-3"><Badge variant="outline" className={`text-[10px] ${statusColors[p.status]}`}>{p.status.replace("_", " ")}</Badge></td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(p.updated_at).toLocaleDateString("en-GB")}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No payments found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <RecordPaymentModal open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
};

export default PaymentsPage;
