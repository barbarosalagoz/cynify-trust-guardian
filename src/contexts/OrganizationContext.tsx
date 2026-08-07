import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/integrations/supabase/db";
import type { Database } from "@/integrations/supabase/database.types";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Organisation context foundation.
 * DORMANT: intentionally not mounted in App.tsx and not routed yet.
 * Reads use the canonical client and respect RLS. Workspace bootstrap goes
 * exclusively through the canonical create_organization_for_current_user RPC.
 */

export type Organization = Database["public"]["Tables"]["organizations"]["Row"];
export type OrganizationMembership =
  Database["public"]["Tables"]["organization_memberships"]["Row"];
export type OrganizationOnboardingState =
  Database["public"]["Tables"]["organization_onboarding_state"]["Row"];
export type OrgRole = Database["public"]["Enums"]["org_role"];
export type MembershipStatus = Database["public"]["Enums"]["membership_status"];

export interface CreateOrganizationInput {
  name: string;
  slug: string;
  countryCode?: string;
  defaultLocale?: "tr" | "en" | "fr";
  displayName?: string;
}

interface OrganizationContextValue {
  loading: boolean;
  error: string | null;
  memberships: OrganizationMembership[];
  organizations: Organization[];
  currentMembership: OrganizationMembership | null;
  currentOrganization: Organization | null;
  hasOrganization: boolean;
  onboardingState: OrganizationOnboardingState | null;
  onboardingCompleted: boolean;
  canCompleteOnboarding: boolean;
  refreshOrganization: () => Promise<void>;
  createOrganization: (input: CreateOrganizationInput) => Promise<string>;
  completeOnboarding: () => Promise<string>;
}

const OrganizationContext = createContext<OrganizationContextValue | null>(null);

type OrgOperation = "load" | "create" | "complete";

/** Maps organisation failures to neutral, user-safe messages. Never surfaces raw provider detail. */
function sanitizeOrgError(message: string | undefined, op: OrgOperation): string {
  const m = (message ?? "").toLowerCase();

  if (/jwt|not authenticated|auth session|permission denied|row-level security|rls/.test(m)) {
    return "Authentication required. Please sign in again.";
  }
  if (/rate limit|too many requests|429/.test(m)) {
    return "Too many attempts. Please try again later.";
  }
  if (/failed to fetch|networkerror|unexpected token|not valid json|doctype|timeout/.test(m)) {
    return "Service is not available right now. Please try again later.";
  }
  if (op === "create") {
    if (/duplicate|already exists|unique|invalid|violates check|length|null value/.test(m)) {
      return "These workspace details cannot be used. Please review the name and identifier.";
    }
    return "Unable to create the workspace. Please try again.";
  }
  if (op === "complete") {
    return "Unable to complete organisation onboarding.";
  }
  return "Unable to load the workspace. Please try again.";
}

function toSafeError(err: unknown, op: OrgOperation): string {
  return sanitizeOrgError(err instanceof Error ? err.message : undefined, op);
}

