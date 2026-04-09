/**
 * React Query hooks for the Cynify automation engine endpoints.
 * Falls back to demo data when the Rust backend is offline.
 */
import { useQuery } from "@tanstack/react-query";
import { api, probeBackend } from "@/lib/api";
import {
  demoWorkflows, demoWorkflowRuns, demoJobs, demoEvidence, demoSystemHealth,
} from "@/data/automationDemoData";
import type {
  Workflow, WorkflowRun, Job, EvidenceRecord, SystemHealth,
} from "@/types/domain";

let backendOnline: boolean | null = null;

async function isOnline(): Promise<boolean> {
  if (backendOnline === null) backendOnline = await probeBackend();
  return backendOnline;
}

// ── Workflows ─────────────────────────────────────────────────────────
export function useWorkflows() {
  return useQuery({
    queryKey: ["workflows"],
    queryFn: async () => {
      if (await isOnline()) return api.get<Workflow[]>("/workflows");
      return demoWorkflows;
    },
  });
}

export function useWorkflowRuns(workflowId?: string) {
  return useQuery({
    queryKey: ["workflow-runs", workflowId],
    queryFn: async () => {
      if (await isOnline()) {
        const path = workflowId ? `/workflows/${workflowId}/runs` : "/workflows/runs";
        return api.get<WorkflowRun[]>(path);
      }
      return workflowId
        ? demoWorkflowRuns.filter(r => r.workflow_id === workflowId)
        : demoWorkflowRuns;
    },
  });
}

// ── Jobs ──────────────────────────────────────────────────────────────
export function useJobs() {
  return useQuery({
    queryKey: ["jobs"],
    queryFn: async () => {
      if (await isOnline()) return api.get<Job[]>("/jobs");
      return demoJobs;
    },
  });
}

// ── Evidence ──────────────────────────────────────────────────────────
export function useEvidence() {
  return useQuery({
    queryKey: ["evidence"],
    queryFn: async () => {
      if (await isOnline()) return api.get<EvidenceRecord[]>("/evidence");
      return demoEvidence;
    },
  });
}

// ── System Health ─────────────────────────────────────────────────────
export function useSystemHealth() {
  return useQuery({
    queryKey: ["system-health"],
    queryFn: async () => {
      if (await isOnline()) return api.get<SystemHealth>("/dashboard/health");
      return demoSystemHealth;
    },
    refetchInterval: 30_000,
  });
}
