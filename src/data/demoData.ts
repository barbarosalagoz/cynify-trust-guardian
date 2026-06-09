/**
 * Demo / seed data for the Cynify frontend.
 * In production, all data comes from the PostgreSQL backend via API.
 * This file provides realistic placeholder data for demo & pilot use.
 */

import type {
  Patient, Appointment, Treatment, Payment, AuditLog, SecurityIncident,
  PatientDocument, ConsentRecord, DemoRole,
} from "@/types/domain";

// ─── Company (demo) ────────────────────────────────────────
export const demoCompany = {
  name: "MediTrust Global Health",
  type: "Health Tourism & Medical Assistance",
  country: "Türkiye",
  contact: "hello@meditrust-global.health",
};

// ─── Roles / Team (demo) ───────────────────────────────────
export const demoTeam: {
  id: string; name: string; email: string; role: DemoRole; status: "active" | "invited" | "suspended";
}[] = [
  { id: "U-1", name: "Mehmet Aydın", email: "mehmet@meditrust-global.health", role: "super_admin", status: "active" },
  { id: "U-2", name: "Dr. Ayşe Kaya", email: "ayse@meditrust-global.health", role: "company_admin", status: "active" },
  { id: "U-3", name: "Elif Demir", email: "elif@meditrust-global.health", role: "case_manager", status: "active" },
  { id: "U-4", name: "Selin Arslan", email: "selin@meditrust-global.health", role: "case_manager", status: "active" },
  { id: "U-5", name: "Dr. Ali Demir", email: "ali.demir@partner-hospital.com", role: "doctor", status: "active" },
  { id: "U-6", name: "Dr. Mehmet Yılmaz", email: "mehmet.yilmaz@partner-hospital.com", role: "doctor", status: "active" },
  { id: "U-7", name: "Acıbadem Maslak Hospital", email: "ops@acibadem-partner.com", role: "hospital_partner", status: "active" },
  { id: "U-8", name: "Liv Hospital Ulus", email: "ops@liv-partner.com", role: "hospital_partner", status: "active" },
  { id: "U-9", name: "Hannah Weber (DE/EN)", email: "hannah@meditrust-global.health", role: "translator", status: "active" },
  { id: "U-10", name: "Sara Özkan", email: "sara.auditor@external-audit.com", role: "auditor", status: "active" },
];

