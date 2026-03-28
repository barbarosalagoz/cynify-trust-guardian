import { statusUpdates, caseStatuses } from "@/data/demoData";
import { ArrowRightLeft, Eye, EyeOff, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const getStatusLabel = (key: string) => caseStatuses.find((s) => s.key === key)?.label || key;

const StatusUpdatesPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground">Status Updates</h1>
      <p className="text-sm text-muted-foreground mt-1">
        Timestamped patient journey updates — visible to referring health tourism companies based on access controls
      </p>
    </div>

    <div className="space-y-3">
      {statusUpdates.map((su) => (
        <div key={su.id} className="card-elevated p-5">
          <div className="flex items-start gap-3">
            <div className={`h-2.5 w-2.5 rounded-full mt-1.5 shrink-0 ${su.visibility === "shared" ? "bg-cynify-success" : "bg-cynify-warning"}`} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-mono text-xs text-muted-foreground">{su.caseId}</span>
                <Badge variant="outline" className="text-[10px]">{getStatusLabel(su.status)}</Badge>
                <Badge variant="outline" className={`text-[10px] ${su.visibility === "shared" ? "border-cynify-success/30 text-cynify-success" : "border-cynify-warning/30 text-cynify-warning"}`}>
                  {su.visibility === "shared" ? <><Eye className="h-3 w-3 mr-1" />Shared</> : <><EyeOff className="h-3 w-3 mr-1" />Internal</>}
                </Badge>
              </div>
              <p className="text-sm text-foreground">{su.note}</p>
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                <span>{su.author} · {su.role}</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{new Date(su.timestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>

    <div className="card-elevated p-4 bg-muted/30 border-dashed">
      <p className="text-xs text-muted-foreground text-center">
        <strong>Access control:</strong> Updates marked "Shared" are visible to the referring health tourism company. "Internal" updates are restricted to clinic staff with appropriate permissions. All changes are audit-logged.
      </p>
    </div>
  </div>
);

export default StatusUpdatesPage;
