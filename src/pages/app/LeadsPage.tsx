import { useEffect, useMemo, useState } from "react";
import { Inbox, Search, Copy, Check, Download, ShieldCheck, ShieldX } from "lucide-react";
import { supabase } from "@/integrations/supabase/db";
import { useUserRole } from "@/hooks/useUserRole";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";

interface Lead {
  id: string;
  created_at: string;
  form_type: "demo" | "contact" | string;
  full_name: string;
  work_email: string;
  company: string | null;
  phone: string | null;
  role: string | null;
  organization_type: string | null;
  user_count: string | null;
  main_interest: string | null;
  service_interest: string | null;
  subject: string | null;
  message: string | null;
  source_lang: string | null;
  source_url: string | null;
  notification_status: string;
  notification_error: string | null;
  correlation_id: string | null;
  lead_status: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  internal_notes: string | null;
}

const STATUSES = ["new", "contacted", "qualified", "unqualified", "converted"] as const;

function statusBadge(s: string) {
  const map: Record<string, string> = {
    new: "bg-blue-500/10 text-blue-700 border-blue-200",
    contacted: "bg-amber-500/10 text-amber-700 border-amber-200",
    qualified: "bg-violet-500/10 text-violet-700 border-violet-200",
    unqualified: "bg-zinc-500/10 text-zinc-700 border-zinc-200",
    converted: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
  };
  return map[s] ?? "bg-zinc-500/10 text-zinc-700 border-zinc-200";
}

function notifyBadge(s: string) {
  if (s === "sent") return "bg-emerald-500/10 text-emerald-700 border-emerald-200";
  if (s === "failed") return "bg-red-500/10 text-red-700 border-red-200";
  if (s === "skipped") return "bg-zinc-500/10 text-zinc-700 border-zinc-200";
  return "bg-amber-500/10 text-amber-700 border-amber-200";
}

function copy(text: string | null | undefined, label: string) {
  if (!text) return;
  navigator.clipboard.writeText(text);
  toast({ title: `${label} copied`, description: text });
}

function toCsv(rows: Lead[]) {
  const headers: (keyof Lead)[] = [
    "created_at","form_type","full_name","work_email","phone","company","organization_type",
    "source_lang","source_url","lead_status","notification_status","correlation_id","internal_notes",
  ];
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(",")]
    .concat(rows.map((r) => headers.map((h) => esc(r[h])).join(",")))
    .join("\n");
}

