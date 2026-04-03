import { securityIncidents } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, ShieldAlert } from "lucide-react";

const severityColors: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/20",
  high: "bg-destructive/10 text-destructive border-destructive/20",
  medium: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
  low: "bg-muted text-muted-foreground",
};

const statusColors: Record<string, string> = {
  open: "bg-destructive/10 text-destructive border-destructive/20",
  investigating: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
  contained: "bg-primary/10 text-primary border-primary/20",
  resolved: "bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))] border-[hsl(var(--cynify-success))]/20",
  closed: "bg-muted text-muted-foreground",
};

const SecurityIncidentsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Security Incidents</h1>
        <p className="text-sm text-muted-foreground mt-1">Track, investigate, and resolve security events</p>
      </div>
      <Button><Plus className="h-4 w-4 mr-2" /> Report Incident</Button>
    </div>

    <div className="space-y-4">
      {securityIncidents.map(inc => (
        <div key={inc.id} className="card-elevated p-5">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0 mt-0.5">
              <ShieldAlert className="h-5 w-5 text-destructive" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-mono text-xs text-muted-foreground">{inc.id}</span>
                <Badge variant="outline" className={severityColors[inc.severity]}>{inc.severity}</Badge>
                <Badge variant="outline" className={statusColors[inc.status]}>{inc.status}</Badge>
                <Badge variant="outline" className="text-[10px]">{inc.incident_type}</Badge>
              </div>
              <h3 className="font-medium text-foreground">{inc.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{inc.summary}</p>
              <p className="text-xs text-muted-foreground mt-2">
                Reported by {inc.reporter_name} · {new Date(inc.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                {inc.affected_records !== undefined && ` · ${inc.affected_records} record${inc.affected_records !== 1 ? "s" : ""} affected`}
                {inc.resolved_at && ` · Resolved ${new Date(inc.resolved_at).toLocaleDateString("en-GB")}`}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default SecurityIncidentsPage;
