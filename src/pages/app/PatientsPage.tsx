import { patients } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-cynify-info/10 text-cynify-info border-cynify-info/20",
  partially_completed: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20",
  completed: "bg-cynify-success/10 text-cynify-success border-cynify-success/20",
  under_review: "bg-primary/10 text-primary border-primary/20",
  approved: "bg-cynify-teal/10 text-cynify-teal border-cynify-teal/20",
  archived: "bg-muted text-muted-foreground",
};

const statusLabels: Record<string, string> = {
  draft: "Draft",
  sent: "Sent",
  partially_completed: "In Progress",
  completed: "Completed",
  under_review: "Under Review",
  approved: "Approved",
  archived: "Archived",
};

const PatientsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Patients</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage patient records and track intake progress</p>
      </div>
      <Button><Plus className="h-4 w-4 mr-2" /> Add Patient</Button>
    </div>
    <div className="max-w-sm">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search patients..." className="pl-9" />
      </div>
    </div>
    <div className="card-elevated overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="text-left p-3 font-medium text-muted-foreground">ID</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Patient</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Country</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Service</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Progress</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Docs</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors cursor-pointer">
              <td className="p-3 font-mono text-xs text-muted-foreground">
                <Link to={`/app/patients/${p.id}`} className="hover:text-primary">{p.id}</Link>
              </td>
              <td className="p-3 font-medium text-foreground">
                <Link to={`/app/patients/${p.id}`} className="hover:text-primary hover:underline">{p.name}</Link>
              </td>
              <td className="p-3 text-muted-foreground">{p.country}</td>
              <td className="p-3 text-muted-foreground">{p.service}</td>
              <td className="p-3"><Badge variant="outline" className={statusColors[p.status]}>{statusLabels[p.status] || p.status}</Badge></td>
              <td className="p-3 w-32"><Progress value={p.intake} className="h-1.5" /></td>
              <td className="p-3 text-muted-foreground">{p.documents}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default PatientsPage;
