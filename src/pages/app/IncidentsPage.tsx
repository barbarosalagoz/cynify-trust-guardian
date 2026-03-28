import { incidents } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, AlertTriangle } from "lucide-react";

const severityColors: Record<string, string> = {
  high: "bg-destructive/10 text-destructive border-destructive/20",
  medium: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20",
  low: "bg-muted text-muted-foreground",
};

const statusColors: Record<string, string> = {
  investigating: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20",
  contained: "bg-primary/10 text-primary border-primary/20",
  resolved: "bg-cynify-success/10 text-cynify-success border-cynify-success/20",
  open: "bg-destructive/10 text-destructive border-destructive/20",
  closed: "bg-muted text-muted-foreground",
};

const IncidentsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Incidents</h1>
        <p className="text-sm text-muted-foreground mt-1">Track and manage security incidents and breach responses</p>
      </div>
      <Button><Plus className="h-4 w-4 mr-2" /> Report Incident</Button>
    </div>
    <div className="space-y-4">
      {incidents.map((inc) => (
        <div key={inc.id} className="card-elevated p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0 mt-0.5">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-muted-foreground">{inc.id}</span>
                  <Badge variant="outline" className={severityColors[inc.severity]}>{inc.severity}</Badge>
                  <Badge variant="outline" className={statusColors[inc.status]}>{inc.status}</Badge>
                </div>
                <h3 className="font-medium text-foreground">{inc.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">Assigned to {inc.assignee} · Created {inc.created} · {inc.affected} records affected</p>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default IncidentsPage;
