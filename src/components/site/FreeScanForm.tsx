import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/db";
import { useSiteCopy } from "@/hooks/useSite";
import TurnstileWidget, { getTurnstileMessage } from "@/components/security/TurnstileWidget";
import {
  AI_USES,
  FREE_SCAN_COPY as t,
  FREE_SCAN_SERVICE_INTEREST,
  buildFreeScanMessage,
  type AiUse,
} from "@/lib/freeScan";
import { formatUtm, readUtm } from "@/lib/utm";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// A domain or a shop URL: something with a dot and no spaces.
const SITE_RE = /^\S+\.\S+$/;

/**
 * The free scan's intake: the DM template's five fields in its order, then
 * name and e-mail. Same transport as LeadForm (the demo-request function,
 * Turnstile, honeypot, dwell time), so the row lands in lead_submissions as
 * form_type "contact", service_interest "free-scan". The five answers have no
 * columns of their own and travel in the message with the campaign
 * parameters. The function requires a company; the template does not ask for
 * one, so the site address is sent as the company. It must not be sent as
 * `website`, which is the honeypot key.
 */
const FreeScanForm = ({ waitlist = false }: { waitlist?: boolean }) => {
  const { c, lang } = useSiteCopy();
  const [values, setValues] = useState({ site: "", markets: "", fullName: "", workEmail: "" });
  const [aiUses, setAiUses] = useState<AiUse[]>([]);
  const [asked, setAsked] = useState<"" | "yes" | "no">("");
  const [statsConsent, setStatsConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [mountedAt] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [touched, setTouched] = useState(false);

  const set = (k: keyof typeof values, v: string) => setValues((p) => ({ ...p, [k]: v }));
  const toggleUse = (v: AiUse) => setAiUses((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));
  const engage = () => setTouched(true);
  const emailValid = EMAIL_RE.test(values.workEmail.trim());

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const site = values.site.trim().slice(0, 200);
    if (!SITE_RE.test(site)) return setError(t.errors.site);
    if (values.markets.trim().length < 2) return setError(t.errors.markets);
    if (aiUses.length === 0) return setError(t.errors.aiUses);
    if (!asked) return setError(t.errors.asked);
    if (values.fullName.trim().length < 2) return setError(t.fields.fullName);
    if (!EMAIL_RE.test(values.workEmail.trim())) return setError(t.fields.workEmail);

    if (!turnstileToken) {
      setError(getTurnstileMessage(lang));
      return;
    }

    const tokenForRequest = turnstileToken;
    setTurnstileToken(null);
    setLoading(true);
    try {
      const { error: fnError } = await supabase.functions.invoke("demo-request", {
        body: {
          formType: "contact",
          fullName: values.fullName.trim(),
          workEmail: values.workEmail.trim(),
          company: site,
          mainInterest: FREE_SCAN_SERVICE_INTEREST,
          serviceInterest: FREE_SCAN_SERVICE_INTEREST,
          subject: t.subject,
          message: buildFreeScanMessage({
            site,
            markets: values.markets.slice(0, 600),
            aiUses: AI_USES.filter((u) => aiUses.includes(u.value)).map((u) => u.label),
            asked: asked === "yes",
            statsConsent,
            utm: formatUtm(readUtm(window.location.search)),
            waitlist,
          }),
          consent: true,
          sourceLang: lang,
          sourceUrl: window.location.href,
          website,
          dwellMs: Date.now() - mountedAt,
          turnstileToken: tokenForRequest,
        },
      });
      if (fnError) throw fnError;
      setDone(true);
    } catch {
      setError(c.form.error);
    } finally {
      setLoading(false);
      setTurnstileResetKey((value) => value + 1);
    }
  };

  if (done) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-5" data-testid="free-scan-done">
        <CheckCircle2 className="mt-0.5 h-5 w-5 text-accent" aria-hidden="true" />
        <div>
          <p className="text-sm">{waitlist ? t.waitlistSuccess : t.success}</p>
          <p className="mt-1 text-xs opacity-80" data-testid="lead-reply-to">
            Yanıtımız şu adrese gidecek: <span className="font-semibold">{values.workEmail.trim()}</span>
          </p>
        </div>
      </div>
    );
  }

  const choiceCls =
    "flex items-center gap-2.5 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground has-[:checked]:border-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring";
  const legendCls = "text-sm font-medium leading-snug text-foreground";

  return (
    <form
      onSubmit={onSubmit}
      onFocusCapture={engage}
      onPointerDownCapture={engage}
      className="space-y-5"
      noValidate
      data-testid="free-scan-form"
    >
      <div className="space-y-1.5" data-intake="1">
        <Label htmlFor="tarama-site">{t.fields.site}</Label>
        <Input
          id="tarama-site"
          inputMode="url"
          placeholder={t.fields.sitePlaceholder}
          value={values.site}
          onChange={(e) => set("site", e.target.value)}
          autoComplete="url"
          required
        />
      </div>

      <div className="space-y-1.5" data-intake="2">
        <Label htmlFor="tarama-markets">{t.fields.markets}</Label>
        <Textarea
          id="tarama-markets"
          rows={2}
          value={values.markets}
          onChange={(e) => set("markets", e.target.value)}
          aria-describedby="tarama-markets-hint"
          required
        />
        <p id="tarama-markets-hint" className="text-xs text-muted-foreground">
          {t.fields.marketsHint}
        </p>
      </div>

      <fieldset className="space-y-2" data-intake="3">
        <legend className={legendCls}>{t.fields.aiUses}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {AI_USES.map((u) => (
            <label key={u.value} className={choiceCls}>
              <input
                type="checkbox"
                name="tarama-ai-uses"
                value={u.value}
                checked={aiUses.includes(u.value)}
                onChange={() => toggleUse(u.value)}
                className="h-4 w-4 accent-[hsl(var(--accent))]"
              />
              {u.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2" data-intake="4">
        <legend className={legendCls}>{t.fields.asked}</legend>
        <div className="grid grid-cols-2 gap-2">
          {(["yes", "no"] as const).map((v) => (
            <label key={v} className={choiceCls}>
              <input
                type="radio"
                name="tarama-asked"
                value={v}
                checked={asked === v}
                onChange={() => setAsked(v)}
                className="h-4 w-4 accent-[hsl(var(--accent))]"
              />
              {v === "yes" ? t.fields.yes : t.fields.no}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-start gap-2.5 text-sm leading-snug text-foreground" data-intake="5">
        <input
          type="checkbox"
          id="tarama-stats"
          checked={statsConsent}
          onChange={(e) => setStatsConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[hsl(var(--accent))]"
        />
        {t.fields.stats}
      </label>

      <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="tarama-name">{t.fields.fullName}</Label>
          <Input id="tarama-name" value={values.fullName} onChange={(e) => set("fullName", e.target.value)} autoComplete="name" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tarama-email">{t.fields.workEmail}</Label>
          <Input id="tarama-email" type="email" value={values.workEmail} onChange={(e) => set("workEmail", e.target.value)} autoComplete="email" required />
          {emailValid && (
            <p className="text-xs text-muted-foreground" data-testid="lead-reply-to">
              Yanıtımız şu adrese gidecek: <span className="font-semibold">{values.workEmail.trim()}</span>
            </p>
          )}
        </div>
      </div>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="tarama-website">Website</label>
        <input id="tarama-website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      {touched && (
        <TurnstileWidget
          action="demo_request"
          onTokenChange={setTurnstileToken}
          resetKey={turnstileResetKey}
          theme="auto"
          lang={lang}
        />
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" disabled={loading || !turnstileToken} className="btn-cyan h-11 w-full rounded-full px-6 sm:w-auto">
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {loading ? c.form.sending : waitlist ? t.waitlistSubmit : t.submit}
      </Button>
      <p className="text-xs text-muted-foreground">{c.form.consent}</p>
    </form>
  );
};

export default FreeScanForm;
