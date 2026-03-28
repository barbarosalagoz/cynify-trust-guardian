import { Rocket, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const pocs = [
  { id: "POC-01", company: "Anatolia Aesthetics", owner: "Sales Lead", status: "active" as const, progress: 65, timeline: "Mar 15 – Apr 15, 2025", conversion: "in_progress" as const },
  { id: "POC-02", company: "Berlin Hair Center", owner: "Account Exec", status: "completed" as const, progress: 100, timeline: "Feb 1 – Mar 1, 2025", conversion: "converted" as const },
  { id: "POC-03", company: "Gulf Medical Tours", owner: "Sales Lead", status: "pending" as const, progress: 10, timeline: "Apr 1 – May 1, 2025", conversion: "pending" as const },
];

const PocPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground">PoC Management</h1>
      <p className="text-sm text-muted-foreground mt-1">Track pilot projects and conversion pipeline</p>
    </div>
    <div className="space-y-4">
      {pocs.map((p) => (
        <div key={p.id} className="card-elevated p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <Rocket className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">{p.company}</h3>
                <p className="text-xs text-muted-foreground">{p.timeline} · Owner: {p.owner}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline">{p.status}</Badge>
              <Badge variant="outline" className={p.conversion === "converted" ? "bg-cynify-success/10 text-cynify-success border-cynify-success/20" : ""}>{p.conversion.replace("_", " ")}</Badge>
            </div>
          </div>
          <Progress value={p.progress} className="h-1.5" />
        </div>
      ))}
    </div>
  </div>
);

export default PocPage;
