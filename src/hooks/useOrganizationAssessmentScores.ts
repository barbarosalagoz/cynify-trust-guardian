import { useQuery } from "@tanstack/react-query";

import { useCurrentWorkspace } from "@/hooks/useCurrentWorkspace";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type AssessmentStatus = Database["public"]["Enums"]["assessment_status"];

export interface OrganizationAssessmentCategoryScore {
  category_id: string;
  key: string;
  position: number;
  weight: number;
  title: unknown;
  maturity: number;
  coverage: number;
  total_question_count: number;
  applicable_question_count: number;
  answered_count: number;
  not_assessed_count: number;
  not_applicable_count: number;
}

export interface OrganizationAssessmentScore {
  assessment_id: string;
  organization_id: string;
  assessment_status: AssessmentStatus;
  template_key: string;
  template_version: string;
  scoring_engine_version: string;
  overall_maturity: number;
  overall_coverage: number;
  inherent_exposure: "high" | "medium" | "low";
  total_question_count: number;
  answered_count: number;
  not_assessed_count: number;
  not_applicable_count: number;
  categories: OrganizationAssessmentCategoryScore[];
}

async function fetchOrganizationAssessmentScores(
  organizationId: string,
): Promise<OrganizationAssessmentScore[]> {
  const result = await supabase.rpc(
    "calculate_organization_assessment_scores_for_current_user",
    {
      p_organization_id: organizationId,
    },
  );

  if (result.error) throw result.error;

  if (!Array.isArray(result.data)) {
    throw new Error("Assessment scoring result is not a valid array.");
  }

  return result.data as unknown as OrganizationAssessmentScore[];
}

export function useOrganizationAssessmentScores() {
  const { data: workspace } = useCurrentWorkspace();

  return useQuery({
    queryKey: ["assessment-scores", workspace?.organizationId],
    enabled: Boolean(workspace?.organizationId),
    staleTime: 0,
    refetchOnMount: "always",
    queryFn: async () =>
      workspace
        ? fetchOrganizationAssessmentScores(workspace.organizationId)
        : [],
  });
}