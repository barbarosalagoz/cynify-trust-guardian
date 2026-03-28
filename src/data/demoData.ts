// Demo data for Cynify platform — Health Tourism Model

export const organizations = [
  { id: "org-1", name: "Istanbul Dental Excellence", type: "Dental Clinic", country: "Turkey", patients: 847, readinessScore: 78 },
  { id: "org-2", name: "Cappadocia Hair Restoration", type: "Hair Transplant Clinic", country: "Turkey", patients: 1245, readinessScore: 62 },
  { id: "org-3", name: "MedBridge Health Tourism", type: "Health Tourism Agency", country: "Turkey", patients: 3120, readinessScore: 45 },
];

// === Health Tourism Network Entities ===

export const companies = [
  { id: "C-001", name: "EuroMed Health Tours", type: "Health Tourism Agency", country: "Germany", website: "euromed-health.de", contactPerson: "Klaus Weber", email: "klaus@euromed-health.de", phone: "+49 30 1234567", status: "active" as const, partnersCount: 4, patientsReferred: 312, since: "2023-06" },
  { id: "C-002", name: "UK Medical Travel Ltd", type: "Health Tourism Agency", country: "United Kingdom", website: "ukmedtravel.co.uk", contactPerson: "Sarah Mitchell", email: "sarah@ukmedtravel.co.uk", phone: "+44 20 7946000", status: "active" as const, partnersCount: 2, patientsReferred: 187, since: "2024-01" },
  { id: "C-003", name: "Gulf Health Connect", type: "Health Tourism Agency", country: "UAE", website: "gulfhealthconnect.ae", contactPerson: "Ahmed Al-Rashid", email: "ahmed@gulfhealthconnect.ae", phone: "+971 4 1234567", status: "active" as const, partnersCount: 3, patientsReferred: 245, since: "2023-09" },
  { id: "C-004", name: "Scandinavian Care Partners", type: "Health Tourism Agency", country: "Sweden", website: "scancare.se", contactPerson: "Erik Lindström", email: "erik@scancare.se", phone: "+46 8 1234567", status: "pending" as const, partnersCount: 0, patientsReferred: 0, since: "2025-03" },
];

export const hospitals = [
  { id: "H-001", name: "Istanbul Dental Excellence", type: "Dental Clinic", city: "Istanbul", country: "Turkey", doctorCount: 8, contactPerson: "Dr. Ayşe Kaya", email: "admin@dentalexcellence.com.tr", phone: "+90 212 1234567", status: "active" as const, partnerCompanies: ["C-001", "C-002", "C-003"] },
  { id: "H-002", name: "Antalya Aesthetic Center", type: "Plastic Surgery Clinic", city: "Antalya", country: "Turkey", doctorCount: 12, contactPerson: "Dr. Mehmet Özkan", email: "info@antalyaaesthetic.com", phone: "+90 242 7654321", status: "active" as const, partnerCompanies: ["C-001", "C-003"] },
  { id: "H-003", name: "Cappadocia Hair Institute", type: "Hair Transplant Clinic", city: "Istanbul", country: "Turkey", doctorCount: 5, contactPerson: "Dr. Ali Demir", email: "info@cappahair.com", phone: "+90 212 9876543", status: "active" as const, partnerCompanies: ["C-002"] },
  { id: "H-004", name: "Ankara University Medical Center", type: "Hospital", city: "Ankara", country: "Turkey", doctorCount: 45, contactPerson: "Prof. Dr. Fatma Yılmaz", email: "international@ankamed.edu.tr", phone: "+90 312 5551234", status: "pending" as const, partnerCompanies: [] },
];

