import { Navigate, Outlet, useLocation, useOutletContext } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useOrganization } from "@/contexts/OrganizationContext";
import { useProfileSecurityState, type ProfileSecurityState } from "@/hooks/useProfileSecurityState";

/**
 * Canonical workspace route state machine.
 *
 * Precedence (fail-closed):
 *   auth loading -> hold
 *   unauthenticated -> /login
 *   profile security loading -> hold
 *   security error OR mustChangePassword !== false -> /change-password
 *   organization loading -> hold
 *   no active organization -> /organization-setup
 *   onboarding incomplete -> /onboarding
 *   otherwise -> /app
 *
 * Consumes existing authorities only. No direct Supabase queries, no storage
 * reads, no additional auth subscriptions.
 */

const CHANGE_PASSWORD = "/change-password";
const ORGANIZATION_SETUP = "/organization-setup";
const ONBOARDING = "/onboarding";
const APP = "/app";

/**
 * Shared workspace outlet context. The gate owns the single canonical
 * profile-security state instance; gated pages consume it from here so that a
 * page-initiated refresh() updates the exact state the gate routes on.
 */
export interface WorkspaceRouteOutletContext {
  profileSecurity: ProfileSecurityState;
}

export function useWorkspaceRouteContext(): WorkspaceRouteOutletContext {
  return useOutletContext<WorkspaceRouteOutletContext>();
}

function WorkspaceLoading() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        <span>Loading workspace…</span>
      </div>
    </div>
  );
}

export function WorkspaceRouteGate() {
  const { loading: authLoading, isAuthenticated } = useAuth();
  const profileSecurity = useProfileSecurityState();
  const { loading: securityLoading, mustChangePassword, error: securityError } = profileSecurity;

  const { loading: orgLoading, hasOrganization, onboardingCompleted } = useOrganization();
  const { pathname } = useLocation();

  const outlet = <Outlet context={{ profileSecurity } satisfies WorkspaceRouteOutletContext} />;

  if (authLoading) return <WorkspaceLoading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (securityLoading) return <WorkspaceLoading />;

  // Fail-closed: error or any non-false mustChangePassword routes to password change.
  if (securityError || mustChangePassword !== false) {
    return pathname === CHANGE_PASSWORD ? outlet : <Navigate to={CHANGE_PASSWORD} replace />;
  }

  if (orgLoading) return <WorkspaceLoading />;


  if (!hasOrganization) {
    return pathname === ORGANIZATION_SETUP ? outlet : <Navigate to={ORGANIZATION_SETUP} replace />;
  }

  if (!onboardingCompleted) {
    return pathname === ONBOARDING ? outlet : <Navigate to={ONBOARDING} replace />;
  }

  // Fully resolved workspace state: only /app and its children are canonical.
  if (pathname === APP || pathname.startsWith(`${APP}/`)) return outlet;
  return <Navigate to={APP} replace />;
}

export default WorkspaceRouteGate;