// ─── Patients ──────────────────────────────────────────────
export const patients: Patient[] = [
  { id: "P-4821", first_name: "Hans", last_name: "Müller", email: "hans.mueller@example.de", phone: "+49 170 1234567", nationality: "Germany", date_of_birth: "1978-04-12", gender: "male", journey_status: "in_treatment", assigned_coordinator_name: "Elif Demir", assigned_case_manager_name: "Elif Demir", assigned_doctor_name: "Dr. Ayşe Kaya", partner_hospital_name: "Acıbadem Maslak Hospital", preferred_language: "German", treatment_interest: "Full-Arch Dental Implants", medical_notes: "Mild hypertension, controlled with medication. No known allergies.", sensitivity: "standard", created_at: "2025-02-15T10:00:00Z", updated_at: "2025-03-26T14:30:00Z" },
  { id: "P-4820", first_name: "Sophie", last_name: "Laurent", email: "sophie.laurent@example.fr", phone: "+33 6 12 34 56 78", nationality: "France", date_of_birth: "1985-09-22", gender: "female", journey_status: "post_treatment", assigned_coordinator_name: "Elif Demir", assigned_case_manager_name: "Elif Demir", assigned_doctor_name: "Dr. Selin Arslan", partner_hospital_name: "Liv Hospital Ulus", preferred_language: "French", treatment_interest: "Porcelain Veneers (16 units)", medical_notes: "No chronic conditions. Vegetarian diet noted.", sensitivity: "standard", created_at: "2025-03-01T09:00:00Z", updated_at: "2025-03-27T11:00:00Z" },
  { id: "P-4819", first_name: "James", last_name: "Williams", email: "j.williams@example.co.uk", phone: "+44 7700 900123", nationality: "United Kingdom", date_of_birth: "1982-01-30", gender: "male", journey_status: "treatment_planned", assigned_case_manager_name: "Selin Arslan", assigned_doctor_name: "Dr. Ali Demir", partner_hospital_name: "Acıbadem Maslak Hospital", preferred_language: "English", treatment_interest: "FUE Hair Transplant (4,500 grafts)", medical_notes: "On low-dose aspirin. To be stopped 7 days pre-op.", sensitivity: "standard", created_at: "2025-03-20T08:00:00Z", updated_at: "2025-03-27T16:45:00Z" },
  { id: "P-4818", first_name: "Maria", last_name: "García", email: "maria.garcia@example.es", phone: "+34 600 123 456", nationality: "Spain", date_of_birth: "1990-07-04", gender: "female", journey_status: "documents_pending", assigned_coordinator_name: "Elif Demir", assigned_case_manager_name: "Elif Demir", preferred_language: "Spanish", treatment_interest: "Rhinoplasty", medical_notes: "Previous septoplasty 2018. Awaiting recent ENT report.", sensitivity: "elevated", created_at: "2025-03-25T07:00:00Z", updated_at: "2025-03-27T08:30:00Z" },
  { id: "P-4817", first_name: "Ahmed", last_name: "Al-Rashid", email: "ahmed.alrashid@example.ae", phone: "+971 50 123 4567", nationality: "UAE", date_of_birth: "1972-11-15", gender: "male", journey_status: "completed", assigned_case_manager_name: "Selin Arslan", assigned_doctor_name: "Dr. Ayşe Kaya", partner_hospital_name: "Acıbadem Maslak Hospital", preferred_language: "Arabic", treatment_interest: "Full Mouth Rehabilitation", medical_notes: "Type 2 diabetes (HbA1c 6.4). Follow-up scheduled.", sensitivity: "standard", created_at: "2024-12-10T10:00:00Z", updated_at: "2025-02-28T12:00:00Z" },
  { id: "P-4816", first_name: "Elena", last_name: "Petrova", email: "e.petrova@example.ru", phone: "+7 912 345 67 89", nationality: "Russia", date_of_birth: "1995-05-18", gender: "female", journey_status: "inquiry", assigned_case_manager_name: "Elif Demir", preferred_language: "Russian", treatment_interest: "Zirconia Crowns (6 units)", medical_notes: "—", sensitivity: "standard", created_at: "2025-03-28T06:00:00Z", updated_at: "2025-03-28T06:00:00Z" },
  { id: "P-4815", first_name: "Yuki", last_name: "Tanaka", email: "y.tanaka@example.jp", phone: "+81 90-1234-5678", nationality: "Japan", date_of_birth: "1988-02-09", gender: "female", journey_status: "consultation_scheduled", assigned_case_manager_name: "Selin Arslan", assigned_doctor_name: "Dr. Mehmet Yılmaz", partner_hospital_name: "Liv Hospital Ulus", preferred_language: "Japanese / English", treatment_interest: "Smile Design Consultation", medical_notes: "No medical issues reported.", sensitivity: "standard", created_at: "2025-03-22T09:00:00Z", updated_at: "2025-03-26T10:00:00Z" },
  { id: "P-4814", first_name: "Oliver", last_name: "Smith", email: "oliver.smith@example.com.au", phone: "+61 412 345 678", nationality: "Australia", date_of_birth: "1969-08-25", gender: "male", journey_status: "arrived", assigned_coordinator_name: "Elif Demir", assigned_case_manager_name: "Elif Demir", assigned_doctor_name: "Dr. Ayşe Kaya", partner_hospital_name: "Acıbadem Maslak Hospital", preferred_language: "English", treatment_interest: "Full-Arch Dental Implants", medical_notes: "Heart stent 2021, cleared by cardiologist for dental surgery.", sensitivity: "elevated", created_at: "2025-03-10T08:00:00Z", updated_at: "2025-03-27T07:00:00Z" },
];