/** Deterministic default: owner first, then earliest joined_at, then stable id ordering. */
function selectCurrentMembership(
  memberships: OrganizationMembership[],
): OrganizationMembership | null {
  if (memberships.length === 0) return null;

  const ranked = [...memberships].sort((a, b) => {
    const ownerA = a.role === "owner" ? 0 : 1;
    const ownerB = b.role === "owner" ? 0 : 1;
    if (ownerA !== ownerB) return ownerA - ownerB;

    const joinedA = a.joined_at ?? a.created_at;
    const joinedB = b.joined_at ?? b.created_at;
    if (joinedA !== joinedB) return joinedA < joinedB ? -1 : 1;

    return a.organization_id < b.organization_id ? -1 : a.organization_id > b.organization_id ? 1 : 0;
  });

  return ranked[0];
}

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();

  const [memberships, setMemberships] = useState<OrganizationMembership[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [onboardingStates, setOnboardingStates] = useState<OrganizationOnboardingState[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Request generation guard: discards results from superseded / unmounted loads.
  const requestRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const userId = user?.id ?? null;

  const refreshOrganization = useCallback(async (): Promise<void> => {
    const generation = ++requestRef.current;
    const isCurrent = () => mountedRef.current && requestRef.current === generation;

    if (!userId) {
      if (isCurrent()) {
        setMemberships([]);
        setOrganizations([]);
        setOnboardingStates([]);
        setError(null);
        setLoading(false);
      }
      return;
    }

    if (isCurrent()) {
      setLoading(true);
      setError(null);
    }

    try {
      const { data: membershipRows, error: membershipError } = await supabase
        .from("organization_memberships")
        .select("*")
        .eq("user_id", userId)
        .eq("status", "active");

      if (membershipError) throw new Error(membershipError.message);
      if (!isCurrent()) return;

      const activeMemberships = membershipRows ?? [];
      const orgIds = activeMemberships.map((m) => m.organization_id);

      if (orgIds.length === 0) {
        if (isCurrent()) {
          setMemberships([]);
          setOrganizations([]);
          setOnboardingStates([]);
          setLoading(false);
        }
        return;
      }

      const [
        { data: orgRows, error: orgError },
        { data: stateRows, error: stateError },
      ] = await Promise.all([
        supabase.from("organizations").select("*").in("id", orgIds).is("deleted_at", null),
        supabase.from("organization_onboarding_state").select("*").in("organization_id", orgIds),
      ]);

      if (orgError) throw new Error(orgError.message);
      if (stateError) throw new Error(stateError.message);
      if (!isCurrent()) return;

      const activeOrgs = orgRows ?? [];
      const eligibleIds = new Set(activeOrgs.map((o) => o.id));

      setOrganizations(activeOrgs);
      setMemberships(activeMemberships.filter((m) => eligibleIds.has(m.organization_id)));
      setOnboardingStates(
        (stateRows ?? []).filter((s) => eligibleIds.has(s.organization_id)),
      );
      setLoading(false);
    } catch (err: unknown) {
      if (!isCurrent()) return;
      setMemberships([]);
      setOrganizations([]);
      setOnboardingStates([]);
      setError(toSafeError(err, "load"));
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (authLoading) {
      setLoading(true);
      return;
    }
    void refreshOrganization();
  }, [authLoading, refreshOrganization]);

  const createOrganization = useCallback(
    async (input: CreateOrganizationInput): Promise<string> => {
      if (!userId) {
        throw new Error("Authentication required. Please sign in again.");
      }

      const name = input.name.trim();
      const slug = input.slug.trim();
      if (!name || !slug) {
        throw new Error("These workspace details cannot be used. Please review the name and identifier.");
      }

      const countryCode = input.countryCode?.trim();
      const displayName = input.displayName?.trim();

      const args: Database["public"]["Functions"]["create_organization_for_current_user"]["Args"] = {
        p_name: name,
        p_slug: slug,
        p_default_locale: input.defaultLocale ?? "tr",
        ...(countryCode ? { p_country_code: countryCode } : {}),
        ...(displayName ? { p_display_name: displayName } : {}),
      };

      const { data, error: rpcError } = await supabase.rpc(
        "create_organization_for_current_user",
        args,
      );

      if (rpcError) {
        throw new Error(sanitizeOrgError(rpcError.message, "create"));
      }
      if (typeof data !== "string" || data.length === 0) {
        throw new Error(sanitizeOrgError(undefined, "create"));
      }

      await refreshOrganization();
      return data;
    },
    [userId, refreshOrganization],
  );

  const currentMembership = useMemo(() => selectCurrentMembership(memberships), [memberships]);

  const currentOrganization = useMemo(() => {
    if (!currentMembership) return null;
    return organizations.find((o) => o.id === currentMembership.organization_id) ?? null;
  }, [currentMembership, organizations]);

  const onboardingState = useMemo(() => {
    if (!currentOrganization) return null;
    return onboardingStates.find((s) => s.organization_id === currentOrganization.id) ?? null;
  }, [currentOrganization, onboardingStates]);

  const onboardingCompleted = currentOrganization !== null && onboardingState !== null;

  const canCompleteOnboarding =
    currentOrganization !== null &&
    currentMembership !== null &&
    !onboardingCompleted &&
    (currentMembership.role === "owner" || currentMembership.role === "admin");

  const completeOnboarding = useCallback(async (): Promise<string> => {
    if (!userId || !currentOrganization || !currentMembership) {
      throw new Error(sanitizeOrgError(undefined, "complete"));
    }
    if (onboardingCompleted) {
      throw new Error(sanitizeOrgError(undefined, "complete"));
    }
    if (currentMembership.role !== "owner" && currentMembership.role !== "admin") {
      throw new Error(sanitizeOrgError(undefined, "complete"));
    }

    const { data, error: rpcError } = await supabase.rpc(
      "complete_organization_onboarding_for_current_user",
      { p_organization_id: currentOrganization.id },
    );

    if (rpcError || typeof data !== "string" || data.length === 0) {
      throw new Error(sanitizeOrgError(undefined, "complete"));
    }

    await refreshOrganization();
    return data;
  }, [userId, currentOrganization, currentMembership, onboardingCompleted, refreshOrganization]);

  const value = useMemo<OrganizationContextValue>(
    () => ({
      loading,
      error,
      memberships,
      organizations,
      currentMembership,
      currentOrganization,
      hasOrganization: currentOrganization !== null,
      onboardingState,
      onboardingCompleted,
      canCompleteOnboarding,
      refreshOrganization,
      createOrganization,
      completeOnboarding,
    }),
    [
      loading,
      error,
      memberships,
      organizations,
      currentMembership,
      currentOrganization,
      onboardingState,
      onboardingCompleted,
      canCompleteOnboarding,
      refreshOrganization,
      createOrganization,
      completeOnboarding,
    ],
  );

  return <OrganizationContext.Provider value={value}>{children}</OrganizationContext.Provider>;
}

export function useOrganization(): OrganizationContextValue {
  const ctx = useContext(OrganizationContext);
  if (!ctx) {
    throw new Error("useOrganization must be used within an OrganizationProvider");
  }
  return ctx;
}
