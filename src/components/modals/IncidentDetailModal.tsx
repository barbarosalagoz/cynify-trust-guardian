import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { SecurityIncident } from "@/types/domain";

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

interface Props { incident: SecurityIncident | null; open: boolean; onOpenChange: (open: boolean) => void; }

export function IncidentDetailModal({ incident, open, onOpenChange }: Props) {
  if (!incident) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Incident Detail</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs text-muted-foreground">{incident.id}</span>
            <Badge variant="outline" className={severityColors[incident.severity]}>{incident.severity}</Badge>
            <Badge variant="outline" className={statusColors[incident.status]}>{incident.status}</Badge>
            <Badge variant="outline" className="text-[10px]">{incident.incident_type}</Badge>
          </div>
          <h3 className="font-display text-lg font-semibold text-foreground">{incident.title}</h3>
          <dl className="grid grid-cols-[130px_1fr] gap-y-2 gap-x-4 text-sm">
            <dt className="text-muted-foreground font-medium">Reporter</dt><dd>{incident.reporter_name}</dd>
            <dt className="text-muted-foreground font-medium">Created</dt><dd>{new Date(incident.created_at).toLocaleString("en-GB")}</dd>
            <dt className="text-muted-foreground font-medium">Last Updated</dt><dd>{new Date(incident.updated_at).toLocaleString("en-GB")}</dd>
            {incident.resolved_at && <><dt className="text-muted-foreground font-medium">Resolved</dt><dd>{new Date(incident.resolved_at).toLocaleString("en-GB")}</dd></>}
            <dt className="text-muted-foreground font-medium">Records Affected</dt><dd>{incident.affected_records ?? 0}</dd>
          </dl>
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">Summary</p>
            <div className="bg-muted/50 rounded-lg p-3 text-sm text-foreground leading-relaxed">{incident.summary}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
