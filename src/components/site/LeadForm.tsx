import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/db";
import { useSiteCopy } from "@/hooks/useSite";
import TurnstileWidget, { getTurnstileMessage } from "@/components/security/TurnstileWidget";

type Props = {
  interest: string;
  withMessage?: boolean;
  submitLabel?: string;
  dark?: boolean;
  /** Optional lead classification sent to the existing demo-request function. */
  serviceInterest?: string;
  /** Optional localized subject; falls back to existing behaviour when omitted. */
  subject?: string;
  /** Optional tag prepended to the message field, e.g. "[founder-diagnostic]". */
  messagePrefix?: string;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LeadForm = ({ interest, withMessage = false, submitLabel, dark = false, serviceInterest, subject, messagePrefix }: Props) => {

  const { c, lang } = useSiteCopy();
  const [values, setValues] = useState({ fullName: "", workEmail: "", company: "", message: "" });
  const [website, setWebsite] = useState("");
  const [mountedAt] = useState(() => Date.now());
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  // The Turnstile script (challenges.cloudflare.com) loads only once the
  // visitor actually engages with the form. Before 6 September 2026 every
  // page that merely displayed a form loaded it on arrival.
  const [touched, setTouched] = useState(false);

  const set = (k: string, v: string) => setValues((p) => ({ ...p, [k]: v }));
  const engage = () => setTouched(true);

  // Echo of the address a reply will go to. A PayTR buyer once paid with an
  // autofilled address they never noticed (5 Sep 2026); the lead form gets
  // the same visible echo, before submit and on the confirmation.
  const echo = lang === "en" ? "We will reply to:" : "Yanıtımız şu adrese gidecek:";
  const emailValid = EMAIL_RE.test(values.workEmail.trim());

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (values.fullName.trim().length < 2) return setError(c.form.name);
    if (!EMAIL_RE.test(values.workEmail.trim())) return setError(c.form.email);
    if (!values.company.trim()) return setError(c.form.company);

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
          formType: withMessage ? "contact" : "demo",
          fullName: values.fullName.trim(),
          workEmail: values.workEmail.trim(),
          company: values.company.trim(),
          mainInterest: interest,
          ...(serviceInterest ? { serviceInterest } : {}),
          subject: subject ?? (withMessage ? interest : undefined),
          message: [messagePrefix, values.message.trim()].filter(Boolean).join(" ") || undefined,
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

  const labelCls = dark ? "text-primary-foreground/80" : "text-foreground";
  const inputCls = dark
    ? "bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/40"
    : "";

  if (done) {
    return (
      <div className={`flex items-start gap-3 rounded-xl border p-5 ${dark ? "border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground" : "border-border bg-card"}`}>
        <CheckCircle2 className="mt-0.5 h-5 w-5 text-accent" aria-hidden="true" />
        <div>
          <p className="text-sm">{withMessage ? c.contact.success : c.form.success}</p>
          <p className="mt-1 text-xs opacity-80" data-testid="lead-reply-to">
            {echo} <span className="font-semibold">{values.workEmail.trim()}</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} onFocusCapture={engage} onPointerDownCapture={engage} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`${interest}-name`} className={labelCls}>{c.form.name}</Label>
          <Input id={`${interest}-name`} className={inputCls} value={values.fullName} onChange={(e) => set("fullName", e.target.value)} autoComplete="name" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`${interest}-email`} className={labelCls}>{c.form.email}</Label>
          <Input id={`${interest}-email`} type="email" className={inputCls} value={values.workEmail} onChange={(e) => set("workEmail", e.target.value)} autoComplete="email" required />
          {emailValid && (
            <p className={`text-xs ${dark ? "text-primary-foreground/70" : "text-muted-foreground"}`} data-testid="lead-reply-to">
              {echo} <span className="font-semibold">{values.workEmail.trim()}</span>
            </p>
          )}
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`${interest}-company`} className={labelCls}>{c.form.company}</Label>
        <Input id={`${interest}-company`} className={inputCls} value={values.company} onChange={(e) => set("company", e.target.value)} autoComplete="organization" required />
      </div>
      {withMessage && (
        <div className="space-y-1.5">
          <Label htmlFor={`${interest}-message`} className={labelCls}>{c.contact.fields.message}</Label>
          <Textarea id={`${interest}-message`} rows={5} className={inputCls} value={values.message} onChange={(e) => set("message", e.target.value)} />
        </div>
      )}

      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${interest}-website`}>Website</label>
        <input id={`${interest}-website`} tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>

      {touched && (
        <TurnstileWidget
          action="demo_request"
          onTokenChange={setTurnstileToken}
          resetKey={turnstileResetKey}
          theme={dark ? "dark" : "auto"}
          lang={lang}
        />
      )}

      {error && (
        <p role="alert" className={`text-sm ${dark ? "text-red-300" : "text-destructive"}`}>
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={loading || !turnstileToken}
        variant={dark ? "secondary" : "default"}
        className="h-11 w-full rounded-full px-6 sm:w-auto"
      >
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {loading ? c.form.sending : submitLabel ?? c.form.submit}
      </Button>
      <p className={`text-xs ${dark ? "text-primary-foreground/55" : "text-muted-foreground"}`}>{c.form.consent}</p>
    </form>
  );
};

export default LeadForm;