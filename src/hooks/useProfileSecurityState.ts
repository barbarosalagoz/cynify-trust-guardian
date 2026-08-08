import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/db";
import { useAuth } from "@/contexts/AuthContext";

export interface ProfileSecurityState {
  loading: boolean;
  mustChangePassword: boolean | null;
  error: Error | null;
}

const SECURITY_STATE_ERROR = "Unable to determine profile security state.";

export function useProfileSecurityState(): ProfileSecurityState {
  const { loading: authLoading, user } = useAuth();
  const [state, setState] = useState<ProfileSecurityState>({
    loading: true,
    mustChangePassword: null,
    error: null,
  });
  const generationRef = useRef(0);

  const userId = user?.id ?? null;

  useEffect(() => {
    const generation = ++generationRef.current;
    const isCurrent = () => generationRef.current === generation;

    if (authLoading) {
      setState({ loading: true, mustChangePassword: null, error: null });
      return;
    }

    if (!userId) {
      setState({ loading: false, mustChangePassword: null, error: null });
      return;
    }

    setState({ loading: true, mustChangePassword: null, error: null });

    (async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("must_change_password")
        .eq("user_id", userId)
        .limit(2);

      if (!isCurrent()) return;

      if (error || !data || data.length !== 1) {
        setState({
          loading: false,
          mustChangePassword: null,
          error: new Error(SECURITY_STATE_ERROR),
        });
        return;
      }

      setState({
        loading: false,
        mustChangePassword: data[0].must_change_password,
        error: null,
      });
    })().catch(() => {
      if (!isCurrent()) return;
      setState({
        loading: false,
        mustChangePassword: null,
        error: new Error(SECURITY_STATE_ERROR),
      });
    });

    return () => {
      // Invalidate this generation so a late resolution cannot win.
      generationRef.current++;
    };
  }, [authLoading, userId]);

  return state;
}
