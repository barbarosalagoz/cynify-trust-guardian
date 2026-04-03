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
