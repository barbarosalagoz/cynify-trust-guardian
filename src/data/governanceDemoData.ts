/**
 * Demo / seed data for the Cynify AI Governance workspace.
 * In production all data comes from the backend API; this provides
 * realistic placeholder records for demo & pilot use.
 */
import type { AuditLog, SecurityIncident } from "@/types/domain";

export const demoOrganization = {
  name: "Cynify Demo Workspace",
  type: "AI Governance & Compliance",
  country: "Türkiye",
  contact: "info@cynify.io",
};

export const auditLogs: AuditLog[] = [
  { id: "AL-1042", actor_name: "Deniz Yıldırım", action: "ai_system.registered", resource_type: "ai_system", resource_id: "AIS-014", severity: "info", details: "AI system \"Support Copilot\" added to the inventory", ip_address: "88.24.10.4", timestamp: "2026-08-07T09:14:00Z" },
  { id: "AL-1041", actor_name: "Deniz Yıldırım", action: "control.evidence_attached", resource_type: "control", resource_id: "CTL-07", severity: "info", details: "Access review export attached to control CTL-07", ip_address: "88.24.10.4", timestamp: "2026-08-07T08:52:00Z" },
  { id: "AL-1040", actor_name: "Sistem", action: "workflow.run_failed", resource_type: "workflow", resource_id: "WF-003", severity: "warning", details: "Evidence collection run failed: connector timeout", timestamp: "2026-08-06T22:03:00Z" },
  { id: "AL-1039", actor_name: "Elif Şahin", action: "policy.published", resource_type: "policy", resource_id: "POL-002", severity: "info", details: "Acceptable AI Use Policy v2 published to all members", ip_address: "212.98.4.19", timestamp: "2026-08-06T15:40:00Z" },
  { id: "AL-1038", actor_name: "Elif Şahin", action: "role.granted", resource_type: "user", resource_id: "U-6", severity: "warning", details: "Admin role granted to a new workspace member", ip_address: "212.98.4.19", timestamp: "2026-08-05T11:20:00Z" },
  { id: "AL-1037", actor_name: "Sistem", action: "evidence.expired", resource_type: "evidence", resource_id: "EV-221", severity: "warning", details: "Vendor DPA evidence expired and requires renewal", timestamp: "2026-08-04T02:00:00Z" },
  { id: "AL-1036", actor_name: "Mert Kılıç", action: "finding.closed", resource_type: "finding", resource_id: "FND-018", severity: "info", details: "Finding \"Missing model change log\" closed with evidence", ip_address: "78.180.22.7", timestamp: "2026-08-03T13:05:00Z" },
  { id: "AL-1035", actor_name: "Sistem", action: "auth.failed_logins", resource_type: "auth", severity: "critical", details: "8 consecutive failed sign-in attempts from a single address", ip_address: "45.13.201.88", timestamp: "2026-08-02T04:11:00Z" },
];

export const securityIncidents: SecurityIncident[] = [
  { id: "INC-031", title: "Unapproved LLM tool used for customer data", incident_type: "Shadow AI", severity: "high", status: "investigating", reporter_name: "Elif Şahin", summary: "A team member pasted customer support transcripts into a consumer chatbot outside the approved tool list. Scope, data categories and retention are being assessed.", affected_records: 120, created_at: "2026-08-06T10:12:00Z", updated_at: "2026-08-07T08:00:00Z" },
  { id: "INC-030", title: "Vendor sub-processor change without notice", incident_type: "Third Party", severity: "medium", status: "contained", reporter_name: "Mert Kılıç", summary: "An AI vendor added a new sub-processor without the contractual notice period. Transfer mechanism and DPA addendum under review.", affected_records: 0, created_at: "2026-07-29T09:00:00Z", updated_at: "2026-08-02T16:30:00Z" },
  { id: "INC-029", title: "Model output published without human review", incident_type: "Transparency", severity: "medium", status: "resolved", reporter_name: "Deniz Yıldırım", summary: "AI-assisted content was published without the required human review step. Review gate re-enabled and the page corrected.", affected_records: 1, created_at: "2026-07-18T12:45:00Z", updated_at: "2026-07-21T09:10:00Z", resolved_at: "2026-07-21T09:10:00Z" },
  { id: "INC-028", title: "Excessive admin privileges in workspace", incident_type: "Access Control", severity: "low", status: "closed", reporter_name: "Sistem", summary: "Quarterly access review found three dormant admin accounts. Privileges reduced and separation of duties reapplied.", affected_records: 3, created_at: "2026-06-30T08:00:00Z", updated_at: "2026-07-04T10:00:00Z", resolved_at: "2026-07-04T10:00:00Z" },
];
