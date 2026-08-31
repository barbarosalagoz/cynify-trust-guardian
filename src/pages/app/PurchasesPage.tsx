import { useEffect, useMemo, useState } from "react";
import { Check, Copy, CreditCard, Download, Search, ShieldCheck, ShieldX } from "lucide-react";
import { supabase } from "@/integrations/supabase/db";
import { useUserRole } from "@/hooks/useUserRole";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

interface Purchase {
  id: string;
  created_at: string;
  paddle_transaction_id: string;
  product_sku: string | null;
  amount_minor: string | null;
  currency_code: string | null;
  customer_email: string | null;
  customer_name: string | null;
  status: string;
  fulfilment_status: string;
  fulfilled_at: string | null;
  internal_notes: string | null;
  notification_status: string;
  last_event_type: string | null;
}

const SKU_LABEL: Record<string, string> = {
  "quick-check": "Article 50 Quick Check",
  "founder-diagnostic": "Founder Diagnostic",
};

const FULFILMENT = ["awaiting", "in_progress", "delivered", "cancelled"] as const;

function statusBadge(s: string) {
  const map: Record<string, string> = {
    completed: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
    pending: "bg-amber-500/10 text-amber-700 border-amber-200",
    payment_failed: "bg-red-500/10 text-red-700 border-red-200",
    refunded: "bg-violet-500/10 text-violet-700 border-violet-200",
    canceled: "bg-zinc-500/10 text-zinc-700 border-zinc-200",
  };
  return map[s] ?? "bg-zinc-500/10 text-zinc-700 border-zinc-200";
}

function fulfilmentBadge(s: string) {
  const map: Record<string, string> = {
    awaiting: "bg-amber-500/10 text-amber-700 border-amber-200",
    in_progress: "bg-blue-500/10 text-blue-700 border-blue-200",
    delivered: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
    cancelled: "bg-zinc-500/10 text-zinc-700 border-zinc-200",
  };
  return map[s] ?? "bg-zinc-500/10 text-zinc-700 border-zinc-200";
}

/** Both currencies sold are two-decimal, verified against Paddle's own output. */
function money(minor: string | null, currency: string | null): string {
  if (!minor || !currency) return "—";
  const n = Number(minor);
  if (!Number.isFinite(n)) return `${minor} ${currency}`;
  return `${(n / 100).toLocaleString("tr-TR", { minimumFractionDigits: 2 })} ${currency}`;
}

function copyText(text: string | null, label: string) {
  if (!text) return;
  navigator.clipboard.writeText(text);
  toast({ title: `${label} copied`, description: text });
}

