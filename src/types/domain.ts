// Domain types — mirrors the PostgreSQL schema managed by the Rust backend

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar_url?: string;
  created_at: string;
  last_login?: string;
}

export type UserRole =
  | "super_admin"
  | "clinic_admin"
  | "operations_manager"
  | "patient_coordinator"
  | "doctor"
  | "nurse"
  | "compliance_officer"
  | "auditor";

export interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  nationality: string;
  date_of_birth?: string;
  gender?: "male" | "female" | "other";
  journey_status: JourneyStatus;
  assigned_coordinator_id?: string;
  assigned_coordinator_name?: string;
  assigned_doctor_id?: string;
  assigned_doctor_name?: string;
  notes?: string;
  sensitivity: "standard" | "elevated" | "critical";
  created_at: string;
  updated_at: string;
}

export type JourneyStatus =
  | "inquiry"
  | "intake"
  | "documents_pending"
  | "consultation_scheduled"
  | "treatment_planned"
  | "arrived"
  | "in_treatment"
  | "post_treatment"
  | "completed"
  | "archived";

export const journeyStatusLabels: Record<JourneyStatus, string> = {
  inquiry: "Inquiry",
  intake: "Intake",
  documents_pending: "Documents Pending",
  consultation_scheduled: "Consultation Scheduled",
  treatment_planned: "Treatment Planned",
  arrived: "Arrived",
  in_treatment: "In Treatment",
  post_treatment: "Post-Treatment",
  completed: "Completed",
  archived: "Archived",
};

export interface Appointment {
  id: string;
  patient_id: string;
  patient_name: string;
  treatment_id?: string;
  treatment_name?: string;
  assigned_doctor_id?: string;
  assigned_doctor_name?: string;
  scheduled_at: string;
  duration_minutes: number;
  status: AppointmentStatus;
  location?: string;
  notes?: string;
  created_at: string;
}

export type AppointmentStatus =
  | "scheduled"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";

export interface Treatment {
  id: string;
  name: string;
  category: string;
  description?: string;
  duration_estimate?: string;
  base_price?: number;
  currency?: string;
  status: "active" | "inactive" | "draft";
  created_at: string;
}

export interface Payment {
  id: string;
  patient_id: string;
  patient_name: string;
  treatment_name?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  reference_id?: string;
  method?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded" | "partially_paid";

export interface AuditLog {
  id: string;
  actor_id?: string;
  actor_name: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  severity: "info" | "warning" | "critical";
  details?: string;
  ip_address?: string;
  timestamp: string;
}

export interface SecurityIncident {
  id: string;
  title: string;
  incident_type: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "open" | "investigating" | "contained" | "resolved" | "closed";
  reporter_name: string;
  summary: string;
  affected_records?: number;
  created_at: string;
  updated_at: string;
  resolved_at?: string;
}

// ── Automation & Compliance Engine ──────────────────────────────────

export type WorkflowStatus = "draft" | "active" | "paused" | "archived";
export type WorkflowRunStatus = "pending" | "running" | "completed" | "failed" | "cancelled";
export type WorkflowStepStatus = "pending" | "running" | "completed" | "failed" | "skipped";
export type JobStatus = "queued" | "running" | "completed" | "failed" | "retrying" | "cancelled" | "dead_letter";
export type EvidenceStatus = "collecting" | "collected" | "verified" | "expired" | "failed";

export interface Workflow {
  id: string;
  name: string;
  description?: string;
  category: WorkflowCategory;
  trigger_type: "manual" | "scheduled" | "event";
  status: WorkflowStatus;
  steps_count: number;
  last_run_at?: string;
  last_run_status?: WorkflowRunStatus;
  schedule?: string;
  created_at: string;
  updated_at: string;
}

export type WorkflowCategory =
  | "nis2_compliance"
  | "incident_response"
  | "evidence_collection"
  | "risk_assessment"
  | "access_review"
  | "vulnerability_scan"
  | "policy_enforcement"
  | "continuity_test"
  | "custom";

export const workflowCategoryLabels: Record<WorkflowCategory, string> = {
  nis2_compliance: "NIS2 Compliance",
  incident_response: "Incident Response",
  evidence_collection: "Evidence Collection",
  risk_assessment: "Risk Assessment",
  access_review: "Access Review",
  vulnerability_scan: "Vulnerability Scan",
  policy_enforcement: "Policy Enforcement",
  continuity_test: "Continuity Test",
  custom: "Custom",
};

export interface WorkflowRun {
  id: string;
  workflow_id: string;
  workflow_name: string;
  status: WorkflowRunStatus;
  triggered_by: string;
  started_at: string;
  completed_at?: string;
  duration_ms?: number;
  steps_total: number;
  steps_completed: number;
  steps_failed: number;
  error_message?: string;
}

export interface WorkflowStep {
  id: string;
  run_id: string;
  name: string;
  order: number;
  status: WorkflowStepStatus;
  started_at?: string;
  completed_at?: string;
  duration_ms?: number;
  output?: string;
  error_message?: string;
}

export interface Job {
  id: string;
  name: string;
  job_type: string;
  status: JobStatus;
  workflow_run_id?: string;
  workflow_name?: string;
  priority: "low" | "normal" | "high" | "critical";
  attempts: number;
  max_attempts: number;
  scheduled_at?: string;
  started_at?: string;
  completed_at?: string;
  next_retry_at?: string;
  error_message?: string;
  created_at: string;
}

export interface EvidenceRecord {
  id: string;
  title: string;
  evidence_type: EvidenceType;
  category: string;
  status: EvidenceStatus;
  source: string;
  collected_at: string;
  verified_at?: string;
  expires_at?: string;
  hash?: string;
  size_bytes?: number;
  workflow_id?: string;
  workflow_name?: string;
  created_at: string;
}

export type EvidenceType =
  | "policy_document"
  | "configuration_snapshot"
  | "access_log"
  | "scan_report"
  | "training_record"
  | "incident_report"
  | "risk_assessment"
  | "audit_trail"
  | "compliance_certificate"
  | "screenshot"
  | "custom";

export interface SystemHealth {
  status: "healthy" | "degraded" | "unhealthy";
  uptime_seconds: number;
  database: "connected" | "disconnected";
  job_queue: { depth: number; processing: number; dead_letter: number };
  workflows: { active: number; running: number; failed_24h: number };
  evidence: { collected_30d: number; expiring_soon: number };
  last_check: string;
}
