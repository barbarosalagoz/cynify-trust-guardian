import { consents } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const ConsentsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Consent Management</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage consent forms, privacy notices, and policy acknowledgments</p>
      </div>
      <Button><Plus className="h-4 w-4 mr-2" /> New Consent</Button>
    </div>
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
      {consents.map((c) => {
        const total = c.collected + c.pending;
        const pct = total > 0 ? Math.round((c.collected / total) * 100) : 0;
        return (
          <div key={c.id} className="card-elevated p-5">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-display font-semibold text-foreground text-sm">{c.name}</h3>
              <Badge variant="outline" className={c.status === "active" ? "bg-cynify-success/10 text-cynify-success border-cynify-success/20" : ""}>{c.status}</Badge>
            </div>
            <p className="text-xs text-muted-foreground mb-3">Version {c.version}</p>
            {total > 0 && (
              <>
                <Progress value={pct} className="h-1.5 mb-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{c.collected} collected</span>
                  <span>{c.pending} pending</span>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

export default ConsentsPage;
