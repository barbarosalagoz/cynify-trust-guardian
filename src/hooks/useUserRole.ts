import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/db";
import { useAuth } from "@/contexts/AuthContext";

export type AppRole = "superadmin" | "admin" | "user";

interface UserRoleState {
  loading: boolean;
  roles: AppRole[];
  isSuperadmin: boolean;
  isAdmin: boolean;
  userId: string | null;
  email: string | null;
}

const initial: UserRoleState = {
  loading: true,
  roles: [],
  isSuperadmin: false,
  isAdmin: false,
  userId: null,
  email: null,
};

export function useUserRole(): UserRoleState {
  const { loading: authLoading, user } = useAuth();
  const [state, setState] = useState<UserRoleState>(initial);
  const generationRef = useRef(0);

  const userId = user?.id ?? null;
  const email = user?.email ?? null;

  useEffect(() => {
    const generation = ++generationRef.current;
    const isCurrent = () => generationRef.current === generation;

    if (authLoading) {
      setState(initial);
      return;
    }

    if (!userId) {
      setState({ ...initial, loading: false });
      return;
    }

    setState({ ...initial, loading: true, userId, email });

    (async () => {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", userId);
      if (!isCurrent()) return;
      const roles = (data ?? []).map((r) => r.role as AppRole);
      setState({
        loading: false,
        roles,
        isSuperadmin: roles.includes("superadmin"),
        isAdmin: roles.includes("admin") || roles.includes("superadmin"),
        userId,
        email,
      });
    })().catch(() => {
      if (!isCurrent()) return;
      setState({ ...initial, loading: false, userId, email });
    });

    return () => {
      generationRef.current++;
    };
  }, [authLoading, userId, email]);

  return state;
}
