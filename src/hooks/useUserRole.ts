import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type AppRole = "superadmin" | "admin" | "user";

interface UserRoleState {
  loading: boolean;
  roles: AppRole[];
  isSuperadmin: boolean;
  isAdmin: boolean;
  mustChangePassword: boolean;
  userId: string | null;
  email: string | null;
}

const initial: UserRoleState = {
  loading: true,
  roles: [],
  isSuperadmin: false,
  isAdmin: false,
  mustChangePassword: false,
  userId: null,
  email: null,
};

export function useUserRole(): UserRoleState {
  const [state, setState] = useState<UserRoleState>(initial);

  useEffect(() => {
    let cancelled = false;

    const load = async (userId: string | null, email: string | null) => {
      if (!userId) {
        if (!cancelled) setState({ ...initial, loading: false });
        return;
      }

      const [{ data: roleRows }, { data: profile }] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", userId),
        supabase.from("profiles").select("must_change_password").eq("user_id", userId).maybeSingle(),
      ]);

      const roles = (roleRows ?? []).map((r) => r.role as AppRole);
      if (cancelled) return;
      setState({
        loading: false,
        roles,
        isSuperadmin: roles.includes("superadmin"),
        isAdmin: roles.includes("admin") || roles.includes("superadmin"),
        mustChangePassword: !!profile?.must_change_password,
        userId,
        email,
      });
    };

    // Set up listener BEFORE getSession (Lovable Cloud auth pattern)
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer Supabase calls to avoid deadlocks inside the callback
      setTimeout(() => load(session?.user?.id ?? null, session?.user?.email ?? null), 0);
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      load(session?.user?.id ?? null, session?.user?.email ?? null);
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
