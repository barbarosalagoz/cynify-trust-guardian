-- Cynify AI Governance Workspace
-- Draft Supabase/Postgres schema
-- Review in staging before production.

create extension if not exists pgcrypto;
create extension if not exists citext;

do $$ begin
  create type public.org_role as enum
    ('owner','admin','auditor','reviewer','contributor','viewer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.membership_status as enum
    ('invited','active','suspended','removed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.assessment_status as enum
    ('draft','in_progress','submitted','under_review','approved','closed','archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.response_value as enum
    ('implemented','partial','not_implemented','not_assessed','not_applicable');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.evidence_scan_status as enum
    ('pending','quarantined','scanning','clean','infected','failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.evidence_review_status as enum
    ('uploaded','under_review','verified','rejected','expired','deleted');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.action_status as enum
    ('open','in_progress','evidence_submitted','under_review','completed',
     'blocked','deferred','risk_accepted','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.risk_level as enum
    ('critical','high','medium','low','requires_legal_review');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.effort_level as enum ('s','m','l');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.report_job_status as enum
    ('queued','snapshotting','generating','rendering','validating','ready','failed','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.ai_system_status as enum
    ('discovered','pending_review','approved','approved_with_restrictions',
     'rejected','suspended','retired');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.legal_review_status as enum
    ('draft','internal_review','counsel_reviewed','retired');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  locale text not null default 'en' check (locale in ('tr','en','fr')),
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);


create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, locale)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    case
      when new.raw_user_meta_data ->> 'locale' in ('tr','en','fr')
        then new.raw_user_meta_data ->> 'locale'
      else 'en'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

do $$ begin
  create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();
exception when duplicate_object then null; end $$;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
  country_code char(2),
  default_locale text not null default 'en' check (default_locale in ('tr','en','fr')),
  data_retention_days integer not null default 1095 check (data_retention_days between 30 and 3650),
  llm_narrative_enabled boolean not null default true,
  require_mfa_privileged boolean not null default true,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.organization_memberships (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.org_role not null,
  status public.membership_status not null default 'active',
  invited_by uuid references auth.users(id),
  joined_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create index if not exists memberships_user_idx
  on public.organization_memberships(user_id, status);

create table if not exists public.organization_settings (
  organization_id uuid primary key references public.organizations(id) on delete cascade,
  allowed_email_domains text[] not null default '{}',
  evidence_max_file_bytes bigint not null default 26214400,
  evidence_allowed_mime_types text[] not null default
    array['application/pdf','image/png','image/jpeg',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  report_download_ttl_seconds integer not null default 120 check (report_download_ttl_seconds between 30 and 900),
  separation_of_duties boolean not null default true,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.assessment_templates (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  version text not null,
  scope_organization_id uuid references public.organizations(id) on delete cascade,
  title jsonb not null,
  description jsonb not null default '{}'::jsonb,
  framework_snapshot jsonb not null default '{}'::jsonb,
  scoring_engine_version text not null,
  is_published boolean not null default false,
  published_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  retired_at timestamptz,
  unique nulls not distinct (key, version, scope_organization_id)
);

create table if not exists public.assessment_categories (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.assessment_templates(id) on delete cascade,
  key text not null,
  position integer not null check (position > 0),
  weight numeric(8,4) not null check (weight >= 0),
  title jsonb not null,
  description jsonb not null default '{}'::jsonb,
  unique(template_id, key),
  unique(template_id, position)
);

create table if not exists public.controls (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  title jsonb not null,
  description jsonb not null default '{}'::jsonb,
  criticality public.risk_level not null default 'medium',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assessment_questions (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.assessment_templates(id) on delete cascade,
  category_id uuid not null references public.assessment_categories(id) on delete cascade,
  control_id uuid references public.controls(id),
  key text not null,
  position integer not null check (position > 0),
  weight numeric(8,4) not null check (weight >= 0),
  prompt jsonb not null,
  guidance jsonb not null default '{}'::jsonb,
  evidence_guidance jsonb not null default '{}'::jsonb,
  required boolean not null default true,
  allows_not_applicable boolean not null default true,
  active boolean not null default true,
  unique(template_id, key),
  unique(category_id, position)
);

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  template_id uuid not null references public.assessment_templates(id),
  name text not null check (char_length(name) between 2 and 200),
  status public.assessment_status not null default 'draft',
  locale text not null default 'en' check (locale in ('tr','en','fr')),
  owner_user_id uuid references auth.users(id),
  due_at timestamptz,
  started_at timestamptz,
  submitted_at timestamptz,
  approved_at timestamptz,
  approved_by uuid references auth.users(id),
  lock_version integer not null default 0,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

create index if not exists assessments_org_status_idx
  on public.assessments(organization_id, status, updated_at desc);

create table if not exists public.assessment_responses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  question_id uuid not null references public.assessment_questions(id),
  response public.response_value not null default 'not_assessed',
  notes text not null default '' check (char_length(notes) <= 5000),
  not_applicable_reason text,
  assigned_to uuid references auth.users(id),
  reviewer_user_id uuid references auth.users(id),
  reviewer_status text not null default 'unreviewed'
    check (reviewer_status in ('unreviewed','approved','rejected')),
  reviewer_comment text check (char_length(reviewer_comment) <= 5000),
  version integer not null default 1,
  updated_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(assessment_id, question_id),
  check (
    response <> 'not_applicable'
    or (not_applicable_reason is not null and char_length(not_applicable_reason) >= 10)
  )
);

create index if not exists assessment_responses_assessment_idx
  on public.assessment_responses(assessment_id);

create table if not exists public.evidence_files (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  assessment_id uuid references public.assessments(id) on delete cascade,
  uploaded_by uuid not null references auth.users(id),
  storage_bucket text not null default 'evidence',
  storage_path text not null unique,
  original_name text not null,
  declared_mime_type text,
  detected_mime_type text,
  size_bytes bigint not null check (size_bytes >= 0),
  sha256 text,
  scan_status public.evidence_scan_status not null default 'pending',
  review_status public.evidence_review_status not null default 'uploaded',
  document_type text,
  confidentiality text not null default 'confidential'
    check (confidentiality in ('internal','confidential','restricted')),
  issued_at date,
  review_due_at date,
  expires_at date,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  review_comment text check (char_length(review_comment) <= 5000),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists evidence_org_status_idx
  on public.evidence_files(organization_id, scan_status, review_status);

create table if not exists public.response_evidence_links (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  response_id uuid not null references public.assessment_responses(id) on delete cascade,
  evidence_id uuid not null references public.evidence_files(id) on delete cascade,
  linked_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key(response_id, evidence_id)
);

create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  website text,
  service_description text,
  contract_owner uuid references auth.users(id),
  dpa_status text not null default 'unknown'
    check (dpa_status in ('unknown','not_required','requested','under_review','signed','expired')),
  security_certifications jsonb not null default '[]'::jsonb,
  data_regions text[] not null default '{}',
  subprocessors jsonb not null default '[]'::jsonb,
  retention_terms text,
  model_training_terms text,
  incident_terms text,
  risk_level public.risk_level not null default 'requires_legal_review',
  review_status text not null default 'pending'
    check (review_status in ('pending','in_review','approved','approved_with_conditions','rejected','expired')),
  last_reviewed_at timestamptz,
  next_review_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_systems (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  vendor_id uuid references public.vendors(id) on delete set null,
  name text not null,
  provider_name text,
  business_purpose text not null,
  business_owner uuid references auth.users(id),
  technical_owner uuid references auth.users(id),
  departments text[] not null default '{}',
  model_name text,
  model_version text,
  deployment_model text,
  user_population text,
  countries_of_use text[] not null default '{}',
  data_categories text[] not null default '{}',
  processes_personal_data boolean not null default false,
  processes_special_category_data boolean not null default false,
  processes_confidential_data boolean not null default false,
  automated_decision boolean not null default false,
  human_oversight text,
  provider_trains_on_input text not null default 'unknown'
    check (provider_trains_on_input in ('unknown','yes','no','configurable')),
  retention_configuration text,
  data_residency text[] not null default '{}',
  subprocessors jsonb not null default '[]'::jsonb,
  status public.ai_system_status not null default 'discovered',
  ai_act_role text,
  ai_act_classification text,
  classification_review_status public.legal_review_status not null default 'draft',
  last_reviewed_at timestamptz,
  next_review_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.regulatory_sources (
  id uuid primary key default gen_random_uuid(),
  framework text not null,
  jurisdiction text not null,
  version text not null,
  title text not null,
  official_url text not null,
  effective_from date,
  effective_to date,
  review_status public.legal_review_status not null default 'draft',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  source_hash text,
  created_at timestamptz not null default now(),
  unique(framework, jurisdiction, version)
);

create table if not exists public.control_regulation_mappings (
  id uuid primary key default gen_random_uuid(),
  control_id uuid not null references public.controls(id) on delete cascade,
  regulatory_source_id uuid not null references public.regulatory_sources(id) on delete cascade,
  article_ref text not null,
  mapping_summary jsonb not null,
  applicability_rule jsonb not null default '{}'::jsonb,
  review_status public.legal_review_status not null default 'draft',
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(control_id, regulatory_source_id, article_ref)
);

create table if not exists public.findings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  assessment_id uuid references public.assessments(id) on delete cascade,
  response_id uuid references public.assessment_responses(id) on delete set null,
  ai_system_id uuid references public.ai_systems(id) on delete set null,
  vendor_id uuid references public.vendors(id) on delete set null,
  control_id uuid references public.controls(id),
  source text not null,
  title text not null,
  description text not null,
  severity public.risk_level not null,
  status text not null default 'open'
    check (status in ('open','accepted','in_remediation','under_review','resolved',
                      'risk_accepted','closed')),
  owner_user_id uuid references auth.users(id),
  legal_review_required boolean not null default false,
  legal_review_status public.legal_review_status not null default 'draft',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table if not exists public.remediation_actions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  assessment_id uuid references public.assessments(id) on delete cascade,
  finding_id uuid references public.findings(id) on delete set null,
  title text not null,
  description text not null,
  owner_user_id uuid references auth.users(id),
  approver_user_id uuid references auth.users(id),
  due_at timestamptz,
  priority integer not null default 100 check (priority > 0),
  effort public.effort_level not null default 'm',
  severity public.risk_level not null,
  roadmap_phase smallint check (roadmap_phase between 1 and 3),
  status public.action_status not null default 'open',
  required_evidence text,
  completion_note text,
  risk_acceptance_reason text,
  risk_acceptance_expires_at timestamptz,
  completed_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists remediation_org_status_idx
  on public.remediation_actions(organization_id, status, due_at);

create table if not exists public.action_comments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  action_id uuid not null references public.remediation_actions(id) on delete cascade,
  author_user_id uuid not null references auth.users(id),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz
);

create table if not exists public.assessment_snapshots (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  template_key text not null,
  template_version text not null,
  scoring_engine_version text not null,
  regulatory_snapshot jsonb not null,
  assessment_payload jsonb not null,
  scoring_result jsonb not null,
  snapshot_sha256 text not null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  unique(assessment_id, snapshot_sha256)
);

create table if not exists public.report_jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  snapshot_id uuid not null references public.assessment_snapshots(id) on delete restrict,
  requested_by uuid not null references auth.users(id),
  report_type text not null default 'executive'
    check (report_type in ('executive','detailed','evidence','action_plan','comparison')),
  locale text not null check (locale in ('tr','en','fr')),
  status public.report_job_status not null default 'queued',
  idempotency_key text not null,
  attempts integer not null default 0,
  model_name text,
  error_code text,
  error_message_safe text,
  queued_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(organization_id, idempotency_key)
);

create index if not exists report_jobs_queue_idx
  on public.report_jobs(status, queued_at);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  snapshot_id uuid not null references public.assessment_snapshots(id) on delete restrict,
  report_job_id uuid not null unique references public.report_jobs(id) on delete restrict,
  title text not null,
  locale text not null check (locale in ('tr','en','fr')),
  assessment_label text not null default 'self_assessed'
    check (assessment_label in ('self_assessed','evidence_reviewed','independently_verified')),
  storage_bucket text not null default 'reports',
  storage_path text not null unique,
  sha256 text not null,
  engine_version text not null,
  template_version text not null,
  regulatory_snapshot jsonb not null,
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  generated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  organization_id uuid references public.organizations(id) on delete set null,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text,
  success boolean not null default true,
  correlation_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  ip_hash text,
  user_agent_hash text,
  created_at timestamptz not null default now()
);

create index if not exists audit_events_org_time_idx
  on public.audit_events(organization_id, created_at desc);

create table if not exists public.organization_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  email citext not null,
  role public.org_role not null,
  token_hash text not null unique,
  invited_by uuid not null references auth.users(id),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);


-- Update timestamp helper.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$ begin
  create trigger organizations_set_updated_at
  before update on public.organizations
  for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger memberships_set_updated_at
  before update on public.organization_memberships
  for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger assessments_set_updated_at
  before update on public.assessments
  for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger responses_set_updated_at
  before update on public.assessment_responses
  for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger vendors_set_updated_at
  before update on public.vendors
  for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger ai_systems_set_updated_at
  before update on public.ai_systems
  for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger findings_set_updated_at
  before update on public.findings
  for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger actions_set_updated_at
  before update on public.remediation_actions
  for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger report_jobs_set_updated_at
  before update on public.report_jobs
  for each row execute function public.set_updated_at();
exception when duplicate_object then null; end $$;