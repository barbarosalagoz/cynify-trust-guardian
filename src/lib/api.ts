/**
 * API client for the Cynify Rust backend.
 *
 * In production this reads from the reverse-proxied backend.
 * The backend is expected at /api (proxied through nginx)
 * or at the VITE_API_BASE_URL environment variable.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";

type RequestOptions = {
  redirectOnUnauthorized?: boolean;
};

function authHeaders(): HeadersInit {
  const token = localStorage.getItem("cynify_token");
  return token
    ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
    : { "Content-Type": "application/json" };
}

async function request<T>(path: string, init?: RequestInit, options: RequestOptions = {}): Promise<T> {
  const { redirectOnUnauthorized = true } = options;

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { ...authHeaders(), ...(init?.headers ?? {}) },
    });
  } catch (error) {
    _backendReachable = false;
    throw error;
  }

  if (res.ok) {
    _backendReachable = true;
  }

  if (res.status === 401) {
    localStorage.removeItem("cynify_token");
    if (redirectOnUnauthorized && window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API ${res.status}: ${body}`);
  }

  // JSON parsing safety: never attempt to parse HTML (SPA fallback) as JSON.
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    _backendReachable = false;
    throw new Error("Authentication service is not configured correctly.");
  }

  return res.json();
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) => request<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),

  auth: {
    login: async (email: string, password: string) => {
      const data = await request<{ token: string; user: import("@/types/domain").User }>(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email, password }),
        },
        { redirectOnUnauthorized: false },
      );
      localStorage.setItem("cynify_token", data.token);
      return data;
    },
    me: () => request<import("@/types/domain").User>("/auth/me"),
    logout: () => {
      localStorage.removeItem("cynify_token");
      window.location.assign("/login");
    },
    isAuthenticated: () => !!localStorage.getItem("cynify_token"),
  },

  health: () => request<{ status: string }>("/health"),
};

export function isBackendAvailable(): boolean {
  return _backendReachable;
}

let _backendReachable = false;

export async function probeBackend(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`, { method: "GET", signal: AbortSignal.timeout(800) });
    if (!res.ok) { _backendReachable = false; return false; }
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) { _backendReachable = false; return false; }
    _backendReachable = true;
    return true;
  } catch {
    _backendReachable = false;
    return false;
  }
}
