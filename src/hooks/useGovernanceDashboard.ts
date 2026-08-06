import { useQuery } from "@tanstack/react-query";

import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type DashboardAiSystem =
  Database["public"]["Tables"]["ai_systems"]["Row"];
export type DashboardAssessment =
  Database["public"]["Tables"]["assessments"]["Row"];
export type DashboardFinding =
  Database["public"]["Tables"]["findings"]["Row"];
export type DashboardEvidence =
  Database["public"]["Tables"]["evidence_files"]["Row"];
export type DashboardAction =
  Database["public"]["Tables"]["remediation_actions"]["Row"];

export interface GovernanceDashboardData {
  aiSystems: DashboardAiSystem[];
  assessments: DashboardAssessment[];
  findings: DashboardFinding[];
  evidence: DashboardEvidence[];
  actions: DashboardAction[];
}

export function useGovernanceDashboard() {
  const { data: workspace } = useCurrentWorkspace();

  return useQuery({
    queryKey: ["governance-dashboard", workspace?.organizationId],
    enabled: Boolean(workspace?.organizationId),
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async (): Promise<GovernanceDashboardData> => {
      if (!workspace) {
        return {
          aiSystems: [],
          assessments: [],
          findings: [],
          evidence: [],
          actions: [],
        };
      }

      const organizationId = workspace.organizationId;

      const [
        aiSystemsResult,
        assessmentsResult,
        findingsResult,
        evidenceResult,
        actionsResult,
      ] = await Promise.all([
        supabase
          .from("ai_systems")
          .select("*")
          .eq("organization_id", organizationId)
          .order("updated_at", { ascending: false })
          .limit(100),
        supabase
          .from("assessments")
          .select("*")
          .eq("organization_id", organizationId)
          .is("archived_at", null)
          .order("updated_at", { ascending: false })
          .limit(100),
        supabase
          .from("findings")
          .select("*")
          .eq("organization_id", organizationId)
          .order("updated_at", { ascending: false })
          .limit(100),
        supabase
          .from("evidence_files")
          .select("*")
          .eq("organization_id", organizationId)
          .is("deleted_at", null)
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("remediation_actions")
          .select("*")
          .eq("organization_id", organizationId)
          .order("updated_at", { ascending: false })
          .limit(100),
      ]);

      const firstError =
        aiSystemsResult.error ??
        assessmentsResult.error ??
        findingsResult.error ??
        evidenceResult.error ??
        actionsResult.error;

      if (firstError) throw firstError;

      return {
        aiSystems: aiSystemsResult.data ?? [],
        assessments: assessmentsResult.data ?? [],
        findings: findingsResult.data ?? [],
        evidence: evidenceResult.data ?? [],
        actions: actionsResult.data ?? [],
      };
    },
  });
}