// ─── Treatments ────────────────────────────────────────────
export const treatments: Treatment[] = [
  { id: "TRT-001", name: "Dental Implants (Full Arch)", category: "Dental", description: "Full arch implant restoration with zirconia prosthetics", duration_estimate: "3–5 days", base_price: 8500, currency: "EUR", status: "active", created_at: "2024-01-01T00:00:00Z" },
  { id: "TRT-002", name: "Dental Veneers (per unit)", category: "Dental", description: "E-max porcelain veneer per tooth", duration_estimate: "2–3 days", base_price: 350, currency: "EUR", status: "active", created_at: "2024-01-01T00:00:00Z" },
  { id: "TRT-003", name: "FUE Hair Transplant", category: "Hair Restoration", description: "Follicular unit extraction, up to 5000 grafts", duration_estimate: "1–2 days", base_price: 3200, currency: "EUR", status: "active", created_at: "2024-01-01T00:00:00Z" },
  { id: "TRT-004", name: "Rhinoplasty", category: "Plastic Surgery", description: "Cosmetic nose reshaping procedure", duration_estimate: "1 day + recovery", base_price: 4500, currency: "EUR", status: "active", created_at: "2024-01-01T00:00:00Z" },
  { id: "TRT-005", name: "Dental Crowns (per unit)", category: "Dental", description: "Zirconia dental crown per tooth", duration_estimate: "2–3 days", base_price: 280, currency: "EUR", status: "active", created_at: "2024-01-01T00:00:00Z" },
  { id: "TRT-006", name: "Full Mouth Rehabilitation", category: "Dental", description: "Comprehensive dental restoration including implants, crowns, and bridges", duration_estimate: "7–10 days", base_price: 15000, currency: "EUR", status: "active", created_at: "2024-01-01T00:00:00Z" },
  { id: "TRT-007", name: "Teeth Whitening", category: "Dental", description: "Professional laser whitening treatment", duration_estimate: "1 hour", base_price: 250, currency: "EUR", status: "active", created_at: "2024-06-01T00:00:00Z" },
  { id: "TRT-008", name: "Breast Augmentation", category: "Plastic Surgery", description: "Silicone implant breast augmentation", duration_estimate: "1 day + recovery", base_price: 5500, currency: "EUR", status: "draft", created_at: "2025-03-01T00:00:00Z" },
];

// ─── Appointments ──────────────────────────────────────────
export const appointments: Appointment[] = [
  { id: "APT-3001", patient_id: "P-4821", patient_name: "Hans Müller", treatment_id: "TRT-001", treatment_name: "Dental Implants (Full Arch)", assigned_doctor_name: "Dr. Ayşe Kaya", scheduled_at: "2025-03-28T09:00:00Z", duration_minutes: 180, status: "confirmed", location: "Op Room 2", created_at: "2025-03-20T10:00:00Z" },
  { id: "APT-3002", patient_id: "P-4820", patient_name: "Sophie Laurent", treatment_name: "Post-Op Follow-Up", assigned_doctor_name: "Dr. Selin Arslan", scheduled_at: "2025-03-29T11:00:00Z", duration_minutes: 30, status: "scheduled", location: "Consultation Room A", created_at: "2025-03-27T11:00:00Z" },
  { id: "APT-3003", patient_id: "P-4819", patient_name: "James Williams", treatment_id: "TRT-003", treatment_name: "FUE Hair Transplant", assigned_doctor_name: "Dr. Ali Demir", scheduled_at: "2025-04-02T08:00:00Z", duration_minutes: 480, status: "scheduled", location: "Op Room 1", created_at: "2025-03-27T16:45:00Z" },
  { id: "APT-3004", patient_id: "P-4815", patient_name: "Yuki Tanaka", treatment_name: "Initial Consultation", assigned_doctor_name: "Dr. Mehmet Yılmaz", scheduled_at: "2025-03-30T14:00:00Z", duration_minutes: 45, status: "scheduled", location: "Consultation Room B", created_at: "2025-03-26T10:00:00Z" },
  { id: "APT-3005", patient_id: "P-4814", patient_name: "Oliver Smith", treatment_id: "TRT-001", treatment_name: "Dental Implants (Full Arch)", assigned_doctor_name: "Dr. Ayşe Kaya", scheduled_at: "2025-03-27T10:00:00Z", duration_minutes: 180, status: "in_progress", location: "Op Room 2", created_at: "2025-03-15T08:00:00Z" },
  { id: "APT-3006", patient_id: "P-4817", patient_name: "Ahmed Al-Rashid", treatment_name: "Final Review", assigned_doctor_name: "Dr. Ayşe Kaya", scheduled_at: "2025-02-28T09:00:00Z", duration_minutes: 30, status: "completed", location: "Consultation Room A", created_at: "2025-02-20T10:00:00Z" },
];

