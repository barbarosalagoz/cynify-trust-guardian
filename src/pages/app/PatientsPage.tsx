import { useState } from "react";
import { usePatients } from "@/hooks/useApiHooks";
import { journeyStatusLabels } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Shield, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { AddPatientModal } from "@/components/modals/AddPatientModal";

const statusColors: Record<string, string> = {
  inquiry: "bg-muted text-muted-foreground",
  intake: "bg-primary/10 text-primary border-primary/20",
  documents_pending: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
  consultation_scheduled: "bg-primary/10 text-primary border-primary/20",
  treatment_planned: "bg-accent/10 text-accent border-accent/20",
  arrived: "bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))] border-[hsl(var(--cynify-success))]/20",
  in_treatment: "bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))] border-[hsl(var(--cynify-success))]/20",
  post_treatment: "bg-accent/10 text-accent border-accent/20",
  completed: "bg-muted text-muted-foreground",
  archived: "bg-muted text-muted-foreground",
};

const PatientsPage = () => {
  const [addOpen, setAddOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { data: patients = [], isLoading } = usePatients();

  const filtered = patients.filter(p =>
    `${p.first_name} ${p.last_name} ${p.nationality} ${p.id}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Patients</h1>
          <p className="text-sm text-muted-foreground mt-1">{patients.length} registered patients</p>
        </div>
        <Button onClick={() => setAddOpen(true)}><Plus className="h-4 w-4 mr-2" /> Add Patient</Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name, nationality, or ID..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : (
        <div className="card-elevated overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Patient</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Nationality</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Journey Status</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Assigned Doctor</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Coordinator</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <Link to={`/app/patients/${p.id}`} className="hover:underline">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">{p.first_name} {p.last_name}</p>
                        {p.sensitivity !== "standard" && <Shield className="h-3.5 w-3.5 text-[hsl(var(--cynify-warning))]" />}
                      </div>
                      <p className="text-xs text-muted-foreground">{p.id}</p>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-foreground">{p.nationality}</td>
                  <td className="px-4 py-3"><Badge variant="outline" className={`text-[10px] ${statusColors[p.journey_status] || ""}`}>{journeyStatusLabels[p.journey_status]}</Badge></td>
                  <td className="px-4 py-3 text-foreground">{p.assigned_doctor_name || "—"}</td>
                  <td className="px-4 py-3 text-foreground">{p.assigned_coordinator_name || "—"}</td>
                  <td className="px-4 py-3"><Link to={`/app/patients/${p.id}`} className="text-xs text-primary hover:underline">View</Link></td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No patients found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <AddPatientModal open={addOpen} onOpenChange={setAddOpen} />
    </div>
  );
};

export default PatientsPage;
