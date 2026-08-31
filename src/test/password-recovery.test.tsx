/**
 * Guards for password recovery (Phase 1 audit finding B-2).
 *
 * The bug being locked down was silent, which is what made it dangerous: a
 * recovery link established a real session on whatever page it landed on,
 * supabase-js consumed the `type=recovery` fragment, and the visitor ended up
 * signed in on the marketing homepage with the single-use token already spent
 * and their password unchanged. Nothing errored. Nothing logged. The reset
 * simply appeared not to work.
 *
 * So the properties asserted here are mostly about *noticing*: that the
 * PASSWORD_RECOVERY event is observed at all, that observing it survives a
 * reload, and that the observation is released only by an actual password
 * change. The route wiring is asserted separately against App.tsx's source,
 * in the same grep-guard style the lead notification tests use — a redirect
 * that exists but points at a route nobody registered is still a dead end.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MIN_PASSWORD_LENGTH, checkNewPassword } from "@/lib/passwordPolicy";
import { RESET_PASSWORD_PATH, resetPasswordRedirectUrl } from "@/lib/authRoutes";

type AuthCallback = (event: string, session: unknown | null) => void;

const listeners: AuthCallback[] = [];
const resetPasswordForEmail = vi.fn().mockResolvedValue({ error: null });
const signOut = vi.fn().mockResolvedValue({ error: null });
let currentSession: unknown | null = null;

vi.mock("@/integrations/supabase/db", () => ({
  supabase: {
    auth: {
      onAuthStateChange: (cb: AuthCallback) => {
        listeners.push(cb);
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
      getSession: async () => ({ data: { session: currentSession } }),
      resetPasswordForEmail,
      signOut,
      updateUser: vi.fn().mockResolvedValue({ error: null }),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
    },
  },
}));

// Imported after the mock is registered.
const { AuthProvider, useAuth } = await import("@/contexts/AuthContext");

const RECOVERY_SESSION = { user: { id: "u1", email: "founder@cynify.io" } };

function Probe() {
  const { isPasswordRecovery, clearPasswordRecovery } = useAuth();
  return (
    <div>
      <span data-testid="recovery">{isPasswordRecovery ? "yes" : "no"}</span>
      <button onClick={clearPasswordRecovery}>clear</button>
    </div>
  );
}

function emit(event: string, session: unknown | null) {
  act(() => {
    listeners.forEach((cb) => cb(event, session));
  });
}

beforeEach(() => {
  listeners.length = 0;
  currentSession = null;
  sessionStorage.clear();
  resetPasswordForEmail.mockClear();
});

afterEach(() => {
  sessionStorage.clear();
});

describe("a recovery link is noticed", () => {
  it("starts out not in recovery", async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByTestId("recovery")).toHaveTextContent("no"));
  });

  it("enters recovery when supabase reports PASSWORD_RECOVERY", async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByTestId("recovery")).toHaveTextContent("no"));

    emit("PASSWORD_RECOVERY", RECOVERY_SESSION);

    expect(screen.getByTestId("recovery")).toHaveTextContent("yes");
  });

  it("an ordinary sign-in is not treated as recovery", async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    emit("SIGNED_IN", RECOVERY_SESSION);
    await waitFor(() => expect(screen.getByTestId("recovery")).toHaveTextContent("no"));
  });
});

describe("recovery survives a reload but not a sign-out", () => {
  it("a remount while the session persists is still recovery", async () => {
    // The event fires exactly once, when the fragment is consumed. Refreshing
    // /reset-password must not look like an ordinary signed-in visit.
    const first = render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    emit("PASSWORD_RECOVERY", RECOVERY_SESSION);
    expect(screen.getByTestId("recovery")).toHaveTextContent("yes");
    first.unmount();

    currentSession = RECOVERY_SESSION;
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByTestId("recovery")).toHaveTextContent("yes"));
  });

  it("a stale flag with no session left is cleared, not stranded", async () => {
    sessionStorage.setItem("cynify_password_recovery", "1");
    currentSession = null;

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    await waitFor(() => expect(screen.getByTestId("recovery")).toHaveTextContent("no"));
  });

  it("signing out ends recovery", async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );
    emit("PASSWORD_RECOVERY", RECOVERY_SESSION);
    expect(screen.getByTestId("recovery")).toHaveTextContent("yes");

    emit("SIGNED_OUT", null);
    await waitFor(() => expect(screen.getByTestId("recovery")).toHaveTextContent("no"));
  });
});

describe("the reset link cannot be sent somewhere that cannot set a password", () => {
  it("defaults redirectTo to the reset page when no caller supplies one", async () => {
    function Caller() {
      const { requestPasswordReset } = useAuth();
      return <button onClick={() => void requestPasswordReset("founder@cynify.io")}>go</button>;
    }
    render(
      <AuthProvider>
        <Caller />
      </AuthProvider>,
    );
    await act(async () => {
      screen.getByText("go").click();
    });

    expect(resetPasswordForEmail).toHaveBeenCalledWith(
      "founder@cynify.io",
      expect.objectContaining({ redirectTo: resetPasswordRedirectUrl() }),
    );
    const [, opts] = resetPasswordForEmail.mock.calls[0];
    expect(opts.redirectTo).toMatch(/\/reset-password$/);
  });
});

describe("the recovery destination is a route that actually exists", () => {
  const APP_TSX = readFileSync(resolve(__dirname, "../App.tsx"), "utf-8");

  it("registers the reset and forgot routes", () => {
    expect(APP_TSX).toMatch(/path=\{RESET_PASSWORD_PATH\}/);
    expect(APP_TSX).toMatch(/path=\{FORGOT_PASSWORD_PATH\}/);
  });

  it("holds a recovery session on the reset page", () => {
    expect(APP_TSX).toMatch(/isPasswordRecovery && pathname !== RESET_PASSWORD_PATH/);
    expect(APP_TSX).toMatch(/navigate\(RESET_PASSWORD_PATH/);
  });

  it("keeps the reset route outside WorkspaceRouteGate", () => {
    // Inside the gate, an authenticated recovery session would be routed to
    // /change-password or /organization-setup before it could ever set the
    // password the link was issued for.
    const gateIndex = APP_TSX.indexOf("<Route element={<WorkspaceRouteGate />}>");
    const resetIndex = APP_TSX.indexOf("path={RESET_PASSWORD_PATH}");
    expect(gateIndex).toBeGreaterThan(-1);
    expect(resetIndex).toBeGreaterThan(-1);
    expect(resetIndex).toBeLessThan(gateIndex);
  });
});

describe("one password bar, shared", () => {
  it("is 12 characters", () => {
    expect(MIN_PASSWORD_LENGTH).toBe(12);
  });

  it("reports an empty field as empty rather than as too short", () => {
    expect(checkNewPassword("", "")).toBe("empty");
  });

  it("rejects anything under the bar", () => {
    expect(checkNewPassword("a".repeat(11), "a".repeat(11))).toBe("too-short");
    expect(checkNewPassword("a".repeat(12), "a".repeat(12))).toBeNull();
  });

  it("rejects a mismatch only once the length passes", () => {
    expect(checkNewPassword("a".repeat(12), "b".repeat(12))).toBe("mismatch");
  });

  it("both password surfaces import the shared bar rather than redeclaring it", () => {
    const forced = readFileSync(resolve(__dirname, "../pages/ForcedPasswordPage.tsx"), "utf-8");
    const reset = readFileSync(resolve(__dirname, "../pages/ResetPasswordPage.tsx"), "utf-8");
    for (const src of [forced, reset]) {
      expect(src).toMatch(/from "@\/lib\/passwordPolicy"/);
      expect(src).not.toMatch(/const MIN_LENGTH\s*=/);
    }
  });
});
