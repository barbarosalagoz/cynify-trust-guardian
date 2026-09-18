import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/db";
import { useSiteCopy } from "@/hooks/useSite";
import TurnstileWidget, { getTurnstileMessage } from "@/components/security/TurnstileWidget";
import {
  FREE_SCAN_COPY as t,
  FREE_SCAN_SERVICE_INTEREST,
  SALES_CHANNELS,
  buildFreeScanMessage,
} from "@/lib/freeScan";
import { formatUtm, readUtm } from "@/lib/utm";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// A domain or a shop URL: something with a dot and no spaces.
const SITE_RE = /^\S+\.\S+$/;

/**
 * The free scan's five intake fields. Same transport as LeadForm (the
 * demo-request function, Turnstile, honeypot, dwell time), so the row lands in
 * lead_submissions as form_type "contact", service_interest "free-scan". The
 * site address and the sales channel have no column of their own: the channel
 * goes to organization_type, and both go in the message with the campaign
 * parameters. The site address must not be sent as `website`, which is the
 * honeypot key.
 */
const FreeScanForm = ({ waitlist = false }: { waitlist?: boolean }) => {
  const { c, lang } = useSiteCopy();
  const [values, setValues] = useState({ fullName: "", workEmail: "", company: "", site: "", channel: "" });
  const [website, setWebsite] = useState("");
  const [mountedAt] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [touched, setTouched] = useState(false);

  const set = (k: keyof typeof values, v: string) => setValues((p) => ({ ...p, [k]: v }));
  const engage = () => setTouched(true);
  const emailValid = EMAIL_RE.test(values.workEmail.trim());

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (values.fullName.trim().length < 2) return setError(t.fields.fullName);
    if (!EMAIL_RE.test(values.workEmail.trim())) return setError(t.fields.workEmail);
    if (!values.company.trim()) return setError(t.fields.company);
    if (!SITE_RE.test(values.site.trim())) return setError(t.errors.site);
    const channel = SALES_CHANNELS.find((ch) => ch.value === values.channel);
    if (!channel) return setError(t.errors.channel);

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
          company: values.company.trim(),
          organizationType: channel.value,
          mainInterest: FREE_SCAN_SERVICE_INTEREST,
          serviceInterest: FREE_SCAN_SERVICE_INTEREST,
          subject: t.subject,
          message: buildFreeScanMessage({
            site: values.site.trim().slice(0, 300),
            channelLabel: channel.label,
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

  return (
    <form
      onSubmit={onSubmit}
      onFocusCapture={engage}
      onPointerDownCapture={engage}
      className="space-y-4"
      noValidate
      data-testid="free-scan-form"
    >
      <div className="grid gap-4 sm:grid-cols-2">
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
      <div className="space-y-1.5">
        <Label htmlFor="tarama-company">{t.fields.company}</Label>
        <Input id="tarama-company" value={values.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" required />
      </div>
      <div className="space-y-1.5">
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
      <div className="space-y-1.5">
        <Label htmlFor="tarama-channel">{t.fields.channel}</Label>
        <select
          id="tarama-channel"
          value={values.channel}
          onChange={(e) => set("channel", e.target.value)}
          required
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <option value="" disabled>
            {t.fields.channelPlaceholder}
          </option>
          {SALES_CHANNELS.map((ch) => (
            <option key={ch.value} value={ch.value}>
              {ch.label}
            </option>
          ))}
        </select>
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
