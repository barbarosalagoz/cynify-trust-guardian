import { Heart, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const accounts = [
  { name: "Istanbul Dental Excellence", health: "healthy" as const, openTasks: 2, risks: 0, renewal: "Jun 2025", lastCheckin: "Mar 25, 2025" },
  { name: "Cappadocia Hair Restoration", health: "at_risk" as const, openTasks: 8, risks: 3, renewal: "Apr 2025", lastCheckin: "Feb 28, 2025" },
  { name: "MedBridge Health Tourism", health: "needs_attention" as const, openTasks: 15, risks: 5, renewal: "May 2025", lastCheckin: "Mar 10, 2025" },
];

const healthConfig: Record<string, { color: string; icon: typeof CheckCircle }> = {
  healthy: { color: "bg-cynify-success/10 text-cynify-success border-cynify-success/20", icon: CheckCircle },
  at_risk: { color: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20", icon: AlertCircle },
  needs_attention: { color: "bg-destructive/10 text-destructive border-destructive/20", icon: AlertCircle },
};

const CustomerSuccessPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground">Customer Success</h1>
      <p className="text-sm text-muted-foreground mt-1">Account health, renewals, and engagement tracking</p>
    </div>
    <div className="space-y-4">
      {accounts.map((a) => {
        const cfg = healthConfig[a.health];
        return (
          <div key={a.name} className="card-elevated p-5 flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
              <Heart className="h-5 w-5 text-accent" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-medium text-foreground">{a.name}</h3>
                <Badge variant="outline" className={cfg.color}>{a.health.replace("_", " ")}</Badge>
              </div>
              <p className="text-xs text-muted-foreground">{a.openTasks} open tasks · {a.risks} risks · Renewal: {a.renewal} · Last check-in: {a.lastCheckin}</p>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export default CustomerSuccessPage;
