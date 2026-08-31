import { useState, type FormEvent } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspaceRouteContext } from "@/components/auth/WorkspaceRouteGate";
import { markWhite } from "@/assets/brand";
import { MIN_PASSWORD_LENGTH, checkNewPassword } from "@/lib/passwordPolicy";

const VERIFY_FAILED =
  "Your password was updated, but we couldn't verify completion of the security requirement. Please try again.";
const STATE_UNKNOWN = "We couldn't verify your account security state. Please try again.";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cynify-navy">
            <img src={markWhite} role="img" alt="Cynify" width={22} height={22} className="h-5 w-5 object-contain" />
          </div>
          <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            AI Governance Workspace
          </span>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">{children}</div>
      </div>
    </div>
  );
}

const ForcedPasswordPage = () => {
  const { loading: authLoading, user, updatePassword } = useAuth();
  // Canonical security state is owned by WorkspaceRouteGate and shared through
  // the workspace outlet context, so refresh() updates the gate's own state.
  const { profileSecurity } = useWorkspaceRouteContext();
  const { loading: securityLoading, mustChangePassword, error: securityError, refresh } =
    profileSecurity;

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [verifyWarning, setVerifyWarning] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);


  const handleRetry = async () => {
    setRetrying(true);
    try {
      await refresh();
    } finally {
      setRetrying(false);
    }
  };

  // A) loading
  if (authLoading || securityLoading) {
    return (
      <Shell>
        <div className="flex items-center gap-3 text-muted-foreground" aria-busy="true">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          <p className="text-sm">Checking your account security state…</p>
        </div>
      </Shell>
    );
  }

  // B) no session
  if (!user) {
    return (
      <Shell>
        <h1 className="text-xl font-semibold text-foreground">Session required</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          You need an active session to update your password.
        </p>
      </Shell>
    );
  }

  // C) unknown / error security state
  if (securityError || mustChangePassword === null) {
    return (
      <Shell>
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
          <div>
            <h1 className="text-xl font-semibold text-foreground">Security state unavailable</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {passwordUpdated ? VERIFY_FAILED : STATE_UNKNOWN}
            </p>
          </div>
        </div>
        <Button className="mt-6 w-full" onClick={handleRetry} disabled={retrying}>
          {retrying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          Try again
        </Button>
      </Shell>
    );
  }


  // D) already completed / G) success
  if (mustChangePassword === false) {
    return (
      <Shell>
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-cynify-teal" aria-hidden="true" />
          <div>
            <h1 className="text-xl font-semibold text-foreground">Password requirement completed</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Your password security requirement has already been completed.
            </p>
          </div>
        </div>
      </Shell>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setFormError("");
    setVerifyWarning("");

    const problem = checkNewPassword(password, confirm);
    if (problem) {
      setFormError(
        problem === "empty"
          ? "Please enter a new password."
          : problem === "too-short"
            ? `Your new password must be at least ${MIN_PASSWORD_LENGTH} characters.`
            : "The two passwords do not match.",
      );
      return;
    }

    setSubmitting(true);
    try {
      await updatePassword(password);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to update the password. Please try again.");
      setSubmitting(false);
      return;
    }

    // Password has been changed on the server. Remember this for the remainder
    // of the page session so that verification failures surface the right copy.
    setPasswordUpdated(true);
    setPassword("");
    setConfirm("");

    try {
      await refresh();
    } finally {
      // Verification did not confirm completion. Show the post-update warning
      // if the canonical hook lands back on the form; the error branch above
      // already uses passwordUpdated for its copy.
      setVerifyWarning(VERIFY_FAILED);
      setSubmitting(false);
    }
  };


  // E) forced password form
  return (
    <Shell>
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cynify-teal/25 bg-cynify-teal/10">
          <ShieldCheck className="h-5 w-5 text-cynify-teal" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Set a new password</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            For security, you need to replace your temporary password before accessing your workspace.
          </p>
        </div>
      </div>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
        <div className="space-y-2">
          <Label htmlFor="new-password">New password</Label>
          <Input
            id="new-password"
            name="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            aria-describedby="password-hint"
          />
          <p id="password-hint" className="text-xs text-muted-foreground">
            At least {MIN_PASSWORD_LENGTH} characters.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirm new password</Label>
          <Input
            id="confirm-password"
            name="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={submitting}
          />
        </div>

        {formError ? (
          <p role="alert" className="text-sm text-destructive">
            {formError}
          </p>
        ) : null}

        {verifyWarning ? (
          <div role="alert" className="rounded-lg border border-border bg-muted/40 p-3">
            <p className="text-sm text-foreground">{verifyWarning}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={handleRetry}
              disabled={retrying}
            >
              {retrying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              Try again
            </Button>
          </div>
        ) : null}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Lock className="mr-2 h-4 w-4" aria-hidden="true" />
          )}
          Update password
        </Button>
      </form>
    </Shell>
  );
};

export default ForcedPasswordPage;
