import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/db";
import { resetPasswordRedirectUrl } from "@/lib/authRoutes";

interface AuthContextValue {
  isAuthenticated: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  /**
   * True from the moment supabase-js recognises a recovery link until the
   * password is actually replaced. The session is real but is only good for
   * setting a password, so the router uses this to hold the user on
   * /reset-password instead of letting them into the workspace.
   */
  isPasswordRecovery: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signUp: (
    email: string,
    password: string,
    options?: { displayName?: string; emailRedirectTo?: string },
  ) => Promise<{ requiresEmailConfirmation: boolean }>;
  requestPasswordReset: (email: string, redirectTo?: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  /** Called once the recovery password has been set, to release the router hold. */
  clearPasswordRecovery: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthOperation = "login" | "signup" | "reset" | "update";

/** Maps auth failures to neutral, user-safe messages. Never surfaces raw provider detail. */
function sanitizeAuthError(message: string | undefined, op: AuthOperation): string {
  const m = (message ?? "").toLowerCase();
  const rateLimited =
    /rate limit|too many requests|over_email_send_rate_limit|429|for security purposes/.test(m);
  if (rateLimited) return "Too many attempts. Please try again later.";

  const weakPassword =
    /password should be|weak password|password is too|at least \d+ characters|pwned|compromised/.test(m);
  const invalidEmail = /invalid email|email address .* invalid|unable to validate email/.test(m);
  const misconfigured = /unexpected token|not valid json|doctype|failed to fetch|networkerror/.test(m);

  if (misconfigured) return "Authentication service is not available right now.";

  switch (op) {
    case "login":
      if (/invalid login credentials|invalid credentials/.test(m)) {
        return "Invalid email or password.";
      }
      if (/email not confirmed|not confirmed|confirm your email/.test(m)) {
        return "Please verify your email address before signing in.";
      }
      return "Unable to sign in. Please try again.";
    case "signup":
      if (weakPassword) {
        return "Password does not meet the minimum requirements. Use at least 8 characters with a mix of letters and numbers.";
      }
      if (invalidEmail) return "Please enter a valid email address.";
      return "Unable to complete sign up. Please try again.";
    case "reset":
      if (invalidEmail) return "Please enter a valid email address.";
      return "Unable to process this request. Please try again.";
    case "update":
      if (weakPassword) {
        return "Password does not meet the minimum requirements. Use at least 8 characters with a mix of letters and numbers.";
      }
      return "Unable to update the password. Please try again.";
  }
}

/**
 * Survives the reload that a recovery landing can trigger.
 *
 * supabase-js emits PASSWORD_RECOVERY exactly once, when it consumes the
 * `type=recovery` fragment from the URL. Refresh the page and the session is
 * still there but the event never fires again — without this, a reload on
 * /reset-password would look like an ordinary signed-in visit and the router
 * would send the user to the workspace with their password still unchanged.
 */
const RECOVERY_FLAG = "cynify_password_recovery";

function readRecoveryFlag(): boolean {
  try {
    return sessionStorage.getItem(RECOVERY_FLAG) === "1";
  } catch {
    // Private mode / blocked storage. Degrade to the in-memory flag only.
    return false;
  }
}

function writeRecoveryFlag(active: boolean): void {
  try {
    if (active) sessionStorage.setItem(RECOVERY_FLAG, "1");
    else sessionStorage.removeItem(RECOVERY_FLAG);
  } catch {
    /* no-op */
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(readRecoveryFlag);

  useEffect(() => {
    // Listener FIRST, then getSession (avoids missed events)
    const { data: sub } = supabase.auth.onAuthStateChange((event, newSession) => {
      // Audit finding B-2. detectSessionInUrl is deliberately left on: the
      // recovery link's session is what makes updateUser() possible at all.
      // The bug was never that the session got established, it was that
      // nothing noticed, so the user landed on the homepage silently signed in
      // with the token already spent. Now we notice.
      if (event === "PASSWORD_RECOVERY") {
        setIsPasswordRecovery(true);
        writeRecoveryFlag(true);
      }
      if (event === "SIGNED_OUT") {
        setIsPasswordRecovery(false);
        writeRecoveryFlag(false);
      }
      setSession(newSession);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session: existing } }) => {
      // A recovery flag with no session left is stale — clear it rather than
      // stranding a signed-out visitor on the reset page.
      if (!existing) {
        setIsPasswordRecovery(false);
        writeRecoveryFlag(false);
      }
      setSession(existing);
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
    writeRecoveryFlag(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    let error;
    try {
      ({ error } = await supabase.auth.signInWithPassword({ email, password }));
    } catch {
      // Network / non-JSON failure — never surface raw parser errors
      throw new Error("Authentication service is not configured correctly.");
    }
    if (error) throw new Error(sanitizeAuthError(error.message, "login"));
  }, []);

  const signUp = useCallback<AuthContextValue["signUp"]>(async (email, password, options) => {
    const emailOptions: {
      emailRedirectTo?: string;
      data?: { display_name: string };
    } = {};
    if (options?.emailRedirectTo) emailOptions.emailRedirectTo = options.emailRedirectTo;
    if (options?.displayName) emailOptions.data = { display_name: options.displayName };

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        ...(Object.keys(emailOptions).length > 0 ? { options: emailOptions } : {}),
      });
      if (error) throw new Error(sanitizeAuthError(error.message, "signup"));
      return { requiresEmailConfirmation: data.session == null };
    } catch (err) {
      if (err instanceof Error) throw err;
      throw new Error(sanitizeAuthError(undefined, "signup"));
    }
  }, []);

  const requestPasswordReset = useCallback<AuthContextValue["requestPasswordReset"]>(
    async (email, redirectTo) => {
      // Defaulted rather than required so no caller can send a recovery link
      // somewhere that cannot set a password — which is precisely how B-2
      // stayed invisible.
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectTo ?? resetPasswordRedirectUrl(),
      });
      if (error) throw new Error(sanitizeAuthError(error.message, "reset"));
    },
    [],
  );

  const updatePassword = useCallback<AuthContextValue["updatePassword"]>(async (password) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(sanitizeAuthError(error.message, "update"));
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    // Clean up the legacy backend token if present
    localStorage.removeItem("cynify_token");
    clearPasswordRecovery();
  }, [clearPasswordRecovery]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!session,
        loading,
        session,
        user: session?.user ?? null,
        isPasswordRecovery,
        login,
        logout,
        signUp,
        requestPasswordReset,
        updatePassword,
        clearPasswordRecovery,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