// ─── Payments ──────────────────────────────────────────────
export const payments: Payment[] = [
  { id: "PAY-7001", patient_id: "P-4821", patient_name: "Hans Müller", treatment_name: "Dental Implants (Full Arch)", amount: 8500, currency: "EUR", status: "paid", reference_id: "INV-8830", method: "Bank Transfer", created_at: "2025-03-20T10:00:00Z", updated_at: "2025-03-22T14:00:00Z" },
  { id: "PAY-7002", patient_id: "P-4820", patient_name: "Sophie Laurent", treatment_name: "Dental Veneers (16 units)", amount: 5600, currency: "EUR", status: "paid", reference_id: "INV-8829", method: "Credit Card", created_at: "2025-03-05T09:00:00Z", updated_at: "2025-03-05T09:30:00Z" },
  { id: "PAY-7003", patient_id: "P-4819", patient_name: "James Williams", treatment_name: "FUE Hair Transplant", amount: 3200, currency: "EUR", status: "pending", reference_id: "INV-8831", created_at: "2025-03-27T16:45:00Z", updated_at: "2025-03-27T16:45:00Z" },
  { id: "PAY-7004", patient_id: "P-4818", patient_name: "Maria García", treatment_name: "Rhinoplasty", amount: 4500, currency: "EUR", status: "pending", reference_id: "INV-8832", created_at: "2025-03-27T08:30:00Z", updated_at: "2025-03-27T08:30:00Z" },
  { id: "PAY-7005", patient_id: "P-4817", patient_name: "Ahmed Al-Rashid", treatment_name: "Full Mouth Rehabilitation", amount: 15000, currency: "EUR", status: "paid", reference_id: "INV-8821", method: "Bank Transfer", created_at: "2024-12-15T10:00:00Z", updated_at: "2025-01-10T12:00:00Z" },
  { id: "PAY-7006", patient_id: "P-4814", patient_name: "Oliver Smith", treatment_name: "Dental Implants (Full Arch)", amount: 8500, currency: "EUR", status: "partially_paid", reference_id: "INV-8833", method: "Bank Transfer", notes: "50% deposit received", created_at: "2025-03-12T08:00:00Z", updated_at: "2025-03-12T14:00:00Z" },
  { id: "PAY-7007", patient_id: "P-4816", patient_name: "Elena Petrova", treatment_name: "Dental Crowns", amount: 1680, currency: "EUR", status: "failed", reference_id: "INV-8834", method: "Credit Card", notes: "Card declined — awaiting retry", created_at: "2025-03-28T06:00:00Z", updated_at: "2025-03-28T06:15:00Z" },
];

