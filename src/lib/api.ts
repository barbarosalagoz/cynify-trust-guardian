/**
 * API client for the Cynify Rust backend.
 *
 * In production this reads from the reverse-proxied backend.
 * During frontend-only development it falls back to local demo data.
 *
 * The backend is expected at /api (proxied through nginx)
 * or at the VITE_API_BASE_URL environment variable.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";

function authHeaders(): HeadersInit {
  const token = localStorage.getItem("cynify_token");
  return token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { ...authHeaders(), ...(init?.headers ?? {}) },
  });
  if (res.status === 401) {
    localStorage.removeItem("cynify_token");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API ${res.status}: ${body}`);
  }
  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),

  /** Auth helpers */
  auth: {
    login: async (email: string, password: string) => {
      const data = await request<{ token: string; user: import("@/types/domain").User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("cynify_token", data.token);
      return data;
    },
    logout: () => {
      localStorage.removeItem("cynify_token");
      window.location.href = "/login";
    },
    isAuthenticated: () => !!localStorage.getItem("cynify_token"),
  },

  health: () => request<{ status: string }>("/health"),
};
