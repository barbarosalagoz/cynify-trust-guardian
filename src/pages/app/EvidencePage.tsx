import { useEvidence } from "@/hooks/useAutomationHooks";
import type { EvidenceStatus } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import {
  FileCheck, FileX, FileClock, FileSearch, Shield, Download,
  Loader2, Inbox,
} from "lucide-react";
import { useState } from "react";

const statusConfig: Record<EvidenceStatus, { icon: typeof FileCheck; color: string; bg: string; label: string }> = {
  collecting: { icon: FileClock,  color: "text-primary",                      bg: "bg-primary/10",                      label: "Collecting" },
  collected:  { icon: FileSearch, color: "text-[hsl(var(--cynify-warning))]", bg: "bg-[hsl(var(--cynify-warning))]/10", label: "Collected" },
  verified:   { icon: FileCheck,  color: "text-[hsl(var(--cynify-success))]", bg: "bg-[hsl(var(--cynify-success))]/10", label: "Verified" },
  expired:    { icon: FileX,      color: "text-destructive",                  bg: "bg-destructive/10",                  label: "Expired" },
  failed:     { icon: FileX,      color: "text-destructive",                  bg: "bg-destructive/10",                  label: "Failed" },
};

function formatBytes(bytes?: number): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

const EvidencePage = () => {
  const { data: evidence = [], isLoading } = useEvidence();
  const [filter, setFilter] = useState<string>("all");

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const filtered = filter === "all" ? evidence : evidence.filter(e => e.status === filter);

  const stats = {
    total: evidence.length,
    verified: evidence.filter(e => e.status === "verified").length,
    expiringSoon: evidence.filter(e => {
      if (!e.expires_at) return false;
      const days = (new Date(e.expires_at).getTime() - Date.now()) / 86400000;
      return days > 0 && days < 30;
    }).length,
    expired: evidence.filter(e => e.status === "expired").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Evidence</h1>
        <p className="text-sm text-muted-foreground mt-1">Compliance evidence collection — integrity, verification & audit readiness</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Records", value: stats.total, icon: Shield, color: "text-primary" },
          { label: "Verified", value: stats.verified, icon: FileCheck, color: "text-[hsl(var(--cynify-success))]" },
          { label: "Expiring Soon", value: stats.expiringSoon, icon: FileClock, color: "text-[hsl(var(--cynify-warning))]" },
          { label: "Expired", value: stats.expired, icon: FileX, color: "text-destructive" },
        ].map((s, i) => (
          <div key={i} className="card-stat">
            <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
            <p className="font-display text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {["all", "verified", "collected", "collecting", "expired", "failed"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Evidence List */}
      <div className="space-y-3">
        {filtered.map(ev => {
          const cfg = statusConfig[ev.status];
          const StatusIcon = cfg.icon;
          const isExpiringSoon = ev.expires_at && (new Date(ev.expires_at).getTime() - Date.now()) / 86400000 < 30 && ev.status !== "expired";

          return (
            <div key={ev.id} className="card-elevated p-4">
              <div className="flex items-start gap-3">
                <div className={`h-9 w-9 rounded-lg ${cfg.bg} flex items-center justify-center shrink-0`}>
                  <StatusIcon className={`h-4 w-4 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="text-sm font-medium text-foreground truncate">{ev.title}</h3>
                    <Badge variant="outline" className={`text-[10px] shrink-0 ${cfg.color}`}>{cfg.label}</Badge>
                    {isExpiringSoon && <Badge variant="outline" className="text-[10px] text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/30">Expiring Soon</Badge>}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                    <span>{ev.evidence_type.replace(/_/g, " ")}</span>
                    <span className="text-[10px]">•</span>
                    <span>{ev.category}</span>
                    <span className="text-[10px]">•</span>
                    <span>{formatBytes(ev.size_bytes)}</span>
                    <span className="text-[10px]">•</span>
                    <span>{ev.source}</span>
                  </div>
                  {ev.hash && (
                    <p className="text-[10px] text-muted-foreground mt-1 font-mono">{ev.hash}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>Collected: {new Date(ev.collected_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                    {ev.verified_at && <span>Verified: {new Date(ev.verified_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>}
                    {ev.expires_at && <span className={isExpiringSoon ? "text-[hsl(var(--cynify-warning))]" : ""}>Expires: {new Date(ev.expires_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>}
                  </div>
                  {ev.workflow_name && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Shield className="h-3 w-3" /> {ev.workflow_name}
                    </p>
                  )}
                </div>
                {ev.status === "verified" && (
                  <button className="shrink-0 p-2 rounded-lg hover:bg-muted/50 transition-colors text-muted-foreground hover:text-foreground">
                    <Download className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Inbox className="h-8 w-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No evidence records matching this filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EvidencePage;
