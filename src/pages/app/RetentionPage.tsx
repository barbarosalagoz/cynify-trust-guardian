import { Clock, AlertTriangle, CheckCircle, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const retentionItems = [
  { doc: "Passport Scan — Hans Müller", category: "Identity", retention: "2 years", expires: "2027-03-27", status: "active" as const, daysLeft: 730 },
  { doc: "Lab Results — James Williams", category: "Medical", retention: "10 years", expires: "2035-03-26", status: "active" as const, daysLeft: 3650 },
  { doc: "Travel Insurance — Old Patient", category: "Travel", retention: "1 year", expires: "2025-04-15", status: "expiring" as const, daysLeft: 18 },
  { doc: "Invoice #INV-7201", category: "Financial", retention: "7 years", expires: "2025-05-01", status: "expiring" as const, daysLeft: 34 },
  { doc: "Consent Form v1.0 — Legacy", category: "Consent", retention: "5 years", expires: "2025-03-30", status: "overdue" as const, daysLeft: -2 },
];

const statusConfig: Record<string, { color: string; icon: typeof CheckCircle }> = {
  active: { color: "bg-cynify-success/10 text-cynify-success border-cynify-success/20", icon: CheckCircle },
  expiring: { color: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20", icon: Clock },
  overdue: { color: "bg-destructive/10 text-destructive border-destructive/20", icon: AlertTriangle },
};

const RetentionPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground">Retention & Lifecycle</h1>
      <p className="text-sm text-muted-foreground mt-1">Track document retention periods, expirations, and deletion schedules</p>
    </div>

    <div className="grid md:grid-cols-3 gap-4">
      <div className="card-stat"><CheckCircle className="h-5 w-5 text-cynify-success mb-2" /><p className="font-display text-2xl font-bold text-foreground">842</p><p className="text-xs text-muted-foreground">Active Documents</p></div>
      <div className="card-stat"><Clock className="h-5 w-5 text-cynify-warning mb-2" /><p className="font-display text-2xl font-bold text-foreground">8</p><p className="text-xs text-muted-foreground">Expiring Soon</p></div>
      <div className="card-stat"><AlertTriangle className="h-5 w-5 text-destructive mb-2" /><p className="font-display text-2xl font-bold text-foreground">3</p><p className="text-xs text-muted-foreground">Overdue for Review</p></div>
    </div>

    <div className="card-elevated overflow-hidden">
      <table className="w-full text-sm">
        <thead><tr className="border-b bg-muted/50">
          <th className="text-left p-3 font-medium text-muted-foreground">Document</th>
          <th className="text-left p-3 font-medium text-muted-foreground">Category</th>
          <th className="text-left p-3 font-medium text-muted-foreground">Retention</th>
          <th className="text-left p-3 font-medium text-muted-foreground">Expires</th>
          <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
        </tr></thead>
        <tbody>
          {retentionItems.map((r, i) => {
            const cfg = statusConfig[r.status];
            return (
              <tr key={i} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                <td className="p-3 font-medium text-foreground">{r.doc}</td>
                <td className="p-3 text-muted-foreground">{r.category}</td>
                <td className="p-3 text-muted-foreground">{r.retention}</td>
                <td className="p-3 text-muted-foreground">{r.expires}</td>
                <td className="p-3"><Badge variant="outline" className={cfg.color}>{r.status}</Badge></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

export default RetentionPage;
