import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { AuditLog } from "@/types/domain";

const severityColors: Record<string, string> = {
  info: "bg-primary/10 text-primary border-primary/20",
  warning: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
  critical: "bg-destructive/10 text-destructive border-destructive/20",
};

interface Props { log: AuditLog | null; open: boolean; onOpenChange: (open: boolean) => void; }

export function AuditLogDetailModal({ log, open, onOpenChange }: Props) {
  if (!log) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Audit Event Detail</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={severityColors[log.severity]}>{log.severity}</Badge>
            <code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{log.action}</code>
          </div>
          <dl className="grid grid-cols-[120px_1fr] gap-y-2 gap-x-4 text-sm">
            <dt className="text-muted-foreground font-medium">Event ID</dt><dd className="font-mono text-xs">{log.id}</dd>
            <dt className="text-muted-foreground font-medium">Timestamp</dt><dd>{new Date(log.timestamp).toLocaleString("en-GB")}</dd>
            <dt className="text-muted-foreground font-medium">Actor</dt><dd>{log.actor_name}</dd>
            <dt className="text-muted-foreground font-medium">Action</dt><dd className="font-mono text-xs">{log.action}</dd>
            <dt className="text-muted-foreground font-medium">Resource Type</dt><dd>{log.resource_type}</dd>
            {log.resource_id && <><dt className="text-muted-foreground font-medium">Resource ID</dt><dd className="font-mono text-xs">{log.resource_id}</dd></>}
            <dt className="text-muted-foreground font-medium">Severity</dt><dd><Badge variant="outline" className={severityColors[log.severity]}>{log.severity}</Badge></dd>
            {log.ip_address && <><dt className="text-muted-foreground font-medium">IP Address</dt><dd className="font-mono text-xs">{log.ip_address}</dd></>}
          </dl>
          {log.details && (
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Details</p>
              <div className="bg-muted/50 rounded-lg p-3 text-sm text-foreground">{log.details}</div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