export const doctors = [
  { id: "D-001", name: "Dr. Ayşe Kaya", specialization: "Implantology", hospital: "H-001", hospitalName: "Istanbul Dental Excellence", email: "ayse@dentalexcellence.com.tr", status: "active" as const, casesCompleted: 342, rating: 4.9 },
  { id: "D-002", name: "Dr. Mehmet Yılmaz", specialization: "Prosthodontics", hospital: "H-001", hospitalName: "Istanbul Dental Excellence", email: "mehmet@dentalexcellence.com.tr", status: "active" as const, casesCompleted: 218, rating: 4.8 },
  { id: "D-003", name: "Dr. Mehmet Özkan", specialization: "Rhinoplasty", hospital: "H-002", hospitalName: "Antalya Aesthetic Center", email: "mozkan@antalyaaesthetic.com", status: "active" as const, casesCompleted: 567, rating: 4.7 },
  { id: "D-004", name: "Dr. Ali Demir", specialization: "Hair Transplant (FUE)", hospital: "H-003", hospitalName: "Cappadocia Hair Institute", email: "ali@cappahair.com", status: "active" as const, casesCompleted: 890, rating: 4.9 },
  { id: "D-005", name: "Dr. Selin Arslan", specialization: "Cosmetic Dentistry", hospital: "H-001", hospitalName: "Istanbul Dental Excellence", email: "selin@dentalexcellence.com.tr", status: "active" as const, casesCompleted: 156, rating: 4.6 },
  { id: "D-006", name: "Dr. Can Polat", specialization: "Aesthetic Surgery", hospital: "H-002", hospitalName: "Antalya Aesthetic Center", email: "can@antalyaaesthetic.com", status: "on_leave" as const, casesCompleted: 412, rating: 4.8 },
];

export const cases = [
  { id: "CASE-1001", patientId: "P-4821", patientName: "Hans Müller", referringCompany: "C-001", referringCompanyName: "EuroMed Health Tours", hospital: "H-001", hospitalName: "Istanbul Dental Excellence", doctor: "D-001", doctorName: "Dr. Ayşe Kaya", service: "Dental Implants (Full Arch)", status: "procedure_completed" as const, created: "2025-02-15", lastUpdate: "2025-03-26" },
  { id: "CASE-1002", patientId: "P-4820", patientName: "Sophie Laurent", referringCompany: "C-001", referringCompanyName: "EuroMed Health Tours", hospital: "H-001", hospitalName: "Istanbul Dental Excellence", doctor: "D-005", doctorName: "Dr. Selin Arslan", service: "Dental Veneers (16 units)", status: "post_op_followup" as const, created: "2025-03-01", lastUpdate: "2025-03-27" },
  { id: "CASE-1003", patientId: "P-4819", patientName: "James Williams", referringCompany: "C-002", referringCompanyName: "UK Medical Travel Ltd", hospital: "H-003", hospitalName: "Cappadocia Hair Institute", doctor: "D-004", doctorName: "Dr. Ali Demir", service: "FUE Hair Transplant (3500 grafts)", status: "treatment_plan_prepared" as const, created: "2025-03-20", lastUpdate: "2025-03-27" },
  { id: "CASE-1004", patientId: "P-4818", patientName: "Maria García", referringCompany: "C-003", referringCompanyName: "Gulf Health Connect", hospital: "H-002", hospitalName: "Antalya Aesthetic Center", doctor: "D-003", doctorName: "Dr. Mehmet Özkan", service: "Rhinoplasty", status: "documents_requested" as const, created: "2025-03-25", lastUpdate: "2025-03-27" },
  { id: "CASE-1005", patientId: "P-4817", patientName: "Ahmed Al-Rashid", referringCompany: "C-003", referringCompanyName: "Gulf Health Connect", hospital: "H-001", hospitalName: "Istanbul Dental Excellence", doctor: "D-001", doctorName: "Dr. Ayşe Kaya", service: "Full Mouth Rehabilitation", status: "closed" as const, created: "2024-12-10", lastUpdate: "2025-02-28" },
];

