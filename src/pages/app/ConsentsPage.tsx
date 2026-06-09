import { useState } from "react";
import { useConsents } from "@/hooks/useApiHooks";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { consentTypeLabels } from "@/types/domain";
import { FileCheck, Search, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";

const statusColors: Record<string, string> = {
  granted: "bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))] border-[hsl(var(--cynify-success))]/20",
  acknowledged: "bg-primary/10 text-primary border-primary/20",
  pending: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
  revoked: "bg-destructive/10 text-destructive border-destructive/20",
  expired: "bg-muted text-muted-foreground",
};

const ConsentsPage = () => {
  const { data: consents = [] } = useConsents();
  const [search, setSearch] = useState("");

  const filtered = consents.filter(c =>
    `${c.patient_name} ${consentTypeLabels[c.type]} ${c.id}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Consents</h1>
        <p className="text-sm text-muted-foreground mt-1">Track KVKK/GDPR, explicit, international transfer and medical data processing consents.</p>
      </div>

      <div className="relative md:max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search consents..." className="pl-9 h-11 md:h-10" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <div className="card-elevated p-10 text-center">
          <CheckCircle2 className="h-10 w-10 mx-auto text-muted-foreground/60 mb-3" />
          <h3 className="font-display font-semibold text-foreground">No consent records</h3>
          <p className="text-sm text-muted-foreground mt-1">{consents.length === 0 ? "Consent records will appear here once collected." : "No results match your search."}</p>
        </div>
      ) : (
      <>
      {/* Mobile checklist cards */}
      <ul className="md:hidden space-y-3">
        {filtered.map(c => (
          <li key={c.id} className="card-elevated p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-primary shrink-0" />
                  <p className="text-sm font-medium text-foreground truncate">{consentTypeLabels[c.type]}</p>
                </div>
                <Link to={`/app/patients/${c.patient_id}`} className="text-xs text-muted-foreground hover:underline">{c.patient_name}</Link>
              </div>
              <Badge variant="outline" className={`text-[10px] shrink-0 ${statusColors[c.status]}`}>{c.status}</Badge>
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-2 pt-2 border-t border-border/50">
              <span className="font-mono">{c.version}</span>
              <span>{c.collected_at ? new Date(c.collected_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}</span>
            </div>
          </li>
        ))}
      </ul>
      {/* Desktop table */}
      <div className="hidden md:block card-elevated overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Patient</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Consent Type</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Version</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Source</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Date</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3">
                  <Link to={`/app/patients/${c.patient_id}`} className="text-foreground hover:underline">{c.patient_name}</Link>
                  <p className="text-[10px] text-muted-foreground font-mono">{c.id}</p>
                </td>
                <td className="px-4 py-3 text-foreground">
                  <div className="flex items-center gap-2"><FileCheck className="h-3.5 w-3.5 text-primary" /> {consentTypeLabels[c.type]}</div>
                </td>
                <td className="px-4 py-3"><Badge variant="outline" className={`text-[10px] ${statusColors[c.status]}`}>{c.status}</Badge></td>
                <td className="px-4 py-3 text-xs text-muted-foreground font-mono">{c.version}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground capitalize">{c.source.replace("_", " ")}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{c.collected_at ? new Date(c.collected_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </>
      )}
    </div>
  );
};

export default ConsentsPage;