/**
 * React Query hooks for the Cynify governance API.
 *
 * When the backend is unreachable (e.g. preview without Docker), queries fall
 * back to local demo data. When the backend is running, all reads go through it.
 */
import { useQuery } from "@tanstack/react-query";
import { api, probeBackend } from "@/lib/api";
import {
  auditLogs as demoAuditLogs,
  securityIncidents as demoIncidents,
} from "@/data/governanceDemoData";
import type { AuditLog, SecurityIncident } from "@/types/domain";

let backendOnline: boolean | null = null;

async function isOnline(): Promise<boolean> {
  if (backendOnline === null) backendOnline = await probeBackend();
  return backendOnline;
}

export function useAuditLogs() {
  return useQuery({
    queryKey: ["audit-logs"],
    queryFn: async () => {
      if (await isOnline()) return api.get<AuditLog[]>("/audit/logs");
      return demoAuditLogs;
    },
  });
}

export function useSecurityIncidents() {
  return useQuery({
    queryKey: ["security-incidents"],
    queryFn: async () => {
      if (await isOnline()) return api.get<SecurityIncident[]>("/audit/incidents");
      return demoIncidents;
    },
  });
}
