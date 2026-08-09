/**
 * Demo data for the automation engine — used when the Rust backend is offline.
 */
import type {
  Workflow, WorkflowRun, Job, EvidenceRecord, SystemHealth,
} from "@/types/domain";

export const demoWorkflows: Workflow[] = [
  {
    id: "WF-001",
    name: "NIS2 Quarterly Compliance Check",
    description: "Automated quarterly review of all NIS2 compliance controls, evidence freshness, and policy attestations.",
    category: "nis2_compliance",
    trigger_type: "scheduled",
    status: "active",
    steps_count: 12,
    last_run_at: "2026-04-07T09:00:00Z",
    last_run_status: "completed",
    schedule: "0 9 1 */3 *",
    created_at: "2026-01-15T10:00:00Z",
    updated_at: "2026-04-07T09:45:00Z",
  },
  {
    id: "WF-002",
    name: "Incident Response Orchestration",
    description: "Triggered on security incident creation. Coordinates containment, evidence preservation, notification, and reporting steps.",
    category: "incident_response",
    trigger_type: "event",
    status: "active",
    steps_count: 8,
    last_run_at: "2026-04-05T14:22:00Z",
    last_run_status: "completed",
    created_at: "2026-02-01T08:00:00Z",
    updated_at: "2026-04-05T15:00:00Z",
  },
  {
    id: "WF-003",
    name: "Weekly Evidence Collection",
    description: "Collects configuration snapshots, access logs, and policy attestations on a weekly schedule.",
    category: "evidence_collection",
    trigger_type: "scheduled",
    status: "active",
    steps_count: 6,
    last_run_at: "2026-04-07T02:00:00Z",
    last_run_status: "completed",
    schedule: "0 2 * * 1",
    created_at: "2026-01-20T12:00:00Z",
    updated_at: "2026-04-07T02:30:00Z",
  },
  {
    id: "WF-004",
    name: "Access Review Automation",
    description: "Monthly review of user access privileges, dormant accounts, and privilege escalation detection.",
    category: "access_review",
    trigger_type: "scheduled",
    status: "active",
    steps_count: 5,
    last_run_at: "2026-04-01T06:00:00Z",
    last_run_status: "completed",
    schedule: "0 6 1 * *",
    created_at: "2026-02-10T09:00:00Z",
    updated_at: "2026-04-01T06:20:00Z",
  },
  {
    id: "WF-005",
    name: "Risk Assessment Pipeline",
    description: "Comprehensive risk assessment workflow including asset inventory, threat modeling, and control gap analysis.",
    category: "risk_assessment",
    trigger_type: "manual",
    status: "draft",
    steps_count: 10,
    created_at: "2026-03-20T14:00:00Z",
    updated_at: "2026-03-25T11:00:00Z",
  },
  {
    id: "WF-006",
    name: "Business Continuity Test",
    description: "Simulates failover scenarios and validates recovery procedures, documenting results as compliance evidence.",
    category: "continuity_test",
    trigger_type: "manual",
    status: "active",
    steps_count: 7,
    last_run_at: "2026-03-15T10:00:00Z",
    last_run_status: "failed",
    created_at: "2026-02-20T08:00:00Z",
    updated_at: "2026-03-15T11:30:00Z",
  },
];

export const demoWorkflowRuns: WorkflowRun[] = [
  {
    id: "RUN-001", workflow_id: "WF-001", workflow_name: "NIS2 Quarterly Compliance Check",
    status: "completed", triggered_by: "Scheduler", started_at: "2026-04-07T09:00:00Z",
    completed_at: "2026-04-07T09:42:00Z", duration_ms: 2520000,
    steps_total: 12, steps_completed: 12, steps_failed: 0,
  },
  {
    id: "RUN-002", workflow_id: "WF-002", workflow_name: "Incident Response Orchestration",
    status: "completed", triggered_by: "Event: INC-2026-012", started_at: "2026-04-05T14:22:00Z",
    completed_at: "2026-04-05T14:58:00Z", duration_ms: 2160000,
    steps_total: 8, steps_completed: 8, steps_failed: 0,
  },
  {
    id: "RUN-003", workflow_id: "WF-006", workflow_name: "Business Continuity Test",
    status: "failed", triggered_by: "Deniz Yıldırım", started_at: "2026-03-15T10:00:00Z",
    completed_at: "2026-03-15T11:25:00Z", duration_ms: 5100000,
    steps_total: 7, steps_completed: 5, steps_failed: 1,
    error_message: "Step 6 (Failover Validation) timed out after 600s — backup DNS resolution failed",
  },
  {
    id: "RUN-004", workflow_id: "WF-003", workflow_name: "Weekly Evidence Collection",
    status: "running", triggered_by: "Scheduler", started_at: "2026-04-09T02:00:00Z",
    steps_total: 6, steps_completed: 3, steps_failed: 0,
  },
];

