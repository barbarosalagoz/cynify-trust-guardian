import { FileQuestion, Send, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

const assessments = [
  { id: "ASS-01", company: "Anatolia Aesthetics", field: "Plastic Surgery", country: "Turkey", euPatients: true, score: 42, status: "completed" as const },
  { id: "ASS-02", company: "Berlin Hair Center", field: "Hair Transplant", country: "Germany", euPatients: true, score: 68, status: "completed" as const },
  { id: "ASS-03", company: "Gulf Medical Tours", field: "Health Tourism Agency", country: "UAE", euPatients: true, score: null, status: "sent" as const },
];

const AssessmentsPage = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Assessments</h1>
        <p className="text-sm text-muted-foreground mt-1">Pre-assessment questionnaires for prospective clients</p>
      </div>
      <Button><Plus className="h-4 w-4 mr-2" /> New Assessment</Button>
    </div>
    <div className="space-y-4">
      {assessments.map((a) => (
        <div key={a.id} className="card-elevated p-5 flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <FileQuestion className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium text-foreground">{a.company}</h3>
              <Badge variant="outline" className={a.status === "completed" ? "bg-cynify-success/10 text-cynify-success border-cynify-success/20" : "bg-cynify-warning/10 text-cynify-warning border-cynify-warning/20"}>{a.status}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">{a.field} · {a.country} · {a.euPatients ? "EU patients" : "Non-EU"}</p>
          </div>
          {a.score !== null && <span className="font-display text-2xl font-bold text-primary">{a.score}</span>}
        </div>
      ))}
    </div>
  </div>
);

export default AssessmentsPage;
