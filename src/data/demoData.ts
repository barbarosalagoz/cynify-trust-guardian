// Demo data for Cynify platform

export const organizations = [
  { id: "org-1", name: "Istanbul Dental Excellence", type: "Dental Clinic", country: "Turkey", patients: 847, readinessScore: 78 },
  { id: "org-2", name: "Cappadocia Hair Restoration", type: "Hair Transplant Clinic", country: "Turkey", patients: 1245, readinessScore: 62 },
  { id: "org-3", name: "MedBridge Health Tourism", type: "Health Tourism Agency", country: "Turkey", patients: 3120, readinessScore: 45 },
];

export const dashboardStats = {
  totalPatients: 847,
  newIntakeRequests: 23,
  documentsAwaitingReview: 14,
  expiringRetention: 8,
  consentCompletion: 92,
  openIncidents: 2,
  riskAlerts: 5,
  vendorsActive: 12,
  readinessScore: 78,
};

export const recentActivity = [
  { id: 1, action: "Document uploaded", subject: "Passport scan — Patient #4821", user: "Dr. Ayşe Kaya", time: "5 min ago", type: "upload" as const },
  { id: 2, action: "Consent collected", subject: "GDPR Data Processing — Patient #4819", user: "Intake System", time: "12 min ago", type: "consent" as const },
  { id: 3, action: "Intake completed", subject: "Patient #4820 — Dental Implants", user: "Coordinator Elif", time: "28 min ago", type: "intake" as const },
  { id: 4, action: "Incident created", subject: "INC-0042 — Document sent to wrong email", user: "Admin", time: "1 hour ago", type: "incident" as const },
  { id: 5, action: "Retention review", subject: "15 documents flagged for review", user: "System", time: "2 hours ago", type: "retention" as const },
  { id: 6, action: "Vendor updated", subject: "Lab Partner GmbH — DPA renewed", user: "Compliance Officer", time: "3 hours ago", type: "vendor" as const },
];

export const patients = [
  { id: "P-4821", name: "Hans Müller", country: "Germany", service: "Dental Implants", status: "under_review" as const, intake: 85, documents: 6 },
  { id: "P-4820", name: "Sophie Laurent", country: "France", service: "Dental Veneers", status: "completed" as const, intake: 100, documents: 8 },
  { id: "P-4819", name: "James Williams", country: "UK", service: "Root Canal", status: "partially_completed" as const, intake: 60, documents: 3 },
  { id: "P-4818", name: "Maria García", country: "Spain", service: "Teeth Whitening", status: "sent" as const, intake: 20, documents: 1 },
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
  { id: "U-1", name: "Dr. Ayşe Kaya", email: "ayse@dentalexcellence.com", role: "Clinic Admin", status: "active" as const, lastLogin: "5 min ago" },
  { id: "U-2", name: "Elif Demir", email: "elif@dentalexcellence.com", role: "Patient Coordinator", status: "active" as const, lastLogin: "28 min ago" },
  { id: "U-3", name: "Mehmet Yılmaz", email: "mehmet@dentalexcellence.com", role: "Doctor", status: "active" as const, lastLogin: "1 hour ago" },
  { id: "U-4", name: "Sara Özkan", email: "sara@dentalexcellence.com", role: "Compliance Officer", status: "active" as const, lastLogin: "2 hours ago" },
  { id: "U-5", name: "Ali Çelik", email: "ali@dentalexcellence.com", role: "Operations Manager", status: "active" as const, lastLogin: "1 day ago" },
  { id: "U-6", name: "External Auditor", email: "audit@partner.eu", role: "Read-only Auditor", status: "invited" as const, lastLogin: "Never" },
];