export default function PurchasesPage() {
  const { loading, isSuperadmin } = useUserRole();
  const [rows, setRows] = useState<Purchase[]>([]);
  const [fetching, setFetching] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [fulfilment, setFulfilment] = useState("all");
  const [copied, setCopied] = useState<string | null>(null);

  const load = async () => {
    setFetching(true);
    const { data, error } = await supabase
      .from("purchases")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast({ title: "Failed to load purchases", description: error.message, variant: "destructive" });
    }
    setRows((data ?? []) as Purchase[]);
    setFetching(false);
  };

  useEffect(() => {
    if (isSuperadmin) void load();
  }, [isSuperadmin]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (status !== "all" && r.status !== status) return false;
      if (fulfilment !== "all" && r.fulfilment_status !== fulfilment) return false;
      if (!needle) return true;
      return [r.customer_email, r.customer_name, r.paddle_transaction_id, r.product_sku]
        .filter(Boolean)
        .some((v) => (v as string).toLowerCase().includes(needle));
    });
  }, [rows, q, status, fulfilment]);

  const setFulfilmentStatus = async (id: string, next: string) => {
    // Only the fulfilment columns are writable from the browser; the money
    // fields are service-role only by column grant. See 20260831120000.
    const patch = {
      fulfilment_status: next,
      fulfilled_at: next === "delivered" ? new Date().toISOString() : null,
    };
    const { error } = await supabase.from("purchases").update(patch).eq("id", id);
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" });
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const exportCsv = () => {
    const headers = [
      "created_at", "paddle_transaction_id", "product_sku", "amount_minor", "currency_code",
      "customer_email", "customer_name", "status", "fulfilment_status", "notification_status",
    ];
    const esc = (v: unknown) => {
      const s = v == null ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [headers.join(",")]
      .concat(filtered.map((r) => headers.map((h) => esc((r as unknown as Record<string, unknown>)[h])).join(",")))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `cynify-purchases-${new Date().toISOString().slice(0, 10)}.csv`;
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
              This area is restricted to platform superadmins. Contact your administrator if you
              believe this is an error.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const awaiting = rows.filter((r) => r.status === "completed" && r.fulfilment_status === "awaiting").length;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <CreditCard className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Purchases</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> Internal — platform superadmins only. RLS
              enforces access in the database.
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="h-4 w-4 mr-1.5" /> Export CSV
        </Button>
      </div>

      {awaiting > 0 && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-[13px] leading-relaxed"
        >
          <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            <strong className="font-semibold">{awaiting} paid order{awaiting === 1 ? "" : "s"} awaiting delivery.</strong>{" "}
            Fulfilment is manual and the customer was promised delivery within 3 business days.
          </span>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardDescription>Total</CardDescription><CardTitle className="text-3xl">{rows.length}</CardTitle></CardHeader></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Paid</CardDescription><CardTitle className="text-3xl">{rows.filter((r) => r.status === "completed").length}</CardTitle></CardHeader></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Awaiting delivery</CardDescription><CardTitle className="text-3xl">{awaiting}</CardTitle></CardHeader></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Refunded</CardDescription><CardTitle className="text-3xl">{rows.filter((r) => r.status === "refunded").length}</CardTitle></CardHeader></Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search email, name, transaction id…"
                className="pl-9"
              />
            </div>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="w-[170px]"><SelectValue placeholder="Payment" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All payments</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="payment_failed">Failed</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
                <SelectItem value="canceled">Canceled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={fulfilment} onValueChange={setFulfilment}>
              <SelectTrigger className="w-[180px]"><SelectValue placeholder="Fulfilment" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All fulfilment</SelectItem>
                {FULFILMENT.map((f) => (
                  <SelectItem key={f} value={f}>{f.replace("_", " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {fetching ? (
            <div className="p-6"><Skeleton className="h-40 w-full" /></div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">No purchases yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Buyer</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Fulfilment</TableHead>
                    <TableHead>Notified</TableHead>
                    <TableHead>Transaction</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {new Date(r.created_at).toLocaleString("tr-TR")}
                      </TableCell>
                      <TableCell className="text-sm">
                        {SKU_LABEL[r.product_sku ?? ""] ?? r.product_sku ?? "—"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm font-medium">
                        {money(r.amount_minor, r.currency_code)}
                      </TableCell>
                      <TableCell className="text-sm">
                        <div>{r.customer_name ?? "—"}</div>
                        <button
                          type="button"
                          className="text-xs text-muted-foreground hover:underline"
                          onClick={() => copyText(r.customer_email, "Email")}
                        >
                          {r.customer_email ?? "—"}
                        </button>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusBadge(r.status)}>{r.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={r.fulfilment_status}
                          onValueChange={(v) => void setFulfilmentStatus(r.id, v)}
                        >
                          <SelectTrigger className="h-8 w-[150px]">
                            <Badge variant="outline" className={fulfilmentBadge(r.fulfilment_status)}>
                              {r.fulfilment_status.replace("_", " ")}
                            </Badge>
                          </SelectTrigger>
                          <SelectContent>
                            {FULFILMENT.map((f) => (
                              <SelectItem key={f} value={f}>{f.replace("_", " ")}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusBadge(r.notification_status === "sent" ? "completed" : r.notification_status)}>
                          {r.notification_status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <button
                          type="button"
                          className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            copyText(r.paddle_transaction_id, "Transaction id");
                            setCopied(r.id);
                            setTimeout(() => setCopied(null), 1500);
                          }}
                        >
                          {r.paddle_transaction_id.slice(0, 14)}…
                          {copied === r.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