export const caseStatuses = [
  { key: "lead_received", label: "Lead Received", color: "text-muted-foreground" },
  { key: "documents_requested", label: "Documents Requested", color: "text-cynify-warning" },
  { key: "documents_received", label: "Documents Received", color: "text-primary" },
  { key: "medical_review_started", label: "Medical Review Started", color: "text-primary" },
  { key: "doctor_review_completed", label: "Doctor Review Completed", color: "text-primary" },
  { key: "treatment_plan_prepared", label: "Treatment Plan Prepared", color: "text-cynify-teal" },
  { key: "quote_shared", label: "Quote Shared", color: "text-cynify-teal" },
  { key: "patient_approved", label: "Patient Approved", color: "text-cynify-success" },
  { key: "travel_planning", label: "Travel Planning", color: "text-cynify-success" },
  { key: "appointment_scheduled", label: "Appointment Scheduled", color: "text-cynify-success" },
  { key: "patient_arrived", label: "Patient Arrived", color: "text-cynify-success" },
  { key: "procedure_completed", label: "Procedure Completed", color: "text-cynify-success" },
  { key: "post_op_followup", label: "Post-Op Follow-Up", color: "text-cynify-warning" },
  { key: "closed", label: "Closed", color: "text-muted-foreground" },
] as const;

export const statusUpdates = [
  { id: "SU-001", caseId: "CASE-1001", status: "procedure_completed", note: "All implants placed successfully. Patient stable. Post-op instructions provided.", author: "Dr. Ayşe Kaya", role: "Doctor", timestamp: "2025-03-26T14:30:00Z", visibility: "shared" as const },
  { id: "SU-002", caseId: "CASE-1001", status: "patient_arrived", note: "Patient arrived at clinic. Pre-op bloodwork normal. Cleared for procedure.", author: "Elif Demir", role: "Coordinator", timestamp: "2025-03-25T09:15:00Z", visibility: "shared" as const },
  { id: "SU-003", caseId: "CASE-1002", status: "post_op_followup", note: "Day 3 follow-up: healing well, no complications. Patient returning to France in 2 days.", author: "Dr. Selin Arslan", role: "Doctor", timestamp: "2025-03-27T11:00:00Z", visibility: "shared" as const },
  { id: "SU-004", caseId: "CASE-1003", status: "treatment_plan_prepared", note: "FUE plan: 3500 grafts, 2 sessions over 2 days. Estimated cost shared with agency.", author: "Dr. Ali Demir", role: "Doctor", timestamp: "2025-03-27T16:45:00Z", visibility: "shared" as const },
  { id: "SU-005", caseId: "CASE-1003", status: "documents_received", note: "Blood test and dermatology report received. Reviewing for eligibility.", author: "System", role: "System", timestamp: "2025-03-24T10:00:00Z", visibility: "shared" as const },
  { id: "SU-006", caseId: "CASE-1004", status: "documents_requested", note: "Requested: frontal and profile photos, blood panel, allergy history.", author: "Elif Demir", role: "Coordinator", timestamp: "2025-03-27T08:30:00Z", visibility: "shared" as const },
  { id: "SU-007", caseId: "CASE-1001", status: "appointment_scheduled", note: "Internal note: patient requested specific anesthesiologist. Confirmed Dr. Polat.", author: "Elif Demir", role: "Coordinator", timestamp: "2025-03-23T15:00:00Z", visibility: "internal" as const },
];

// === Original entities (preserved) ===

export const dashboardStats = {
  totalPatients: 847,
  activeCases: 23,
  partnerCompanies: 4,
  partnerHospitals: 4,
  documentsAwaitingReview: 14,
  expiringRetention: 8,
  consentCompletion: 92,
  openIncidents: 2,
  riskAlerts: 5,
  vendorsActive: 12,
  readinessScore: 78,
  newIntakeRequests: 23,
};

