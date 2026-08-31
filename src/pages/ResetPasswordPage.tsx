import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle2, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthCardShell } from "@/components/auth/AuthCardShell";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { FORGOT_PASSWORD_PATH } from "@/lib/authRoutes";
import { MIN_PASSWORD_LENGTH, checkNewPassword } from "@/lib/passwordPolicy";

const copy = {
  tr: {
    title: "Yeni şifrenizi belirleyin",
    intro: "Hesabınıza erişmek için yeni bir şifre belirleyin.",
    password: "Yeni şifre",
    confirm: "Yeni şifreyi doğrulayın",
    hint: `En az ${MIN_PASSWORD_LENGTH} karakter.`,
    submit: "Şifreyi güncelle",
    submitting: "Güncelleniyor…",
    errEmpty: "Lütfen yeni bir şifre girin.",
    errShort: `Yeni şifreniz en az ${MIN_PASSWORD_LENGTH} karakter olmalıdır.`,
    errMismatch: "İki şifre birbiriyle eşleşmiyor.",
    invalidTitle: "Bağlantı geçersiz veya süresi dolmuş",
    invalidBody:
      "Bu şifre sıfırlama bağlantısı artık geçerli değil. Sıfırlama bağlantıları tek kullanımlıktır ve 1 saat sonra sona erer.",
    invalidCta: "Yeni bağlantı iste",
    doneTitle: "Şifreniz güncellendi",
    doneBody: "Yeni şifrenizle çalışma alanınıza devam edebilirsiniz.",
    doneCta: "Çalışma alanına git",
    checking: "Bağlantınız kontrol ediliyor…",
    backToLogin: "← Giriş sayfasına dön",
  },
  en: {
    title: "Set a new password",
    intro: "Choose a new password to get back into your account.",
    password: "New password",
    confirm: "Confirm new password",
    hint: `At least ${MIN_PASSWORD_LENGTH} characters.`,
    submit: "Update password",
    submitting: "Updating…",
    errEmpty: "Please enter a new password.",
    errShort: `Your new password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    errMismatch: "The two passwords do not match.",
    invalidTitle: "Link invalid or expired",
    invalidBody:
      "This password reset link is no longer valid. Reset links can be used once and expire after 1 hour.",
    invalidCta: "Request a new link",
    doneTitle: "Password updated",
    doneBody: "You can continue to your workspace with your new password.",
    doneCta: "Go to workspace",
    checking: "Checking your link…",
    backToLogin: "← Back to sign in",
  },
} as const;

const ResetPasswordPage = () => {
  const { lang } = useLanguage();
  const c = copy[lang] ?? copy.en;
  const { loading, user, updatePassword, clearPasswordRecovery } = useAuth();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (loading) {
    return (
      <AuthCardShell backLabel={c.backToLogin}>
        <div className="flex items-center gap-3 text-muted-foreground" aria-busy="true">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <p className="text-sm">{c.checking}</p>
        </div>
      </AuthCardShell>
    );
  }

  if (done) {
    return (
      <AuthCardShell backLabel={c.backToLogin}>
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cynify-teal" aria-hidden="true" />
          <div>
            <h1 className="text-xl font-semibold text-foreground">{c.doneTitle}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.doneBody}</p>
          </div>
        </div>
        <Button asChild className="mt-6 w-full">
          <Link to="/app">{c.doneCta}</Link>
        </Button>
      </AuthCardShell>
    );
  }

  // No session means the recovery token was never valid, was already spent, or
  // has expired. Supabase gives no distinguishing signal, so the copy covers
  // all three honestly rather than guessing.
  if (!user) {
    return (
      <AuthCardShell backLabel={c.backToLogin}>
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
          <div>
            <h1 className="text-xl font-semibold text-foreground">{c.invalidTitle}</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.invalidBody}</p>
          </div>
        </div>
        <Button asChild className="mt-6 w-full">
          <Link to={FORGOT_PASSWORD_PATH}>{c.invalidCta}</Link>
        </Button>
      </AuthCardShell>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const problem = checkNewPassword(password, confirm);
    if (problem) {
      setError(
        problem === "empty" ? c.errEmpty : problem === "too-short" ? c.errShort : c.errMismatch,
      );
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await updatePassword(password);
    } catch (err) {
      setError(err instanceof Error ? err.message : c.errEmpty);
      setSubmitting(false);
      return;
    }

    setPassword("");
    setConfirm("");
    // The password is now replaced, so the session is an ordinary one again and
    // the router hold can be released. Order matters: release before rendering
    // the success panel, or the "Go to workspace" link bounces straight back.
    clearPasswordRecovery();
    setDone(true);
    setSubmitting(false);
  };

  return (
    <AuthCardShell backLabel={c.backToLogin}>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cynify-teal/25 bg-cynify-teal/10">
          <ShieldCheck className="h-5 w-5 text-cynify-teal" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">{c.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.intro}</p>
        </div>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
        {/* Hidden username field: password managers need an identity to attach
            the new credential to, and the recovery session already knows it. */}
        <input
          type="email"
          name="username"
          autoComplete="username"
          value={user.email ?? ""}
          readOnly
          hidden
        />

        <div className="space-y-2">
          <Label htmlFor="reset-password">{c.password}</Label>
          <Input
            id="reset-password"
            name="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            aria-describedby="reset-password-hint"
          />
          <p id="reset-password-hint" className="text-xs text-muted-foreground">
            {c.hint}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="reset-confirm">{c.confirm}</Label>
          <Input
            id="reset-confirm"
            name="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={submitting}
          />
        </div>

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              {c.submitting}
            </>
          ) : (
            <>
              <Lock className="mr-2 h-4 w-4" aria-hidden="true" />
              {c.submit}
            </>
          )}
        </Button>
      </form>
    </AuthCardShell>
  );
};

export default ResetPasswordPage;
