import { useState, type FormEvent } from "react";
import { Loader2, Mail, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";

const copy = {
  tr: {
    title: "Şifrenizi mi unuttunuz?",
    intro:
      "Hesabınızın e-posta adresini girin. Kayıtlı bir hesap varsa, şifre belirleme bağlantısı göndereceğiz.",
    email: "E-posta",
    submit: "Sıfırlama bağlantısı gönder",
    submitting: "Gönderiliyor…",
    sentTitle: "Bağlantı gönderildi",
    // Deliberately the same message whether or not the address is registered.
    sentBody:
      "Bu adrese kayıtlı bir hesap varsa, şifre belirleme bağlantısını içeren bir e-posta gönderdik. Bağlantı 1 saat geçerlidir.",
    sentHint:
      "E-postayı göremiyorsanız spam klasörünü kontrol edin. Bağlantının süresi dolduysa bu sayfadan yenisini isteyebilirsiniz.",
    errEmail: "Lütfen geçerli bir e-posta adresi girin.",
    backToLogin: "← Giriş sayfasına dön",
    tryAgain: "Başka bir adres dene",
  },
  en: {
    title: "Forgot your password?",
    intro:
      "Enter your account's email address. If an account exists, we will send a link to set a new password.",
    email: "Email",
    submit: "Send reset link",
    submitting: "Sending…",
    sentTitle: "Link sent",
    sentBody:
      "If an account exists for that address, we have sent an email with a link to set a new password. The link is valid for 1 hour.",
    sentHint:
      "If you cannot see the email, check your spam folder. If the link has expired, you can request another from this page.",
    errEmail: "Please enter a valid email address.",
    backToLogin: "← Back to sign in",
    tryAgain: "Try a different address",
  },
} as const;

const ForgotPasswordPage = () => {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;
  const { requestPasswordReset } = useAuth();

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError(c.errEmail);
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await requestPasswordReset(trimmed);
      // Success is reported for any well-formed address. Supabase does not
      // reveal whether the account exists and neither do we — the confirmation
      // panel is the only outcome a caller can observe.
      setSent(true);
    } catch (err) {
      // Only genuine failures (rate limiting, service down) surface here, and
      // they are already sanitised by AuthContext.
      setError(err instanceof Error ? err.message : c.errEmail);
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <AuthCardShell backLabel={c.backToLogin}>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cynify-teal/25 bg-cynify-teal/10">
            <MailCheck className="h-5 w-5 text-cynify-teal" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-foreground">{c.sentTitle}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.sentBody}</p>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground/80">{c.sentHint}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-6 w-full"
          onClick={() => {
            setSent(false);
            setEmail("");
          }}
        >
          {c.tryAgain}
        </Button>
      </AuthCardShell>
    );
  }

  return (
    <AuthCardShell backLabel={c.backToLogin}>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/10">
          <Mail className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">{c.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.intro}</p>
        </div>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="space-y-2">
          <Label htmlFor="forgot-email">{c.email}</Label>
          <Input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            className="h-11 rounded-xl"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
          />
        </div>

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="h-11 w-full rounded-xl" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              {c.submitting}
            </>
          ) : (
            c.submit
          )}
        </Button>
      </form>
    </AuthCardShell>
  );
};

export default ForgotPasswordPage;