export const recentActivity = [
  { id: 1, action: "Status updated", subject: "CASE-1001 — Procedure completed (Hans Müller)", user: "Dr. Ayşe Kaya", time: "5 min ago", type: "status" as const },
  { id: 2, action: "Document uploaded", subject: "Post-op X-Ray — Patient #4821", user: "Dr. Ayşe Kaya", time: "12 min ago", type: "upload" as const },
  { id: 3, action: "Consent collected", subject: "GDPR Data Processing — Patient #4819", user: "Intake System", time: "28 min ago", type: "consent" as const },
  { id: 4, action: "New case created", subject: "CASE-1004 — Maria García (Rhinoplasty)", user: "Coordinator Elif", time: "1 hour ago", type: "intake" as const },
  { id: 5, action: "Incident created", subject: "INC-0042 — Document sent to wrong email", user: "Admin", time: "2 hours ago", type: "incident" as const },
  { id: 6, action: "Partner onboarded", subject: "Scandinavian Care Partners — pending review", user: "System", time: "3 hours ago", type: "vendor" as const },
];

export const patients = [
  { id: "P-4821", name: "Hans Müller", country: "Germany", service: "Dental Implants", status: "under_review" as const, intake: 85, documents: 6 },
  { id: "P-4820", name: "Sophie Laurent", country: "France", service: "Dental Veneers", status: "completed" as const, intake: 100, documents: 8 },
  { id: "P-4819", name: "James Williams", country: "UK", service: "Hair Transplant", status: "partially_completed" as const, intake: 60, documents: 3 },
  { id: "P-4818", name: "Maria García", country: "Spain", service: "Rhinoplasty", status: "sent" as const, intake: 20, documents: 1 },
  { id: "P-4817", name: "Ahmed Al-Rashid", country: "UAE", service: "Full Mouth Rehab", status: "approved" as const, intake: 100, documents: 12 },
  { id: "P-4816", name: "Elena Petrova", country: "Russia", service: "Dental Crowns", status: "draft" as const, intake: 0, documents: 0 },
];

export const documents = [
  { id: "DOC-1201", name: "Passport Scan", patient: "Hans Müller", category: "Identity", classification: "passport", sensitivity: "high" as const, uploaded: "2025-03-27", status: "active" as const },
  { id: "DOC-1200", name: "Panoramic X-Ray", patient: "Sophie Laurent", category: "Medical", classification: "imaging", sensitivity: "high" as const, uploaded: "2025-03-26", status: "active" as const },
  { id: "DOC-1199", name: "Lab Results — Blood Work", patient: "James Williams", category: "Medical", classification: "lab_result", sensitivity: "high" as const, uploaded: "2025-03-26", status: "pending_review" as const },
  { id: "DOC-1198", name: "Travel Insurance Certificate", patient: "Maria García", category: "Travel", classification: "travel", sensitivity: "medium" as const, uploaded: "2025-03-25", status: "active" as const },
  { id: "DOC-1197", name: "Treatment Plan v2", patient: "Ahmed Al-Rashid", category: "Treatment", classification: "treatment_plan", sensitivity: "medium" as const, uploaded: "2025-03-25", status: "active" as const },
  { id: "DOC-1196", name: "Before Photo — Smile", patient: "Ahmed Al-Rashid", category: "Clinical", classification: "before_after", sensitivity: "high" as const, uploaded: "2025-03-24", status: "active" as const },
  { id: "DOC-1195", name: "GDPR Consent Form", patient: "Hans Müller", category: "Consent", classification: "consent", sensitivity: "medium" as const, uploaded: "2025-03-24", status: "active" as const },
  { id: "DOC-1194", name: "Invoice #INV-8821", patient: "Sophie Laurent", category: "Financial", classification: "invoice", sensitivity: "medium" as const, uploaded: "2025-03-23", status: "archived" as const },
];

