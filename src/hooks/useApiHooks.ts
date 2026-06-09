/**
 * React Query hooks for all Cynify backend API endpoints.
 * 
 * When the Rust backend is unreachable (e.g. Lovable preview without Docker),
 * queries fall back to local demo data and mutations operate on that local state.
 * When Docker is running, all operations go through the real API.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, probeBackend } from "@/lib/api";
import {
  patients as demoPatients,
  appointments as demoAppointments,
  treatments as demoTreatments,
  payments as demoPayments,
  auditLogs as demoAuditLogs,
  securityIncidents as demoIncidents,
  dashboardStats as demoDashboardStats,
  patientDocuments as demoDocuments,
  consents as demoConsents,
} from "@/data/demoData";
import type {
  Patient, Appointment, Treatment, Payment, AuditLog, SecurityIncident,
  AppointmentStatus, PaymentStatus,
  PatientDocument, ConsentRecord, DemoRole, ConsentStatus,
} from "@/types/domain";

// ── Local mutable demo stores (used when backend is offline) ──────────
let localPatients = [...demoPatients];
let localAppointments = [...demoAppointments];
let localTreatments = [...demoTreatments];
let localPayments = [...demoPayments];
let localAuditLogs = [...demoAuditLogs];
let localIncidents = [...demoIncidents];
let localDocuments = [...demoDocuments];
let localConsents = [...demoConsents];

let backendOnline: boolean | null = null;

async function isOnline(): Promise<boolean> {
  if (backendOnline === null) backendOnline = await probeBackend();
  return backendOnline;
}

// ── Patients ──────────────────────────────────────────────────────────
export function usePatients() {
  return useQuery({
    queryKey: ["patients"],
    queryFn: async () => {
      if (await isOnline()) return api.get<Patient[]>("/patients");
      return localPatients;
    },
  });
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: ["patients", id],
    queryFn: async () => {
      if (await isOnline()) return api.get<Patient>(`/patients/${id}`);
      return localPatients.find(p => p.id === id) ?? null;
    },
  });
}

export function useCreatePatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Patient>) => {
      if (await isOnline()) return api.post<Patient>("/patients", data);
      const newPatient: Patient = {
        id: `P-${Date.now()}`,
        first_name: data.first_name ?? "",
        last_name: data.last_name ?? "",
        email: data.email,
        phone: data.phone,
        nationality: data.nationality ?? "",
        date_of_birth: data.date_of_birth,
        gender: data.gender,
        journey_status: data.journey_status ?? "inquiry",
        assigned_coordinator_name: data.assigned_coordinator_name,
        assigned_doctor_name: data.assigned_doctor_name,
        notes: data.notes,
        sensitivity: data.sensitivity ?? "standard",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      localPatients = [newPatient, ...localPatients];
      localAuditLogs = [{ id: `AL-${Date.now()}`, actor_name: "Dr. Ayşe Kaya", action: "patient.created", resource_type: "patient", resource_id: newPatient.id, severity: "info", details: `New patient ${newPatient.first_name} ${newPatient.last_name} created`, timestamp: new Date().toISOString() }, ...localAuditLogs];
      return newPatient;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["patients"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

// ── Appointments ──────────────────────────────────────────────────────
export function useAppointments() {
  return useQuery({
    queryKey: ["appointments"],
    queryFn: async () => {
      if (await isOnline()) return api.get<Appointment[]>("/appointments");
      return localAppointments;
    },
  });
}

export function useCreateAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Appointment>) => {
      if (await isOnline()) return api.post<Appointment>("/appointments", data);
      const newAppt: Appointment = {
        id: `APT-${Date.now()}`,
        patient_id: data.patient_id ?? "",
        patient_name: data.patient_name ?? "",
        treatment_id: data.treatment_id,
        treatment_name: data.treatment_name,
        assigned_doctor_name: data.assigned_doctor_name,
        scheduled_at: data.scheduled_at ?? new Date().toISOString(),
        duration_minutes: data.duration_minutes ?? 60,
        status: "scheduled",
        location: data.location,
        notes: data.notes,
        created_at: new Date().toISOString(),
      };
      localAppointments = [newAppt, ...localAppointments];
      localAuditLogs = [{ id: `AL-${Date.now()}`, actor_name: "Dr. Ayşe Kaya", action: "appointment.created", resource_type: "appointment", resource_id: newAppt.id, severity: "info", details: `Appointment created for ${newAppt.patient_name}`, timestamp: new Date().toISOString() }, ...localAuditLogs];
      return newAppt;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

export function useUpdateAppointmentStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: AppointmentStatus }) => {
      if (await isOnline()) return api.patch<Appointment>(`/appointments/${id}/status`, { status });
      localAppointments = localAppointments.map(a => a.id === id ? { ...a, status } : a);
      localAuditLogs = [{ id: `AL-${Date.now()}`, actor_name: "Dr. Ayşe Kaya", action: "appointment.status_updated", resource_type: "appointment", resource_id: id, severity: "info", details: `Appointment ${id} status changed to ${status}`, timestamp: new Date().toISOString() }, ...localAuditLogs];
      return localAppointments.find(a => a.id === id)!;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

// ── Treatments ────────────────────────────────────────────────────────
export function useTreatments() {
  return useQuery({
    queryKey: ["treatments"],
    queryFn: async () => {
      if (await isOnline()) return api.get<Treatment[]>("/treatments");
      return localTreatments;
    },
  });
}

export function useCreateTreatment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Treatment>) => {
      if (await isOnline()) return api.post<Treatment>("/treatments", data);
      const newTrt: Treatment = {
        id: `TRT-${Date.now()}`,
        name: data.name ?? "",
        category: data.category ?? "",
        description: data.description,
        duration_estimate: data.duration_estimate,
        base_price: data.base_price,
        currency: data.currency ?? "EUR",
        status: data.status ?? "active",
        created_at: new Date().toISOString(),
      };
      localTreatments = [newTrt, ...localTreatments];
      localAuditLogs = [{ id: `AL-${Date.now()}`, actor_name: "Dr. Ayşe Kaya", action: "treatment.created", resource_type: "treatment", resource_id: newTrt.id, severity: "info", details: `Treatment "${newTrt.name}" created`, timestamp: new Date().toISOString() }, ...localAuditLogs];
      return newTrt;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["treatments"] });
      qc.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

// ── Payments ──────────────────────────────────────────────────────────
export function usePayments() {
  return useQuery({
    queryKey: ["payments"],
    queryFn: async () => {
      if (await isOnline()) return api.get<Payment[]>("/payments");
      return localPayments;
    },
  });
}

export function useCreatePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Payment>) => {
      if (await isOnline()) return api.post<Payment>("/payments", data);
      const newPay: Payment = {
        id: `PAY-${Date.now()}`,
        patient_id: data.patient_id ?? "",
        patient_name: data.patient_name ?? "",
        treatment_name: data.treatment_name,
        amount: data.amount ?? 0,
        currency: data.currency ?? "EUR",
        status: data.status ?? "pending",
        reference_id: data.reference_id ?? `INV-${Date.now()}`,
        method: data.method,
        notes: data.notes,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      localPayments = [newPay, ...localPayments];
      localAuditLogs = [{ id: `AL-${Date.now()}`, actor_name: "Dr. Ayşe Kaya", action: "payment.created", resource_type: "payment", resource_id: newPay.id, severity: "info", details: `Payment of €${newPay.amount} recorded for ${newPay.patient_name}`, timestamp: new Date().toISOString() }, ...localAuditLogs];
      return newPay;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

export function useUpdatePaymentStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: PaymentStatus }) => {
      if (await isOnline()) return api.patch<Payment>(`/payments/${id}/status`, { status });
      localPayments = localPayments.map(p => p.id === id ? { ...p, status, updated_at: new Date().toISOString() } : p);
      return localPayments.find(p => p.id === id)!;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["payments"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

// ── Audit Logs ────────────────────────────────────────────────────────
export function useAuditLogs() {
  return useQuery({
    queryKey: ["audit-logs"],
    queryFn: async () => {
      if (await isOnline()) return api.get<AuditLog[]>("/audit/logs");
      return localAuditLogs;
    },
  });
}

// ── Security Incidents ────────────────────────────────────────────────
export function useSecurityIncidents() {
  return useQuery({
    queryKey: ["security-incidents"],
    queryFn: async () => {
      if (await isOnline()) return api.get<SecurityIncident[]>("/audit/incidents");
      return localIncidents;
    },
  });
}

export function useCreateIncident() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<SecurityIncident>) => {
      if (await isOnline()) return api.post<SecurityIncident>("/audit/incidents", data);
      const newInc: SecurityIncident = {
        id: `INC-${Date.now()}`,
        title: data.title ?? "",
        incident_type: data.incident_type ?? "Other",
        severity: data.severity ?? "medium",
        status: "open",
        reporter_name: data.reporter_name ?? "Dr. Ayşe Kaya",
        summary: data.summary ?? "",
        affected_records: data.affected_records ?? 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      localIncidents = [newInc, ...localIncidents];
      return newInc;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["security-incidents"] });
    },
  });
}

// ── Dashboard ─────────────────────────────────────────────────────────
export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      if (await isOnline()) return api.get<typeof demoDashboardStats>("/dashboard/stats");
      return {
        totalPatients: localPatients.length,
        activeJourneys: localPatients.filter(p => !["completed", "archived", "inquiry"].includes(p.journey_status)).length,
        upcomingAppointments: localAppointments.filter(a => ["scheduled", "confirmed"].includes(a.status)).length,
        pendingPayments: localPayments.filter(p => p.status === "pending").length,
        openIncidents: localIncidents.filter(i => i.status !== "resolved" && i.status !== "closed").length,
        recentAuditEvents: localAuditLogs.length,
        documentsAwaitingReview: localDocuments.filter(d => d.status === "pending_review").length,
        retentionAlerts: 8,
      };
    },
  });
}

// ── Documents ─────────────────────────────────────────────
export function useDocuments() {
  return useQuery({
    queryKey: ["documents"],
    queryFn: async () => {
      if (await isOnline()) return api.get<PatientDocument[]>("/documents");
      return localDocuments;
    },
  });
}

export function useCreateDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<PatientDocument>) => {
      if (await isOnline()) return api.post<PatientDocument>("/documents", data);
      const doc: PatientDocument = {
        id: `DOC-${Date.now()}`,
        patient_id: data.patient_id ?? "",
        patient_name: data.patient_name ?? "",
        category: data.category ?? "medical_report",
        title: data.title ?? "Untitled document",
        uploaded_by: data.uploaded_by ?? "Dr. Ayşe Kaya",
        uploaded_at: new Date().toISOString(),
        size_bytes: data.size_bytes ?? Math.floor(200_000 + Math.random() * 2_000_000),
        mime_type: data.mime_type ?? "application/pdf",
        status: data.status ?? "pending_review",
        allowed_roles: data.allowed_roles ?? ["company_admin", "case_manager", "auditor"],
        source: data.source ?? "portal_upload",
        notes: data.notes,
      };
      localDocuments = [doc, ...localDocuments];
      localAuditLogs = [{ id: `AL-${Date.now()}`, actor_name: doc.uploaded_by, action: "document.uploaded", resource_type: "document", resource_id: doc.id, severity: "info", details: `Document "${doc.title}" uploaded for ${doc.patient_name}`, timestamp: new Date().toISOString() }, ...localAuditLogs];
      return doc;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

export function useUpdateDocumentAccess() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, allowed_roles, actor }: { id: string; allowed_roles: DemoRole[]; actor?: string }) => {
      const before = localDocuments.find(d => d.id === id);
      localDocuments = localDocuments.map(d => d.id === id ? { ...d, allowed_roles } : d);
      const added = allowed_roles.filter(r => !before?.allowed_roles.includes(r));
      const removed = before?.allowed_roles.filter(r => !allowed_roles.includes(r)) ?? [];
      const who = actor ?? "Dr. Ayşe Kaya";
      const stamp = new Date().toISOString();
      if (added.length) {
        localAuditLogs = [{ id: `AL-${Date.now()}-g`, actor_name: who, action: "document.access_granted", resource_type: "document", resource_id: id, severity: "info", details: `Granted access to ${added.join(", ")} on ${before?.title ?? id}`, timestamp: stamp }, ...localAuditLogs];
      }
      if (removed.length) {
        localAuditLogs = [{ id: `AL-${Date.now()}-r`, actor_name: who, action: "document.access_revoked", resource_type: "document", resource_id: id, severity: "warning", details: `Revoked access from ${removed.join(", ")} on ${before?.title ?? id}`, timestamp: stamp }, ...localAuditLogs];
      }
      return localDocuments.find(d => d.id === id)!;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["documents"] });
      qc.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}

// ── Consents ──────────────────────────────────────────────
export function useConsents() {
  return useQuery({
    queryKey: ["consents"],
    queryFn: async () => {
      if (await isOnline()) return api.get<ConsentRecord[]>("/consents");
      return localConsents;
    },
  });
}

export function useUpdateConsentStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, actor }: { id: string; status: ConsentStatus; actor?: string }) => {
      const before = localConsents.find(c => c.id === id);
      localConsents = localConsents.map(c => c.id === id ? { ...c, status, collected_at: status === "granted" || status === "acknowledged" ? new Date().toISOString() : c.collected_at } : c);
      const sev: AuditLog["severity"] = status === "revoked" ? "warning" : "info";
      const entry: AuditLog = {
        id: `AL-${Date.now()}`,
        actor_name: actor ?? "Dr. Ayşe Kaya",
        action: "consent.updated",
        resource_type: "consent",
        resource_id: id,
        severity: sev,
        details: `Consent ${before?.type ?? id} for ${before?.patient_name ?? ""} changed to ${status}`,
        timestamp: new Date().toISOString(),
      };
      localAuditLogs = [entry, ...localAuditLogs];
      return localConsents.find(c => c.id === id)!;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["consents"] });
      qc.invalidateQueries({ queryKey: ["audit-logs"] });
    },
  });
}