// ─── Audit Logs ────────────────────────────────────────────
export const auditLogs: AuditLog[] = [
  { id: "AL-9001", actor_name: "Dr. Ayşe Kaya", action: "patient.status_updated", resource_type: "patient", resource_id: "P-4821", severity: "info", details: "Journey status changed to in_treatment", timestamp: "2025-03-26T14:30:00Z" },
  { id: "AL-9002", actor_name: "Dr. Ayşe Kaya", action: "document.uploaded", resource_type: "document", resource_id: "DOC-1201", severity: "info", details: "Post-op X-Ray uploaded for patient P-4821", timestamp: "2025-03-26T14:15:00Z" },
  { id: "AL-9003", actor_name: "System", action: "consent.collected", resource_type: "consent", resource_id: "CON-4819", severity: "info", details: "GDPR Data Processing consent collected from patient P-4819", timestamp: "2025-03-26T13:28:00Z" },
  { id: "AL-9004", actor_name: "Elif Demir", action: "patient.created", resource_type: "patient", resource_id: "P-4818", severity: "info", details: "New patient Maria García registered via intake form", timestamp: "2025-03-25T07:00:00Z" },
  { id: "AL-9005", actor_name: "Admin", action: "incident.created", resource_type: "incident", resource_id: "INC-0042", severity: "warning", details: "Security incident reported: Document sent to wrong email address", timestamp: "2025-03-27T08:00:00Z" },
  { id: "AL-9006", actor_name: "System", action: "auth.login_failed", resource_type: "auth", severity: "warning", details: "Failed login attempt for user admin@clinic.com from IP 185.42.xx.xx", ip_address: "185.42.xx.xx", timestamp: "2025-03-27T03:12:00Z" },
  { id: "AL-9007", actor_name: "Dr. Ayşe Kaya", action: "auth.login", resource_type: "auth", severity: "info", details: "Successful login", ip_address: "88.240.xx.xx", timestamp: "2025-03-27T08:45:00Z" },
  { id: "AL-9008", actor_name: "Sara Özkan", action: "settings.rbac_updated", resource_type: "settings", severity: "warning", details: "Role updated for user U-6 from invited to auditor", timestamp: "2025-03-26T16:00:00Z" },
  { id: "AL-9009", actor_name: "System", action: "payment.received", resource_type: "payment", resource_id: "PAY-7001", severity: "info", details: "Payment of €8,500 received for patient P-4821", timestamp: "2025-03-22T14:00:00Z" },
  { id: "AL-9010", actor_name: "System", action: "retention.warning", resource_type: "document", severity: "warning", details: "8 documents approaching retention expiry within 30 days", timestamp: "2025-03-27T00:00:00Z" },
  { id: "AL-9011", actor_name: "Elif Demir", action: "document.access_granted", resource_type: "document", resource_id: "DOC-1190", severity: "info", details: "Cardiology clearance shared with Acıbadem Maslak Hospital (time-bound, 14 days)", timestamp: "2025-03-27T09:15:00Z" },
  { id: "AL-9012", actor_name: "Dr. Ali Demir", action: "document.viewed", resource_type: "document", resource_id: "DOC-1197", severity: "info", details: "Viewed pre-op blood panel for patient P-4819", timestamp: "2025-03-27T09:48:00Z" },
  { id: "AL-9013", actor_name: "Elif Demir", action: "document.access_revoked", resource_type: "document", resource_id: "DOC-1193", severity: "info", details: "Revoked Acıbadem Maslak Hospital access to discharge report DOC-1193 (case closed)", timestamp: "2025-03-27T11:02:00Z" },
  { id: "AL-9014", actor_name: "Oliver Smith (Patient)", action: "consent.updated", resource_type: "consent", resource_id: "CON-5023", severity: "warning", details: "International transfer consent revoked by patient via email", timestamp: "2025-03-27T12:20:00Z" },
  { id: "AL-9015", actor_name: "Elif Demir", action: "patient.created", resource_type: "patient", resource_id: "P-4816", severity: "info", details: "New patient Elena Petrova registered via web inquiry", timestamp: "2025-03-28T06:00:00Z" },
  { id: "AL-9016", actor_name: "Hannah Weber", action: "document.viewed", resource_type: "document", resource_id: "DOC-1191", severity: "info", details: "Translator opened intraoral photos for patient P-4815 (JP→EN)", timestamp: "2025-03-27T15:30:00Z" },
  { id: "AL-9017", actor_name: "Sara Özkan", action: "report.exported", resource_type: "report", severity: "info", details: "Auditor exported monthly patient data trust summary (March 2025)", timestamp: "2025-03-28T08:00:00Z" },
];

// ─── Security Incidents ────────────────────────────────────
export const securityIncidents: SecurityIncident[] = [
  { id: "INC-0042", title: "Document sent to wrong email address", incident_type: "Data Leak", severity: "high", status: "investigating", reporter_name: "Elif Demir", summary: "A post-op report for patient P-4821 was accidentally emailed to an incorrect recipient. The email was recalled within 12 minutes. The recipient has been contacted and confirmed deletion.", affected_records: 1, created_at: "2025-03-27T08:00:00Z", updated_at: "2025-03-27T10:30:00Z" },
  { id: "INC-0041", title: "Unauthorized folder access attempt", incident_type: "Access Violation", severity: "medium", status: "contained", reporter_name: "System", summary: "An authenticated user (role: nurse) attempted to access the financial reports folder, which is restricted to admin and compliance roles. Access was denied by RBAC. No data was exposed.", affected_records: 0, created_at: "2025-03-25T14:22:00Z", updated_at: "2025-03-25T16:00:00Z" },
  { id: "INC-0040", title: "Expired retention — documents not deleted on schedule", incident_type: "Policy Violation", severity: "low", status: "resolved", reporter_name: "Sara Özkan", summary: "A batch of 15 documents past their retention date were not automatically deleted due to a cron job misconfiguration. The issue was resolved and documents were securely deleted.", affected_records: 15, created_at: "2025-03-20T09:00:00Z", updated_at: "2025-03-21T11:00:00Z", resolved_at: "2025-03-21T11:00:00Z" },
];

