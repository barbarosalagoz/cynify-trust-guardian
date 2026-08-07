import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextValue {
  isAuthenticated: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  signUp: (
    email: string,
    password: string,
    options?: { displayName?: string; emailRedirectTo?: string },
  ) => Promise<{ requiresEmailConfirmation: boolean }>;
  requestPasswordReset: (email: string, redirectTo: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listener FIRST, then getSession (avoids missed events)
    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session: existing } }) => {
      setSession(existing);
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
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
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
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
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: !!session,
        loading,
        session,
        user: session?.user ?? null,
        login,
        logout,
        signUp,
        requestPasswordReset,
        updatePassword,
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
