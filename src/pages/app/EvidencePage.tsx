import { Shield, FileText, Clock, Users, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { recentActivity } from "@/data/demoData";

const EvidencePage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Evidence Center</h1>
        <p className="text-sm text-muted-foreground mt-1">Audit-ready evidence of your security controls and process discipline</p>
      </div>
      <Button>Export Evidence Package</Button>
    </div>

    <div className="grid md:grid-cols-4 gap-4">
      {[
        { label: "Audit Logs", count: "12,847", icon: FileText },
        { label: "Consent Records", count: "2,843", icon: Shield },
        { label: "Retention Actions", count: "234", icon: Clock },
        { label: "Vendor Logs", count: "89", icon: Building2 },
      ].map((s, i) => (
        <div key={i} className="card-stat">
          <s.icon className="h-5 w-5 text-primary mb-2" />
          <p className="font-display text-2xl font-bold text-foreground">{s.count}</p>
          <p className="text-xs text-muted-foreground">{s.label}</p>
        </div>
      ))}
    </div>

    <div className="card-elevated p-5">
      <h3 className="font-display font-semibold text-foreground mb-4">Recent Audit Trail</h3>
      <div className="space-y-3">
        {recentActivity.map((a) => (
          <div key={a.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{a.action}</p>
              <p className="text-xs text-muted-foreground">{a.subject}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs text-muted-foreground">{a.user}</p>
              <p className="text-[10px] text-muted-foreground">{a.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default EvidencePage;