// ─── Dashboard aggregates ──────────────────────────────────
export const dashboardStats = {
  totalPatients: patients.length,
  activeJourneys: patients.filter(p => !["completed", "archived", "inquiry"].includes(p.journey_status)).length,
  upcomingAppointments: appointments.filter(a => ["scheduled", "confirmed"].includes(a.status)).length,
  pendingPayments: payments.filter(p => p.status === "pending").length,
  openIncidents: securityIncidents.filter(i => i.status !== "resolved" && i.status !== "closed").length,
  recentAuditEvents: auditLogs.length,
  documentsAwaitingReview: 14,
  retentionAlerts: 8,
};

export const recentActivity = [
  { id: 1, action: "Status updated", subject: "Hans Müller — now In Treatment", actor: "Dr. Ayşe Kaya", time: "5 min ago", type: "status" as const },
  { id: 2, action: "Document uploaded", subject: "Post-op X-Ray — Hans Müller", actor: "Dr. Ayşe Kaya", time: "12 min ago", type: "document" as const },
  { id: 3, action: "Consent collected", subject: "GDPR Processing — James Williams", actor: "System", time: "28 min ago", type: "consent" as const },
  { id: 4, action: "New patient registered", subject: "Maria García — Rhinoplasty inquiry", actor: "Elif Demir", time: "1 hour ago", type: "patient" as const },
  { id: 5, action: "Incident reported", subject: "INC-0042 — Document mis-delivery", actor: "Elif Demir", time: "2 hours ago", type: "incident" as const },
  { id: 6, action: "Payment received", subject: "€8,500 — Hans Müller", actor: "System", time: "6 hours ago", type: "payment" as const },
];

