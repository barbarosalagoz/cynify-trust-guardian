import { readinessModules, dashboardStats } from "@/data/demoData";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BarChart3, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";

const statusConfig: Record<string, { color: string; badge: string }> = {
  good: { color: "text-cynify-success", badge: "bg-cynify-success/10 text-cynify-success border-cynify-success/20" },
  moderate: { color: "text-cynify-warning", badge: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20" },
  needs_attention: { color: "text-destructive", badge: "bg-destructive/10 text-destructive border-destructive/20" },
};

const ReadinessPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground">Readiness Score</h1>
      <p className="text-sm text-muted-foreground mt-1">Internal operational maturity assessment</p>
    </div>

    <div className="card-elevated p-6 flex flex-col md:flex-row items-center gap-6">
      <div className="h-28 w-28 rounded-full border-8 border-primary/20 flex items-center justify-center shrink-0">
        <span className="font-display text-4xl font-extrabold text-primary">{dashboardStats.readinessScore}</span>
      </div>
      <div className="flex-1">
        <h2 className="font-display text-lg font-bold text-foreground mb-1">Overall Score: Good</h2>
        <p className="text-sm text-muted-foreground mb-3">Your organization demonstrates solid operational discipline across most modules. Focus on retention setup and team training to reach the next level.</p>
        <div className="flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><CheckCircle className="h-3.5 w-3.5 text-cynify-success" /> 4 modules strong</span>
          <span className="flex items-center gap-1"><TrendingUp className="h-3.5 w-3.5 text-cynify-warning" /> 2 moderate</span>
          <span className="flex items-center gap-1"><AlertCircle className="h-3.5 w-3.5 text-destructive" /> 2 need attention</span>
        </div>
      </div>
    </div>

    <div className="grid md:grid-cols-2 gap-5">
      {readinessModules.map((m) => {
        const config = statusConfig[m.status];
        return (
          <div key={m.name} className="card-elevated p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-semibold text-foreground text-sm">{m.name}</h3>
              <Badge variant="outline" className={config.badge}>{m.status.replace("_", " ")}</Badge>
            </div>
            <Progress value={m.score} className="h-2 mb-2" />
            <p className={`text-lg font-bold ${config.color}`}>{m.score}/100</p>
          </div>
        );
      })}
    </div>
  </div>
);

export default ReadinessPage;
