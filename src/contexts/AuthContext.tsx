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
}

const AuthContext = createContext<AuthContextValue | null>(null);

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
    if (error) {
      if (/invalid login credentials/i.test(error.message)) {
        throw new Error("Account not found or password is incorrect.");
      }
      if (/unexpected token|not valid json|doctype/i.test(error.message)) {
        throw new Error("Authentication service is not configured correctly.");
      }
      throw new Error(error.message);
    }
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