export default function LeadsPage() {
  const { loading, isSuperadmin, userId } = useUserRole();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [fetching, setFetching] = useState(true);
  const [q, setQ] = useState("");
  const [type, setType] = useState<string>("all");
  const [notify, setNotify] = useState<string>("all");
  const [open, setOpen] = useState<Lead | null>(null);
  const [notesDraft, setNotesDraft] = useState("");

  const load = async () => {
    setFetching(true);
    const { data, error } = await supabase
      .from("lead_submissions")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast({ title: "Failed to load leads", description: error.message, variant: "destructive" });
    setLeads((data ?? []) as Lead[]);
    setFetching(false);
  };

  useEffect(() => { if (isSuperadmin) load(); }, [isSuperadmin]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return leads.filter((l) => {
      if (type !== "all" && l.form_type !== type) return false;
      if (notify !== "all" && l.notification_status !== notify) return false;
      if (!needle) return true;
      return [l.full_name, l.work_email, l.company]
        .filter(Boolean)
        .some((v) => (v as string).toLowerCase().includes(needle));
    });
  }, [leads, q, type, notify]);

  const updateLead = async (id: string, patch: Partial<Lead>) => {
    const { error } = await supabase.from("lead_submissions").update(patch).eq("id", id);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return false;
    }
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } as Lead : l)));
    if (open?.id === id) setOpen((o) => (o ? { ...o, ...patch } as Lead : o));
    return true;
  };

  const markReviewed = async (l: Lead) => {
    const ok = await updateLead(l.id, {
      reviewed_at: new Date().toISOString(),
      reviewed_by: userId,
      lead_status: l.lead_status === "new" ? "contacted" : l.lead_status,
    });
    if (ok) toast({ title: "Lead marked reviewed" });
  };

  const saveNotes = async () => {
    if (!open) return;
    const ok = await updateLead(open.id, { internal_notes: notesDraft });
    if (ok) toast({ title: "Notes saved" });
  };

  const setStatus = async (l: Lead, s: string) => {
    const ok = await updateLead(l.id, { lead_status: s });
    if (ok) toast({ title: `Status: ${s}` });
  };

  const exportCsv = () => {
    const blob = new Blob([toCsv(filtered)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cynify-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="p-6"><Skeleton className="h-32 w-full" /></div>;
  if (!isSuperadmin) {
    return (
      <div className="p-6">
        <Card className="max-w-md mx-auto mt-12">
          <CardHeader className="text-center">
            <div className="h-12 w-12 rounded-xl bg-destructive/10 flex items-center justify-center mx-auto mb-2">
              <ShieldX className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle>Access denied.</CardTitle>
            <CardDescription>
              This area is restricted to platform superadmins. Contact your administrator if you believe this is an error.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Inbox className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Internal — platform superadmins only.
              RLS enforces access in the database.
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="h-4 w-4 mr-1.5" /> Export CSV
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardDescription>Total</CardDescription><CardTitle className="text-3xl">{leads.length}</CardTitle></CardHeader></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Demo</CardDescription><CardTitle className="text-3xl">{leads.filter((l) => l.form_type === "demo").length}</CardTitle></CardHeader></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Contact</CardDescription><CardTitle className="text-3xl">{leads.filter((l) => l.form_type === "contact").length}</CardTitle></CardHeader></Card>
        <Card><CardHeader className="pb-2"><CardDescription>New</CardDescription><CardTitle className="text-3xl">{leads.filter((l) => l.lead_status === "new").length}</CardTitle></CardHeader></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search name, email, company…"
                className="pl-9"
              />
            </div>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="Source" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All sources</SelectItem>
                <SelectItem value="demo">Demo</SelectItem>
                <SelectItem value="contact">Contact</SelectItem>
              </SelectContent>
            </Select>
            <Select value={notify} onValueChange={setNotify}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="Notification" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All notifications</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="skipped">Skipped</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {fetching ? (
            <div className="p-6"><Skeleton className="h-40 w-full" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Created</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Institution</TableHead>
                  <TableHead>Lang</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Notify</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((l) => (
                  <TableRow key={l.id} className="cursor-pointer" onClick={() => { setOpen(l); setNotesDraft(l.internal_notes ?? ""); }}>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">{new Date(l.created_at).toLocaleString()}</TableCell>
                    <TableCell><Badge variant="outline" className="capitalize">{l.form_type}</Badge></TableCell>
                    <TableCell className="font-medium">{l.full_name}</TableCell>
                    <TableCell>{l.company ?? "—"}</TableCell>
                    <TableCell className="text-xs">{l.work_email}</TableCell>
                    <TableCell className="text-xs">{l.phone ?? "—"}</TableCell>
                    <TableCell className="text-xs">{l.organization_type ?? "—"}</TableCell>
                    <TableCell className="text-xs uppercase">{l.source_lang ?? "—"}</TableCell>
                    <TableCell><Badge variant="outline" className={statusBadge(l.lead_status)}>{l.lead_status}</Badge></TableCell>
                    <TableCell><Badge variant="outline" className={notifyBadge(l.notification_status)}>{l.notification_status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); copy(l.work_email, "Email"); }}>
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={11} className="text-center text-sm text-muted-foreground py-10">No leads match the current filters.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-2xl">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {open.full_name}
                  <Badge variant="outline" className="capitalize">{open.form_type}</Badge>
                  <Badge variant="outline" className={statusBadge(open.lead_status)}>{open.lead_status}</Badge>
                </DialogTitle>
                <DialogDescription>
                  Submitted {new Date(open.created_at).toLocaleString()} · Correlation ID:{" "}
                  <code className="text-xs">{open.correlation_id ?? "—"}</code>
                </DialogDescription>
              </DialogHeader>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <Field label="Email" value={open.work_email} onCopy={() => copy(open.work_email, "Email")} />
                <Field label="Phone" value={open.phone} onCopy={() => copy(open.phone, "Phone")} />
                <Field label="Company" value={open.company} />
                <Field label="Institution type" value={open.organization_type} />
                <Field label="Role" value={open.role} />
                <Field label="User count" value={open.user_count} />
                <Field label="Main interest" value={open.main_interest} />
                <Field label="Service interest" value={open.service_interest} />
                <Field label="Source language" value={open.source_lang} />
                <Field label="Source URL" value={open.source_url} />
                <Field label="Notification" value={`${open.notification_status}${open.notification_error ? ` — ${open.notification_error}` : ""}`} />
                <Field label="Reviewed" value={open.reviewed_at ? new Date(open.reviewed_at).toLocaleString() : "—"} />
              </div>

              {(open.subject || open.message) && (
                <div className="space-y-1">
                  {open.subject && <div className="text-xs uppercase tracking-wide text-muted-foreground">Subject</div>}
                  {open.subject && <div className="text-sm">{open.subject}</div>}
                  {open.message && <div className="text-xs uppercase tracking-wide text-muted-foreground mt-2">Message</div>}
                  {open.message && <div className="text-sm whitespace-pre-wrap rounded-md border bg-muted/40 p-3">{open.message}</div>}
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs uppercase tracking-wide text-muted-foreground">Internal notes</div>
                <Textarea
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Sales follow-up notes (visible to superadmins only)…"
                  rows={3}
                />
              </div>

              <DialogFooter className="flex-wrap gap-2 sm:justify-between">
                <div className="flex items-center gap-2">
                  <Select value={open.lead_status} onValueChange={(v) => setStatus(open, v)}>
                    <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant="outline" onClick={saveNotes}>Save notes</Button>
                </div>
                <div className="flex items-center gap-2">
                  {!open.reviewed_at && (
                    <Button size="sm" onClick={() => markReviewed(open)}>
                      <Check className="h-4 w-4 mr-1.5" /> Mark reviewed
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => setOpen(null)}>Close</Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, value, onCopy }: { label: string; value: string | null | undefined; onCopy?: () => void }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="flex items-center gap-1.5">
        <span className="text-sm">{value || "—"}</span>
        {onCopy && value && (
          <button onClick={onCopy} className="text-muted-foreground hover:text-foreground" title="Copy">
            <Copy className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  );
}