// ─── Patient Documents ─────────────────────────────────────
export const patientDocuments: PatientDocument[] = [
  { id: "DOC-1201", patient_id: "P-4821", patient_name: "Hans Müller", category: "imaging", title: "Post-op X-Ray (panoramic)", uploaded_by: "Dr. Ayşe Kaya", uploaded_at: "2025-03-26T14:15:00Z", size_bytes: 2_840_000, mime_type: "image/jpeg", status: "approved", allowed_roles: ["company_admin", "doctor", "hospital_partner", "auditor"], source: "in_clinic" },
  { id: "DOC-1200", patient_id: "P-4821", patient_name: "Hans Müller", category: "medical_report", title: "Pre-treatment medical assessment", uploaded_by: "Elif Demir", uploaded_at: "2025-02-18T10:20:00Z", size_bytes: 612_000, mime_type: "application/pdf", status: "approved", allowed_roles: ["company_admin", "case_manager", "doctor", "hospital_partner", "translator", "auditor"], source: "secure_link" },
  { id: "DOC-1199", patient_id: "P-4821", patient_name: "Hans Müller", category: "passport_id", title: "Passport — Hans Müller", uploaded_by: "Hans Müller (Patient)", uploaded_at: "2025-02-15T11:00:00Z", size_bytes: 1_100_000, mime_type: "image/jpeg", status: "approved", allowed_roles: ["company_admin", "case_manager", "auditor"], source: "secure_link" },
  { id: "DOC-1198", patient_id: "P-4820", patient_name: "Sophie Laurent", category: "epikriz", title: "Discharge report — Veneers", uploaded_by: "Dr. Selin Arslan", uploaded_at: "2025-03-22T16:00:00Z", size_bytes: 480_000, mime_type: "application/pdf", status: "approved", allowed_roles: ["company_admin", "case_manager", "doctor", "auditor"], source: "in_clinic" },
  { id: "DOC-1197", patient_id: "P-4819", patient_name: "James Williams", category: "lab_results", title: "Blood panel — pre-op", uploaded_by: "Lab partner", uploaded_at: "2025-03-26T09:00:00Z", size_bytes: 320_000, mime_type: "application/pdf", status: "pending_review", allowed_roles: ["company_admin", "case_manager", "doctor", "auditor"], source: "email_intake" },
  { id: "DOC-1196", patient_id: "P-4819", patient_name: "James Williams", category: "passport_id", title: "Passport — James Williams", uploaded_by: "James Williams (Patient)", uploaded_at: "2025-03-20T08:30:00Z", size_bytes: 980_000, mime_type: "image/jpeg", status: "approved", allowed_roles: ["company_admin", "case_manager", "auditor"], source: "secure_link" },
  { id: "DOC-1195", patient_id: "P-4818", patient_name: "Maria García", category: "medical_report", title: "ENT follow-up report (awaiting upload)", uploaded_by: "—", uploaded_at: "2025-03-27T08:30:00Z", size_bytes: 0, status: "pending_review", allowed_roles: ["company_admin", "case_manager", "doctor", "auditor"], source: "portal_upload", notes: "Patient requested to upload before consultation." },
  { id: "DOC-1194", patient_id: "P-4818", patient_name: "Maria García", category: "passport_id", title: "ID — Maria García", uploaded_by: "Maria García (Patient)", uploaded_at: "2025-03-25T07:20:00Z", size_bytes: 1_240_000, mime_type: "image/jpeg", status: "pending_review", allowed_roles: ["company_admin", "case_manager", "auditor"], source: "secure_link" },
  { id: "DOC-1193", patient_id: "P-4817", patient_name: "Ahmed Al-Rashid", category: "epikriz", title: "Full discharge — Full Mouth Rehab", uploaded_by: "Dr. Ayşe Kaya", uploaded_at: "2025-02-28T12:00:00Z", size_bytes: 720_000, mime_type: "application/pdf", status: "approved", allowed_roles: ["company_admin", "case_manager", "doctor", "hospital_partner", "auditor"], source: "in_clinic" },
  { id: "DOC-1192", patient_id: "P-4817", patient_name: "Ahmed Al-Rashid", category: "insurance_payment", title: "Insurance authorization letter", uploaded_by: "Insurance partner", uploaded_at: "2024-12-12T10:00:00Z", size_bytes: 410_000, mime_type: "application/pdf", status: "approved", allowed_roles: ["company_admin", "case_manager", "auditor"], source: "email_intake" },
  { id: "DOC-1191", patient_id: "P-4815", patient_name: "Yuki Tanaka", category: "imaging", title: "Intraoral photos (8)", uploaded_by: "Yuki Tanaka (Patient)", uploaded_at: "2025-03-24T03:10:00Z", size_bytes: 4_120_000, mime_type: "image/jpeg", status: "approved", allowed_roles: ["company_admin", "case_manager", "doctor", "translator", "auditor"], source: "secure_link" },
  { id: "DOC-1190", patient_id: "P-4814", patient_name: "Oliver Smith", category: "medical_report", title: "Cardiology clearance letter", uploaded_by: "Cardiology partner", uploaded_at: "2025-03-12T09:00:00Z", size_bytes: 280_000, mime_type: "application/pdf", status: "approved", allowed_roles: ["company_admin", "case_manager", "doctor", "hospital_partner", "auditor"], source: "email_intake" },
  { id: "DOC-1189", patient_id: "P-4814", patient_name: "Oliver Smith", category: "consent_form", title: "Signed surgical consent form", uploaded_by: "Elif Demir", uploaded_at: "2025-03-26T17:00:00Z", size_bytes: 180_000, mime_type: "application/pdf", status: "pending_review", allowed_roles: ["company_admin", "case_manager", "doctor", "auditor"], source: "in_clinic" },
];

