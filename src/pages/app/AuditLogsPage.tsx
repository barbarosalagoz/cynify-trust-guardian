import { useState } from "react";
import { useAuditLogs } from "@/hooks/useApiHooks";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, ScrollText, Loader2, Eye, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuditLogDetailModal } from "@/components/modals/AuditLogDetailModal";
import type { AuditLog } from "@/types/domain";

const severityColors: Record<string, string> = {
  info: "bg-primary/10 text-primary border-primary/20",
  warning: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
  critical: "bg-destructive/10 text-destructive border-destructive/20",
};

const AuditLogsPage = () => {
  const [search, setSearch] = useState("");
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const { data: auditLogs = [], isLoading } = useAuditLogs();

  const filtered = auditLogs.filter(l =>
    `${l.actor_name} ${l.action} ${l.resource_type} ${l.resource_id} ${l.details}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Audit Logs</h1>
        <p className="text-sm text-muted-foreground mt-1">Complete audit trail — searchable and filterable</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 md:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search audit events..." className="pl-9 h-11 md:h-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <div className="card-elevated p-10 text-center">
          <ScrollText className="h-10 w-10 mx-auto text-muted-foreground/60 mb-3" />
          <h3 className="font-display font-semibold text-foreground">No audit events</h3>
          <p className="text-sm text-muted-foreground mt-1">Events will appear here as actions are taken in the platform.</p>
        </div>
      ) : (
        <>
        {/* Mobile timeline */}
        <ol className="md:hidden relative space-y-3 pl-5 border-l border-border/60">
          {filtered.map(log => (
            <li key={log.id} className="relative">
              <span className="absolute -left-[26px] top-3 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background" />
              <button onClick={() => setSelectedLog(log)} className="w-full text-left card-elevated p-3 active:bg-muted/30 transition-colors">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <code className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono">{log.action}</code>
                  <Badge variant="outline" className={`text-[10px] ${severityColors[log.severity]}`}>{log.severity}</Badge>
                </div>
                <p className="text-sm text-foreground line-clamp-2">{log.details}</p>
                <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {new Date(log.timestamp).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })} · {log.actor_name}
                </p>
              </button>
            </li>
          ))}
        </ol>
        {/* Desktop table */}
        <div className="hidden md:block card-elevated overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Timestamp</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Actor</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Action</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Resource</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Severity</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Details</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(log => (
                <tr key={log.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors cursor-pointer" onClick={() => setSelectedLog(log)}>
                  <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{new Date(log.timestamp).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                  <td className="px-4 py-3 text-foreground font-medium">{log.actor_name}</td>
                  <td className="px-4 py-3"><code className="text-xs bg-muted px-1.5 py-0.5 rounded font-mono">{log.action}</code></td>
                  <td className="px-4 py-3 text-foreground"><span className="text-xs">{log.resource_type}</span>{log.resource_id && <span className="text-xs text-muted-foreground ml-1">({log.resource_id})</span>}</td>
                  <td className="px-4 py-3"><Badge variant="outline" className={`text-[10px] ${severityColors[log.severity]}`}>{log.severity}</Badge></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">{log.details}</td>
                  <td className="px-4 py-3"><Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); setSelectedLog(log); }}><Eye className="h-3.5 w-3.5" /></Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <div className="card-elevated p-4 bg-muted/30 border-dashed">
        <div className="flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-primary shrink-0" />
          <p className="text-xs text-muted-foreground"><strong>Audit integrity:</strong> All events are immutably logged with actor identity, timestamp, IP address, and affected resource. Logs are retained per your organization's policy and are available for export.</p>
        </div>
      </div>

      <AuditLogDetailModal log={selectedLog} open={!!selectedLog} onOpenChange={(open) => { if (!open) setSelectedLog(null); }} />
    </div>
  );
};

export default AuditLogsPage;
