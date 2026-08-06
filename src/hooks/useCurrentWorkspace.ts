import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

export interface CurrentWorkspace {
  organizationId: string;
  name: string;
  slug: string;
  countryCode: string | null;
  defaultLocale: string;
  role: string;
}

export function useCurrentWorkspace() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["current-workspace", user?.id],
    enabled: Boolean(user?.id),
    staleTime: 30_000,
    queryFn: async (): Promise<CurrentWorkspace | null> => {
      if (!user) return null;

      const { data: membership, error: membershipError } = await supabase
        .from("organization_memberships")
        .select("organization_id, role")
        .eq("user_id", user.id)
        .eq("status", "active")
        .order("joined_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (membershipError) throw membershipError;
      if (!membership) return null;

      const { data: organization, error: organizationError } = await supabase
        .from("organizations")
        .select("id, name, slug, country_code, default_locale")
        .eq("id", membership.organization_id)
        .maybeSingle();

      if (organizationError) throw organizationError;
      if (!organization) return null;

      return {
        organizationId: organization.id,
        name: organization.name,
        slug: organization.slug,
        countryCode: organization.country_code,
        defaultLocale: organization.default_locale,
        role: membership.role,
      };
    },
  });
}