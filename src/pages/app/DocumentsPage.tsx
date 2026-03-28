import { documents } from "@/data/demoData";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Upload, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";

const sensitivityColors: Record<string, string> = {
  high: "bg-destructive/10 text-destructive border-destructive/20",
  medium: "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20",
  low: "bg-cynify-success/10 text-cynify-success border-cynify-success/20",
};

const DocumentsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Document Vault</h1>
        <p className="text-sm text-muted-foreground mt-1">Secure, metadata-organized document storage</p>
      </div>
      <Button><Upload className="h-4 w-4 mr-2" /> Upload Document</Button>
    </div>
    <div className="flex gap-3">
      <div className="relative flex-1 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search documents..." className="pl-9" />
      </div>
      <Button variant="outline" size="sm"><Filter className="h-4 w-4 mr-2" /> Filter</Button>
    </div>
    <div className="card-elevated overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="text-left p-3 font-medium text-muted-foreground">ID</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Document</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Patient</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Category</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Sensitivity</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Uploaded</th>
            <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((d) => (
            <tr key={d.id} className="border-b last:border-b-0 hover:bg-muted/30 transition-colors">
              <td className="p-3 font-mono text-xs text-muted-foreground">{d.id}</td>
              <td className="p-3 font-medium text-foreground">{d.name}</td>
              <td className="p-3 text-muted-foreground">{d.patient}</td>
              <td className="p-3 text-muted-foreground">{d.category}</td>
              <td className="p-3"><Badge variant="outline" className={sensitivityColors[d.sensitivity]}>{d.sensitivity}</Badge></td>
              <td className="p-3 text-muted-foreground">{d.uploaded}</td>
              <td className="p-3"><Badge variant="outline">{d.status.replace("_", " ")}</Badge></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default DocumentsPage;
