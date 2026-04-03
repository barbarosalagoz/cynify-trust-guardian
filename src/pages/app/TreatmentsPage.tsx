import { treatments } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Stethoscope } from "lucide-react";

const statusColors: Record<string, string> = {
  active: "bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))] border-[hsl(var(--cynify-success))]/20",
  inactive: "bg-muted text-muted-foreground",
  draft: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
};

const TreatmentsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Treatments</h1>
        <p className="text-sm text-muted-foreground mt-1">Treatment catalog and pricing</p>
      </div>
      <Button><Plus className="h-4 w-4 mr-2" /> Add Treatment</Button>
    </div>

    <div className="flex items-center gap-3">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search treatments..." className="pl-9" />
      </div>
    </div>

    <div className="card-elevated overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/30">
            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Treatment</th>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Category</th>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Duration</th>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Base Price</th>
            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
          </tr>
        </thead>
        <tbody>
          {treatments.map(t => (
            <tr key={t.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <Stethoscope className="h-4 w-4 text-primary shrink-0" />
                  <div>
                    <p className="font-medium text-foreground">{t.name}</p>
                    {t.description && <p className="text-xs text-muted-foreground">{t.description}</p>}
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-foreground">{t.category}</td>
              <td className="px-4 py-3 text-foreground">{t.duration_estimate || "—"}</td>
              <td className="px-4 py-3 text-foreground font-medium">
                {t.base_price ? `€${t.base_price.toLocaleString()}` : "—"}
              </td>
              <td className="px-4 py-3">
                <Badge variant="outline" className={`text-[10px] ${statusColors[t.status]}`}>{t.status}</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default TreatmentsPage;
