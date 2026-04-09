import { useJobs } from "@/hooks/useAutomationHooks";
import type { JobStatus } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import {
  Cog, CheckCircle2, XCircle, Clock, RefreshCw, AlertTriangle, Inbox,
  Loader2, Play, ArrowUpRight,
} from "lucide-react";
import { useState } from "react";

const statusConfig: Record<JobStatus, { icon: typeof CheckCircle2; color: string; bg: string; label: string }> = {
  queued:       { icon: Clock,          color: "text-muted-foreground",             bg: "bg-muted/30",                             label: "Queued" },
  running:      { icon: Play,           color: "text-primary",                      bg: "bg-primary/10",                            label: "Running" },
  completed:    { icon: CheckCircle2,   color: "text-[hsl(var(--cynify-success))]", bg: "bg-[hsl(var(--cynify-success))]/10",       label: "Completed" },
  failed:       { icon: XCircle,        color: "text-destructive",                  bg: "bg-destructive/10",                        label: "Failed" },
  retrying:     { icon: RefreshCw,      color: "text-[hsl(var(--cynify-warning))]", bg: "bg-[hsl(var(--cynify-warning))]/10",       label: "Retrying" },
  cancelled:    { icon: XCircle,        color: "text-muted-foreground",             bg: "bg-muted/30",                             label: "Cancelled" },
  dead_letter:  { icon: AlertTriangle,  color: "text-destructive",                  bg: "bg-destructive/10",                        label: "Dead Letter" },
};

const priorityColors: Record<string, string> = {
  low: "text-muted-foreground",
  normal: "text-foreground",
  high: "text-[hsl(var(--cynify-warning))]",
  critical: "text-destructive",
};

const JobsPage = () => {
  const { data: jobs = [], isLoading } = useJobs();
  const [filter, setFilter] = useState<string>("all");

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const filtered = filter === "all" ? jobs : jobs.filter(j => j.status === filter);

  const stats = {
    queued: jobs.filter(j => j.status === "queued").length,
    running: jobs.filter(j => j.status === "running").length,
    failed: jobs.filter(j => j.status === "failed" || j.status === "dead_letter").length,
    retrying: jobs.filter(j => j.status === "retrying").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Jobs</h1>
        <p className="text-sm text-muted-foreground mt-1">Background job execution — queue, retries & lifecycle</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Queued", value: stats.queued, icon: Inbox, color: "text-muted-foreground" },
          { label: "Running", value: stats.running, icon: Play, color: "text-primary" },
          { label: "Retrying", value: stats.retrying, icon: RefreshCw, color: "text-[hsl(var(--cynify-warning))]" },
          { label: "Failed / Dead", value: stats.failed, icon: AlertTriangle, color: "text-destructive" },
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
        {["all", "queued", "running", "retrying", "failed", "completed", "dead_letter"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f
                ? "bg-primary text-primary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            {f === "dead_letter" ? "Dead Letter" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Job List */}
      <div className="space-y-3">
        {filtered.map(job => {
          const cfg = statusConfig[job.status];
          const StatusIcon = cfg.icon;
          return (
            <div key={job.id} className="card-elevated p-4">
              <div className="flex items-start gap-3">
                <div className={`h-9 w-9 rounded-lg ${cfg.bg} flex items-center justify-center shrink-0`}>
                  <StatusIcon className={`h-4 w-4 ${cfg.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="text-sm font-medium text-foreground truncate">{job.name}</h3>
                    <Badge variant="outline" className={`text-[10px] shrink-0 ${cfg.color}`}>{cfg.label}</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                    <span>{job.id}</span>
                    <span className="text-[10px]">•</span>
                    <span>{job.job_type}</span>
                    <span className="text-[10px]">•</span>
                    <span className={priorityColors[job.priority]}>{job.priority} priority</span>
                    <span className="text-[10px]">•</span>
                    <span>Attempt {job.attempts}/{job.max_attempts}</span>
                  </div>
                  {job.workflow_name && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Cog className="h-3 w-3" /> {job.workflow_name}
                    </p>
                  )}
                  {job.error_message && (
                    <p className="text-xs text-destructive mt-2 bg-destructive/5 rounded-lg p-2 font-mono">{job.error_message}</p>
                  )}
                  {job.next_retry_at && (
                    <p className="text-xs text-[hsl(var(--cynify-warning))] mt-1">
                      Next retry: {new Date(job.next_retry_at).toLocaleString("en-GB", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" })}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Inbox className="h-8 w-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No jobs matching this filter.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobsPage;