export const demoJobs: Job[] = [
  { id: "JOB-001", name: "Collect NIS2 Policy Attestations", job_type: "evidence_collection", status: "completed", workflow_run_id: "RUN-001", workflow_name: "NIS2 Quarterly Compliance Check", priority: "high", attempts: 1, max_attempts: 3, started_at: "2026-04-07T09:01:00Z", completed_at: "2026-04-07T09:05:00Z", created_at: "2026-04-07T09:00:00Z" },
  { id: "JOB-002", name: "Scan Configuration Drift", job_type: "compliance_scan", status: "completed", workflow_run_id: "RUN-001", workflow_name: "NIS2 Quarterly Compliance Check", priority: "high", attempts: 1, max_attempts: 3, started_at: "2026-04-07T09:05:00Z", completed_at: "2026-04-07T09:12:00Z", created_at: "2026-04-07T09:00:00Z" },
  { id: "JOB-003", name: "Generate Compliance Report", job_type: "report_generation", status: "running", workflow_run_id: "RUN-004", workflow_name: "Weekly Evidence Collection", priority: "normal", attempts: 1, max_attempts: 3, started_at: "2026-04-09T02:15:00Z", created_at: "2026-04-09T02:00:00Z" },
  { id: "JOB-004", name: "Validate Backup DNS Resolution", job_type: "continuity_test", status: "failed", workflow_run_id: "RUN-003", workflow_name: "Business Continuity Test", priority: "high", attempts: 3, max_attempts: 3, started_at: "2026-03-15T10:45:00Z", completed_at: "2026-03-15T11:25:00Z", error_message: "Connection timeout after 600s — backup DNS at 10.0.1.53 unreachable", created_at: "2026-03-15T10:00:00Z" },
  { id: "JOB-005", name: "Export Access Review Summary", job_type: "report_generation", status: "queued", priority: "normal", attempts: 0, max_attempts: 3, scheduled_at: "2026-04-09T06:00:00Z", created_at: "2026-04-09T01:00:00Z" },
  { id: "JOB-006", name: "Retry: Certificate Expiry Check", job_type: "compliance_scan", status: "retrying", priority: "high", attempts: 2, max_attempts: 5, next_retry_at: "2026-04-09T03:30:00Z", error_message: "TLS handshake timeout on endpoint vault.internal:8200", created_at: "2026-04-09T02:00:00Z" },
  { id: "JOB-007", name: "Purge Expired Evidence Archives", job_type: "maintenance", status: "dead_letter", priority: "low", attempts: 5, max_attempts: 5, error_message: "Storage backend returned 503 — maintenance window", created_at: "2026-04-08T00:00:00Z" },
];

export const demoEvidence: EvidenceRecord[] = [
  { id: "EV-001", title: "NIS2 Policy Attestation — Q1 2026", evidence_type: "policy_document", category: "NIS2 Compliance", status: "verified", source: "Automated Collection", collected_at: "2026-04-07T09:05:00Z", verified_at: "2026-04-07T09:06:00Z", expires_at: "2026-07-07T09:06:00Z", hash: "sha256:a1b2c3d4...", size_bytes: 245760, workflow_id: "WF-001", workflow_name: "NIS2 Quarterly Compliance Check", created_at: "2026-04-07T09:05:00Z" },
  { id: "EV-002", title: "Firewall Configuration Snapshot", evidence_type: "configuration_snapshot", category: "Infrastructure Security", status: "collected", source: "Weekly Evidence Collection", collected_at: "2026-04-07T02:10:00Z", expires_at: "2026-05-07T02:10:00Z", hash: "sha256:e5f6g7h8...", size_bytes: 51200, workflow_id: "WF-003", workflow_name: "Weekly Evidence Collection", created_at: "2026-04-07T02:10:00Z" },
  { id: "EV-003", title: "Access Review Report — March 2026", evidence_type: "audit_trail", category: "Access Control", status: "verified", source: "Access Review Automation", collected_at: "2026-04-01T06:18:00Z", verified_at: "2026-04-01T06:20:00Z", expires_at: "2026-10-01T06:20:00Z", hash: "sha256:i9j0k1l2...", size_bytes: 184320, workflow_id: "WF-004", workflow_name: "Access Review Automation", created_at: "2026-04-01T06:18:00Z" },
  { id: "EV-004", title: "Incident Response Evidence Pack — INC-2026-012", evidence_type: "incident_report", category: "Incident Management", status: "verified", source: "Incident Response Orchestration", collected_at: "2026-04-05T14:55:00Z", verified_at: "2026-04-05T14:58:00Z", hash: "sha256:m3n4o5p6...", size_bytes: 327680, workflow_id: "WF-002", workflow_name: "Incident Response Orchestration", created_at: "2026-04-05T14:55:00Z" },
  { id: "EV-005", title: "SSL Certificate Inventory", evidence_type: "scan_report", category: "Infrastructure Security", status: "collecting", source: "Automated Scan", collected_at: "2026-04-09T02:20:00Z", workflow_id: "WF-003", workflow_name: "Weekly Evidence Collection", created_at: "2026-04-09T02:20:00Z" },
  { id: "EV-006", title: "Security Awareness Training Records", evidence_type: "training_record", category: "Human Security", status: "expired", source: "HR Integration", collected_at: "2025-10-15T10:00:00Z", verified_at: "2025-10-15T10:05:00Z", expires_at: "2026-04-15T10:05:00Z", hash: "sha256:q7r8s9t0...", size_bytes: 102400, created_at: "2025-10-15T10:00:00Z" },
];

export const demoSystemHealth: SystemHealth = {
  status: "healthy",
  uptime_seconds: 1_728_000,
  database: "connected",
  job_queue: { depth: 3, processing: 2, dead_letter: 1 },
  workflows: { active: 5, running: 1, failed_24h: 0 },
  evidence: { collected_30d: 24, expiring_soon: 2 },
  last_check: "2026-04-09T08:00:00Z",
};