// ─── Consents ──────────────────────────────────────────────
export const consents: ConsentRecord[] = [
  { id: "CON-5001", patient_id: "P-4821", patient_name: "Hans Müller", type: "kvkk_gdpr_notice", status: "acknowledged", version: "v2.1", source: "web_form", collected_at: "2025-02-15T10:05:00Z" },
  { id: "CON-5002", patient_id: "P-4821", patient_name: "Hans Müller", type: "medical_data_processing", status: "granted", version: "v1.4", source: "secure_link", collected_at: "2025-02-15T10:08:00Z" },
  { id: "CON-5003", patient_id: "P-4821", patient_name: "Hans Müller", type: "international_transfer", status: "granted", version: "v1.2", source: "secure_link", collected_at: "2025-02-15T10:09:00Z" },
  { id: "CON-5004", patient_id: "P-4820", patient_name: "Sophie Laurent", type: "kvkk_gdpr_notice", status: "acknowledged", version: "v2.1", source: "web_form", collected_at: "2025-03-01T09:02:00Z" },
  { id: "CON-5005", patient_id: "P-4820", patient_name: "Sophie Laurent", type: "explicit_consent", status: "granted", version: "v1.4", source: "in_person", collected_at: "2025-03-03T11:00:00Z" },
  { id: "CON-5006", patient_id: "P-4820", patient_name: "Sophie Laurent", type: "medical_data_processing", status: "granted", version: "v1.4", source: "in_person", collected_at: "2025-03-03T11:00:00Z" },
  { id: "CON-5007", patient_id: "P-4819", patient_name: "James Williams", type: "kvkk_gdpr_notice", status: "acknowledged", version: "v2.1", source: "web_form", collected_at: "2025-03-20T08:10:00Z" },
  { id: "CON-5008", patient_id: "P-4819", patient_name: "James Williams", type: "medical_data_processing", status: "granted", version: "v1.4", source: "portal", collected_at: "2025-03-26T13:28:00Z" },
  { id: "CON-5009", patient_id: "P-4819", patient_name: "James Williams", type: "international_transfer", status: "pending", version: "v1.2", source: "portal" },
  { id: "CON-5010", patient_id: "P-4818", patient_name: "Maria García", type: "kvkk_gdpr_notice", status: "acknowledged", version: "v2.1", source: "web_form", collected_at: "2025-03-25T07:05:00Z" },
  { id: "CON-5011", patient_id: "P-4818", patient_name: "Maria García", type: "explicit_consent", status: "pending", version: "v1.4", source: "portal", notes: "Awaiting patient response before consultation." },
  { id: "CON-5012", patient_id: "P-4818", patient_name: "Maria García", type: "medical_data_processing", status: "pending", version: "v1.4", source: "portal" },
  { id: "CON-5013", patient_id: "P-4817", patient_name: "Ahmed Al-Rashid", type: "kvkk_gdpr_notice", status: "acknowledged", version: "v2.0", source: "in_person", collected_at: "2024-12-10T10:30:00Z" },
  { id: "CON-5014", patient_id: "P-4817", patient_name: "Ahmed Al-Rashid", type: "explicit_consent", status: "granted", version: "v1.3", source: "in_person", collected_at: "2024-12-15T09:00:00Z" },
  { id: "CON-5015", patient_id: "P-4817", patient_name: "Ahmed Al-Rashid", type: "medical_data_processing", status: "granted", version: "v1.3", source: "in_person", collected_at: "2024-12-15T09:00:00Z" },
  { id: "CON-5016", patient_id: "P-4817", patient_name: "Ahmed Al-Rashid", type: "international_transfer", status: "granted", version: "v1.1", source: "in_person", collected_at: "2024-12-15T09:00:00Z" },
  { id: "CON-5017", patient_id: "P-4816", patient_name: "Elena Petrova", type: "kvkk_gdpr_notice", status: "acknowledged", version: "v2.1", source: "web_form", collected_at: "2025-03-28T06:00:00Z" },
  { id: "CON-5018", patient_id: "P-4815", patient_name: "Yuki Tanaka", type: "kvkk_gdpr_notice", status: "acknowledged", version: "v2.1", source: "web_form", collected_at: "2025-03-22T09:01:00Z" },
  { id: "CON-5019", patient_id: "P-4815", patient_name: "Yuki Tanaka", type: "medical_data_processing", status: "granted", version: "v1.4", source: "portal", collected_at: "2025-03-24T03:15:00Z" },
  { id: "CON-5020", patient_id: "P-4814", patient_name: "Oliver Smith", type: "kvkk_gdpr_notice", status: "acknowledged", version: "v2.1", source: "web_form", collected_at: "2025-03-10T08:01:00Z" },
  { id: "CON-5021", patient_id: "P-4814", patient_name: "Oliver Smith", type: "explicit_consent", status: "granted", version: "v1.4", source: "in_person", collected_at: "2025-03-26T17:00:00Z" },
  { id: "CON-5022", patient_id: "P-4814", patient_name: "Oliver Smith", type: "medical_data_processing", status: "granted", version: "v1.4", source: "in_person", collected_at: "2025-03-26T17:00:00Z" },
  { id: "CON-5023", patient_id: "P-4814", patient_name: "Oliver Smith", type: "international_transfer", status: "revoked", version: "v1.2", source: "email", collected_at: "2025-03-15T12:00:00Z", notes: "Patient withdrew transfer consent on 27 Mar; data sharing with overseas insurer paused." },
];
