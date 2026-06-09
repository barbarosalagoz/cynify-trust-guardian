import { useRef, useState } from "react";
import { useDocuments } from "@/hooks/useApiHooks";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { documentCategoryLabels, demoRoleLabels, type DocumentCategory, type DemoRole } from "@/types/domain";
import { FileText, Search, Upload, ShieldCheck, Camera, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  pending_review: "bg-[hsl(var(--cynify-warning))]/10 text-[hsl(var(--cynify-warning))] border-[hsl(var(--cynify-warning))]/20",
  approved: "bg-[hsl(var(--cynify-success))]/10 text-[hsl(var(--cynify-success))] border-[hsl(var(--cynify-success))]/20",
  rejected: "bg-destructive/10 text-destructive border-destructive/20",
  archived: "bg-muted text-muted-foreground",
};

const CATEGORY_FILTERS: ("all" | DocumentCategory)[] = [
  "all", "passport_id", "medical_report", "lab_results", "imaging", "epikriz", "consent_form", "insurance_payment",
];

function formatBytes(b?: number) {
  if (!b) return "—";
  if (b < 1024) return `${b} B`;
  if (b < 1_048_576) return `${(b / 1024).toFixed(0)} KB`;
  return `${(b / 1_048_576).toFixed(1)} MB`;
}

const DocumentsPage = () => {
  const { data: docs = [] } = useDocuments();
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<"all" | DocumentCategory>("all");
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files?.length) return;
    toast.success(`${files.length} file${files.length > 1 ? "s" : ""} ready for upload`, {
      description: "Connect the document vault to persist uploads.",
    });
  };

  const filtered = docs.filter(d => {
    if (cat !== "all" && d.category !== cat) return false;
    if (!search) return true;
    return `${d.title} ${d.patient_name} ${d.id}`.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Documents</h1>
          <p className="text-sm text-muted-foreground mt-1">Secure document vault — categorized, access-controlled, fully auditable.</p>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <Button variant="outline" onClick={() => cameraRef.current?.click()}><Camera className="h-4 w-4 mr-2" /> Capture</Button>
          <Button onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4 mr-2" /> Upload Document</Button>
        </div>
        <input ref={fileRef} type="file" multiple className="hidden" onChange={e => handleFiles(e.target.files)} />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={e => handleFiles(e.target.files)} />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search documents..." className="pl-9 h-11 md:h-10" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex flex-nowrap gap-1.5 overflow-x-auto -mx-1 px-1 pb-1 sm:flex-wrap sm:overflow-visible">
          {CATEGORY_FILTERS.map(c => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`shrink-0 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                cat === c ? "bg-primary text-primary-foreground" : "bg-muted/40 text-muted-foreground hover:bg-muted"
              }`}
            >
              {c === "all" ? "All categories" : documentCategoryLabels[c]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map(d => (
          <div key={d.id} className="card-elevated p-4">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-mono text-[10px] text-muted-foreground">{d.id}</span>
                  <Badge variant="outline" className="text-[10px]">{documentCategoryLabels[d.category]}</Badge>
                  <Badge variant="outline" className={`text-[10px] ${statusColors[d.status]}`}>{d.status.replace("_", " ")}</Badge>
                </div>
                <h3 className="font-medium text-foreground">{d.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  <Link to={`/app/patients/${d.patient_id}`} className="hover:underline">{d.patient_name}</Link>
                  {" · "}{formatBytes(d.size_bytes)}{" · "}Uploaded by {d.uploaded_by}{" · "}{new Date(d.uploaded_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                  <span className="text-[11px] text-muted-foreground">Access:</span>
                  {d.allowed_roles.map((r: DemoRole) => (
                    <Badge key={r} variant="outline" className="text-[10px] bg-primary/5 text-primary border-primary/20">
                      {demoRoleLabels[r]}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="card-elevated p-10 text-center">
            <FileText className="h-10 w-10 mx-auto text-muted-foreground/60 mb-3" />
            <h3 className="font-display font-semibold text-foreground">No documents</h3>
            <p className="text-sm text-muted-foreground mt-1">{docs.length === 0 ? "Upload your first patient document to get started." : "No results match this filter."}</p>
          </div>
        )}
      </div>

      {/* Mobile FAB */}
      <button
        onClick={() => fileRef.current?.click()}
        className="md:hidden fixed right-4 bottom-20 z-30 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center active:scale-95 transition-transform"
        aria-label="Upload document"
      >
        <Plus className="h-6 w-6" />
      </button>
    </div>
  );
};

export default DocumentsPage;