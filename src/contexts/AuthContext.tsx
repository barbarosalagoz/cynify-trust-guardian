import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import { api } from "@/lib/api";

interface AuthContextValue {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => api.auth.isAuthenticated());

  // Sync if token changes externally (e.g. another tab)
  useEffect(() => {
    const handler = () => setIsAuthenticated(api.auth.isAuthenticated());
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      await api.auth.login(email, password);
      try { await api.auth.me(); } catch { /* me() optional in demo */ }
      setIsAuthenticated(true);
    } catch {
      // Backend unreachable — allow demo credentials
      if (email === "demo@cynify.io" && password === "demo1234") {
        localStorage.setItem("cynify_token", "demo-token");
        setIsAuthenticated(true);
        return;
      }
      throw new Error("Sign in failed. Please check your credentials.");
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("cynify_token");
    setIsAuthenticated(false);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
