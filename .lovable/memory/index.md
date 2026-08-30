# Project Memory

## Core
- **Domain**: Cynify is a NIS2-driven compliance & secure patient data platform.
- **Positioning**: Operational compliance tool. NEVER claim to provide legal advice or guaranteed compliance.
- **Tech Stack**: Rust (Axum/SQLx) backend in `backend/`, PostgreSQL 16 via Docker, React frontend. Lovable Cloud only for preview scaffolding.
- **Legal Entity**: 'BlockForge Akademi Eğitim Ltd. Şti.' (exact, no translation). Contact: info@cynify.io.
- **Design**: "Command center" philosophy. Premium healthcare-cybersecurity aesthetic. No dead ends.
- **Localization**: Bilingual (EN/TR). Strict professional Turkish translation required (no machine artifacts).

## Memories
- [Project Overview](mem://project/overview) — Domain and operational focus details
- [Visual Identity](mem://style/visual-identity) — Unified HSL UI surfaces and design priorities
- [Tenancy & RBAC](mem://architecture/tenancy-and-rbac) — Multi-tenant isolated workspaces and 8 specific roles
- [Core Modules](mem://features/core-modules) — Dashboard, Patients, Appointments, Treatments, Payments, Audit, Incidents
- [Legal Positioning](mem://constraints/legal-positioning) — Rules on avoiding claims of legal advice or certification
- [Interaction Patterns](mem://ux/interaction-patterns) — Command center design and strict entity connectivity
- [Sales Positioning](mem://landing/sales-positioning) — Mandatory pricing redirect and checkout screenshot-ready rules
- [Auth Copy](mem://ux/auth-copy) — Specific copy constraints for sign-in and sign-up flows
- [System Stack](mem://architecture/system-stack) — Dockerized Rust workspace, Postgres, JWT, AES-256-GCM
- [Rust Backend Layout](mem://architecture/rust-backend) — Cargo workspace under backend/, crate boundaries, Postgres+Docker, frontend integration via VITE_API_BASE_URL
- [Data Persistence](mem://architecture/data-persistence) — Postgres as canonical source of truth, no managed DBs
- [Governance Visibility](mem://features/governance-visibility) — Deep inspection modals for Audit Logs & Security Incidents
- [Navigation & Routing](mem://architecture/navigation-and-routing) — Route guards and immediate redirect rules
- [Logo Usage](mem://brand/logo-usage) — Allowed standard/hero variants and forbidden assets
- [Hero Hierarchy](mem://ux/hero-hierarchy) — Strict vertical layout for the landing page hero section
- [Auth State Management](mem://architecture/auth-state-management) — React Context routing logic to prevent Provider errors
- [Network Relationships](mem://architecture/network-relationships) — Health Tourism Agency to Hospital to Doctor hierarchy
- [Multilingual Support](mem://architecture/multilingual-support) — Context/Hook architecture for EN/TR support
- [Payment Compliance](mem://integration/payment-compliance) — Paddle merchant-of-record rules, unified strip, and footer disclosures
- [Required Documentation](mem://legal/required-documentation) — Mandatory legal pages in EN/TR and localized routes
- [Onboarding Flow](mem://features/onboarding-flow) — Wizard for new orgs and Super Admin assignment
- [Status Visibility Logic](mem://features/status-visibility-logic) — Shared vs Internal journey updates for referring agencies
- [API Client Strategy](mem://integration/api-client-strategy) — React Query and probeBackend() demo-safe local state fallback
- [Entity Details](mem://legal/entity-details) — Official company name formatting and contact email rules
- [Pricing Structure](mem://features/pricing-structure) — Standard Trial vs Premium NIS2-Aligned packages with Karakod support
- [Compliance Automation Suite](mem://features/compliance-automation-suite) — Workflows, Jobs, and Evidence monitoring
- [Demo Request Flow](mem://features/demo-request-flow) — Supabase Edge Function routing to email with mailto fallback
- [Terminology & Style](mem://style/terminology) — TR/EN/FR glossary terms, UK spelling, FR U+202F typography, currency and Article formats
