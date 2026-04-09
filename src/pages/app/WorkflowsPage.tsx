import { useWorkflows, useWorkflowRuns } from "@/hooks/useAutomationHooks";
import { workflowCategoryLabels } from "@/types/domain";
import type { Workflow, WorkflowRunStatus } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  GitBranch, Play, Pause, Clock, CheckCircle2, XCircle, AlertTriangle,
  Calendar, Loader2, ArrowUpRight,
} from "lucide-react";
import { useState } from "react";

const statusConfig: Record<string, { icon: typeof CheckCircle2; color: string; bg: string }> = {
  active:    { icon: CheckCircle2, color: "text-[hsl(var(--cynify-success))]", bg: "bg-[hsl(var(--cynify-success))]/10" },
  paused:    { icon: Pause,        color: "text-[hsl(var(--cynify-warning))]", bg: "bg-[hsl(var(--cynify-warning))]/10" },
  draft:     { icon: Clock,        color: "text-muted-foreground",             bg: "bg-muted/30" },
  archived:  { icon: XCircle,      color: "text-muted-foreground",             bg: "bg-muted/30" },
};

const runStatusConfig: Record<WorkflowRunStatus, { color: string; label: string }> = {
  pending:   { color: "bg-muted text-muted-foreground", label: "Pending" },
  running:   { color: "bg-primary/10 text-primary", label: "Running" },
  completed: { color: "bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))]", label: "Completed" },
  failed:    { color: "bg-destructive/10 text-destructive", label: "Failed" },
  cancelled: { color: "bg-muted text-muted-foreground", label: "Cancelled" },
};

const WorkflowsPage = () => {
  const { data: workflows = [], isLoading } = useWorkflows();
  const { data: runs = [] } = useWorkflowRuns();
  const [filter, setFilter] = useState<string>("all");

  if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const filtered = filter === "all" ? workflows : workflows.filter(w => w.status === filter);

  const stats = {
    active: workflows.filter(w => w.status === "active").length,
    running: runs.filter(r => r.status === "running").length,
    completed24h: runs.filter(r => r.status === "completed").length,
    failed24h: runs.filter(r => r.status === "failed").length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Workflows</h1>
        <p className="text-sm text-muted-foreground mt-1">Compliance automation workflows — orchestration & execution</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Active Workflows", value: stats.active, icon: GitBranch, color: "text-primary" },
          { label: "Currently Running", value: stats.running, icon: Play, color: "text-[hsl(var(--cynify-success))]" },
          { label: "Completed (Recent)", value: stats.completed24h, icon: CheckCircle2, color: "text-[hsl(var(--cynify-success))]" },
          { label: "Failed (Recent)", value: stats.failed24h, icon: XCircle, color: "text-destructive" },
        ].map((s, i) => (
          <div key={i} className="card-stat">
            <s.icon className={`h-5 w-5 ${s.color} mb-2`} />
            <p className="font-display text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {["all", "active", "paused", "draft"].map(f => (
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

      {/* Workflow Cards */}
      <div className="grid gap-4">
        {filtered.map((wf) => {
          const cfg = statusConfig[wf.status] || statusConfig.draft;
          const StatusIcon = cfg.icon;
          const wfRuns = runs.filter(r => r.workflow_id === wf.id);
          const latestRun = wfRuns[0];

          return (
            <div key={wf.id} className="card-elevated p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className={`h-10 w-10 rounded-xl ${cfg.bg} flex items-center justify-center shrink-0`}>
                    <StatusIcon className={`h-5 w-5 ${cfg.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-display font-semibold text-foreground truncate">{wf.name}</h3>
                      <Badge variant="outline" className="text-[10px] shrink-0">{wf.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">{wf.description}</p>
                    <div className="flex items-center gap-4 mt-2 flex-wrap">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <GitBranch className="h-3 w-3" /> {wf.steps_count} steps
                      </span>
                      <Badge variant="secondary" className="text-[10px]">{workflowCategoryLabels[wf.category]}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        {wf.trigger_type === "scheduled" && <Calendar className="h-3 w-3" />}
                        {wf.trigger_type === "event" && <AlertTriangle className="h-3 w-3" />}
                        {wf.trigger_type === "manual" && <Play className="h-3 w-3" />}
                        {wf.trigger_type}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Latest run */}
              {latestRun && (
                <div className="mt-4 pt-3 border-t border-border/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">Latest Run — {latestRun.id}</span>
                    <Badge className={`text-[10px] ${runStatusConfig[latestRun.status]?.color || ""}`}>
                      {runStatusConfig[latestRun.status]?.label || latestRun.status}
                    </Badge>
                  </div>
                  <Progress
                    value={latestRun.steps_total > 0 ? (latestRun.steps_completed / latestRun.steps_total) * 100 : 0}
                    className="h-2 mb-1"
                  />
                  <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                    <span>{latestRun.steps_completed}/{latestRun.steps_total} steps completed</span>
                    <span>{latestRun.triggered_by}</span>
                  </div>
                  {latestRun.error_message && (
                    <p className="text-xs text-destructive mt-2 bg-destructive/5 rounded-lg p-2">{latestRun.error_message}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WorkflowsPage;
