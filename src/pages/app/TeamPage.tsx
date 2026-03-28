import { teamMembers } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, UserPlus } from "lucide-react";

const TeamPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Team & Roles</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage team members, roles, and access permissions</p>
      </div>
      <Button><UserPlus className="h-4 w-4 mr-2" /> Invite Member</Button>
    </div>
    <div className="card-elevated overflow-hidden">
      <table className="w-full text-sm">
        <thead><tr className="border-b bg-muted/50">
          <th className="text-left p-3 font-medium text-muted-foreground">Name</th>
          <th className="text-left p-3 font-medium text-muted-foreground">Email</th>
          <th className="text-left p-3 font-medium text-muted-foreground">Role</th>
          <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
          <th className="text-left p-3 font-medium text-muted-foreground">Last Login</th>
        </tr></thead>
        <tbody>
          {teamMembers.map((m) => (
            <tr key={m.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
              <td className="p-3 font-medium text-foreground">{m.name}</td>
              <td className="p-3 text-muted-foreground">{m.email}</td>
              <td className="p-3"><Badge variant="outline">{m.role}</Badge></td>
              <td className="p-3"><Badge variant="outline" className={m.status === "active" ? "bg-cynify-success/10 text-cynify-success border-cynify-success/20" : "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20"}>{m.status}</Badge></td>
              <td className="p-3 text-muted-foreground">{m.lastLogin}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default TeamPage;
