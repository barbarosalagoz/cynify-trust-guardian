/**
 * React Query hooks for the Cynify Rust automation backend.
 *
 * Production: when VITE_API_BASE_URL is configured, all queries hit the Rust API.
 * Preview:    when the backend is unreachable, falls back to demo scaffolding so
 *             the Lovable preview stays interactive — never used for real customers.
 */
import { useQuery } from "@tanstack/react-query";
import { api, probeBackend } from "@/lib/api";
import {
  demoWorkflows, demoWorkflowRuns, demoJobs, demoEvidence, demoSystemHealth,
} from "@/data/automationDemoData";
import type {
  Workflow, WorkflowRun, Job, EvidenceRecord, SystemHealth,
} from "@/types/domain";

// `true` only when the explicit env var is set — production frontends must
// always go through the Rust API and never silently render demo data.
const STRICT_BACKEND = !!import.meta.env.VITE_API_BASE_URL;

let backendOnline: boolean | null = null;
async function isOnline(): Promise<boolean> {
  if (STRICT_BACKEND) return true;
  if (backendOnline === null) backendOnline = await probeBackend();
  return backendOnline;
}

/**
 * Whether the app is currently serving demo scaffolding rather than real data.
 *
 * Derived from the same condition fetchOrDemo uses, so the banner cannot drift
 * from reality: a hardcoded "Demo Workspace" label is wrong in both directions
 * -- it would keep claiming demo in production, and it would say nothing
 * per-page while fabricated governance figures are on screen. For a firm
 * selling evidence integrity, made-up numbers have to be marked where they are
 * read.
 */
export function useIsDemoData() {
  return useQuery({
    queryKey: ["is-demo-data"],
    queryFn: async () => !(await isOnline()),
    staleTime: Infinity,
  });
}

async function fetchOrDemo<T>(path: string, demo: T): Promise<T> {
  if (await isOnline()) return api.get<T>(path);
  if (STRICT_BACKEND) {
    throw new Error(`Backend unavailable (${path}). Check the Rust API at VITE_API_BASE_URL.`);
  }
  return demo;
}

// ── Workflows ─────────────────────────────────────────────────────────
export function useWorkflows() {
  return useQuery({
    queryKey: ["workflows"],
    queryFn: () => fetchOrDemo<Workflow[]>("/workflows", demoWorkflows),
  });
}

export function useWorkflowRuns(workflowId?: string) {
  return useQuery({
    queryKey: ["workflow-runs", workflowId],
    queryFn: async () => {
      const path = workflowId ? `/workflows/${workflowId}/runs` : "/workflows/runs";
      const fallback = workflowId
        ? demoWorkflowRuns.filter(r => r.workflow_id === workflowId)
        : demoWorkflowRuns;
      return fetchOrDemo<WorkflowRun[]>(path, fallback);
    },
  });
}

// ── Jobs ──────────────────────────────────────────────────────────────
export function useJobs() {
  return useQuery({
    queryKey: ["jobs"],
    queryFn: () => fetchOrDemo<Job[]>("/jobs", demoJobs),
  });
}

// ── Evidence ──────────────────────────────────────────────────────────
export function useEvidence() {
  return useQuery({
    queryKey: ["evidence"],
    queryFn: () => fetchOrDemo<EvidenceRecord[]>("/evidence", demoEvidence),
  });
}

// ── System Health ─────────────────────────────────────────────────────
export function useSystemHealth() {
  return useQuery({
    queryKey: ["system-health"],
    queryFn: () => fetchOrDemo<SystemHealth>("/dashboard/health", demoSystemHealth),
    refetchInterval: 30_000,
  });
}
