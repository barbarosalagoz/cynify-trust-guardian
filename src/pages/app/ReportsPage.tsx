import { FileBarChart, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

const reports = [
  { name: "Patient Data Handling Summary", desc: "Overview of all patient data operations and controls", type: "PDF" },
  { name: "Consent Record Summary", desc: "All consent records with timestamps and version history", type: "PDF" },
  { name: "Document Activity Report", desc: "Upload, access, and modification logs for all documents", type: "CSV" },
  { name: "Retention Status Report", desc: "Current retention status, upcoming expirations, and deletion logs", type: "PDF" },
  { name: "Incident Report", desc: "All incidents with severity, timeline, and resolution details", type: "PDF" },
  { name: "Vendor Sharing Register Export", desc: "Complete vendor register with DPA status and risk levels", type: "CSV" },
  { name: "Readiness Assessment Summary", desc: "Current readiness scores and improvement recommendations", type: "PDF" },
  { name: "Pilot / PoC Summary Report", desc: "Overview of active pilots and conversion status", type: "PDF" },
];

const ReportsPage = () => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl font-bold text-foreground">Reports & Exports</h1>
      <p className="text-sm text-muted-foreground mt-1">Generate compliance evidence and operational reports</p>
    </div>
    <div className="grid md:grid-cols-2 gap-5">
      {reports.map((r, i) => (
        <div key={i} className="card-elevated p-5 flex items-start gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <FileBarChart className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-display font-semibold text-foreground text-sm mb-1">{r.name}</h3>
            <p className="text-xs text-muted-foreground mb-3">{r.desc}</p>
            <Button variant="outline" size="sm"><Download className="h-3.5 w-3.5 mr-1.5" /> Export {r.type}</Button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default ReportsPage;