export const incidents = [
  { id: "INC-0042", title: "Document sent to wrong email address", severity: "high" as const, status: "investigating" as const, assignee: "Dr. Ayşe Kaya", created: "2025-03-27", affected: 1 },
  { id: "INC-0041", title: "Unauthorized folder access attempt", severity: "medium" as const, status: "contained" as const, assignee: "IT Admin", created: "2025-03-25", affected: 0 },
  { id: "INC-0040", title: "Expired retention — documents not deleted", severity: "low" as const, status: "resolved" as const, assignee: "Compliance Officer", created: "2025-03-20", affected: 15 },
];

export const vendors = [
  { id: "V-01", name: "Lab Partner GmbH", category: "Laboratory", riskLevel: "low" as const, dpaStatus: "signed" as const, status: "active" as const, sharedData: ["Lab Results", "Patient ID"], contact: "Dr. Weber" },
  { id: "V-02", name: "CloudStore Medical", category: "Cloud Storage", riskLevel: "medium" as const, dpaStatus: "signed" as const, status: "active" as const, sharedData: ["Documents", "Images"], contact: "Support Team" },
  { id: "V-03", name: "TranslateHealth EU", category: "Translation", riskLevel: "low" as const, dpaStatus: "pending" as const, status: "active" as const, sharedData: ["Medical Reports"], contact: "Anna K." },
  { id: "V-04", name: "MediTransfer Logistics", category: "Patient Transport", riskLevel: "medium" as const, dpaStatus: "expired" as const, status: "inactive" as const, sharedData: ["Patient Name", "Travel Dates"], contact: "Ops Desk" },
];

export const consents = [
  { id: "CON-1", name: "GDPR Data Processing Consent", version: "2.1", status: "active" as const, collected: 823, pending: 24 },
  { id: "CON-2", name: "Medical Data Sharing Consent", version: "1.4", status: "active" as const, collected: 810, pending: 37 },
  { id: "CON-3", name: "Cross-Border Transfer Acknowledgment", version: "1.2", status: "active" as const, collected: 798, pending: 49 },
  { id: "CON-4", name: "Marketing Communication Consent", version: "1.0", status: "active" as const, collected: 412, pending: 435 },
  { id: "CON-5", name: "Before/After Image Usage Consent", version: "1.1", status: "draft" as const, collected: 0, pending: 0 },
];

export const readinessModules = [
  { name: "Access Control", score: 85, status: "good" as const },
  { name: "Consent Discipline", score: 92, status: "good" as const },
  { name: "Document Classification", score: 70, status: "moderate" as const },
  { name: "Retention Setup", score: 55, status: "needs_attention" as const },
  { name: "Incident Readiness", score: 80, status: "good" as const },
  { name: "Vendor Register", score: 65, status: "moderate" as const },
  { name: "Team Training", score: 50, status: "needs_attention" as const },
  { name: "Security Hygiene", score: 88, status: "good" as const },
];

export const teamMembers = [
  { id: "U-1", name: "Dr. Ayşe Kaya", email: "ayse@dentalexcellence.com", role: "Organization Owner", status: "active" as const, lastLogin: "5 min ago" },
  { id: "U-2", name: "Elif Demir", email: "elif@dentalexcellence.com", role: "Patient Coordinator", status: "active" as const, lastLogin: "28 min ago" },
  { id: "U-3", name: "Mehmet Yılmaz", email: "mehmet@dentalexcellence.com", role: "Doctor", status: "active" as const, lastLogin: "1 hour ago" },
  { id: "U-4", name: "Sara Özkan", email: "sara@dentalexcellence.com", role: "Compliance Officer", status: "active" as const, lastLogin: "2 hours ago" },
  { id: "U-5", name: "Ali Çelik", email: "ali@dentalexcellence.com", role: "Operations Manager", status: "active" as const, lastLogin: "1 day ago" },
  { id: "U-6", name: "External Auditor", email: "audit@partner.eu", role: "Read-only Auditor", status: "invited" as const, lastLogin: "Never" },
];
