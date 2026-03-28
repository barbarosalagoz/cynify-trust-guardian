import { vendors } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, Building2 } from "lucide-react";

const riskColors: Record<string, string> = {
  high: "bg-destructive/10 text-destructive border-destructive/20",
  medium: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20",
  low: "bg-cynify-success/10 text-cynify-success border-cynify-success/20",
};
const dpaColors: Record<string, string> = {
  signed: "bg-cynify-success/10 text-cynify-success border-cynify-success/20",
  pending: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20",
  expired: "bg-destructive/10 text-destructive border-destructive/20",
};

const VendorsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Vendor Register</h1>
        <p className="text-sm text-muted-foreground mt-1">Track third-party data sharing relationships</p>
      </div>
      <Button><Plus className="h-4 w-4 mr-2" /> Add Vendor</Button>
    </div>
    <div className="grid md:grid-cols-2 gap-5">
      {vendors.map((v) => (
        <div key={v.id} className="card-elevated p-5">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-medium text-foreground">{v.name}</h3>
                <Badge variant="outline" className={v.status === "active" ? "bg-cynify-success/10 text-cynify-success border-cynify-success/20" : "bg-muted text-muted-foreground"}>{v.status}</Badge>
              </div>
              <p className="text-xs text-muted-foreground mb-2">{v.category} · Contact: {v.contact}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className={riskColors[v.riskLevel]}>Risk: {v.riskLevel}</Badge>
                <Badge variant="outline" className={dpaColors[v.dpaStatus]}>DPA: {v.dpaStatus}</Badge>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {v.sharedData.map((d) => (
                  <span key={d} className="text-[10px] bg-muted px-2 py-0.5 rounded-full text-muted-foreground">{d}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default VendorsPage;
