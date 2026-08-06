-- Cynify AI Governance Workspace
-- Draft RLS and Storage policies.
-- Apply after 06_database_schema.sql.
-- Test with at least two organizations and every role.

create or replace function public.is_org_member(p_organization_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_memberships m
    where m.organization_id = p_organization_id
      and m.user_id = auth.uid()
      and m.status = 'active'
  );
$$;

create or replace function public.has_org_role(
  p_organization_id uuid,
  p_roles public.org_role[]
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_memberships m
    where m.organization_id = p_organization_id
      and m.user_id = auth.uid()
      and m.status = 'active'
      and m.role = any(p_roles)
  );
$$;

revoke all on function public.is_org_member(uuid) from public;
revoke all on function public.has_org_role(uuid, public.org_role[]) from public;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.has_org_role(uuid, public.org_role[]) to authenticated;


create or replace function public.storage_path_org_id(p_name text)
returns uuid
language plpgsql
stable
security invoker
set search_path = public
as $$
declare
  v_first text;
begin
  v_first := split_part(p_name, '/', 1);
  if v_first !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    return null;
  end if;
  return v_first::uuid;
exception when others then
  return null;
end;
$$;

grant execute on function public.storage_path_org_id(text) to authenticated;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.organization_settings enable row level security;
alter table public.assessment_templates enable row level security;
alter table public.assessment_categories enable row level security;
alter table public.assessment_questions enable row level security;
alter table public.controls enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_responses enable row level security;
alter table public.evidence_files enable row level security;
alter table public.response_evidence_links enable row level security;
alter table public.vendors enable row level security;
alter table public.ai_systems enable row level security;
alter table public.regulatory_sources enable row level security;
alter table public.control_regulation_mappings enable row level security;
alter table public.findings enable row level security;
alter table public.remediation_actions enable row level security;
alter table public.action_comments enable row level security;
alter table public.assessment_snapshots enable row level security;
alter table public.report_jobs enable row level security;
alter table public.reports enable row level security;
alter table public.audit_events enable row level security;
alter table public.organization_invitations enable row level security;

-- Profiles
create policy profiles_select_self
on public.profiles for select
to authenticated
using (id = auth.uid());

create policy profiles_update_self
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- Organizations
create policy organizations_select_member
on public.organizations for select
to authenticated
using (public.is_org_member(id));

create policy organizations_update_privileged
on public.organizations for update
to authenticated
using (public.has_org_role(id, array['owner','admin']::public.org_role[]))
with check (public.has_org_role(id, array['owner','admin']::public.org_role[]));

-- Memberships
create policy memberships_select_member
on public.organization_memberships for select
to authenticated
using (public.is_org_member(organization_id));


-- Membership mutation is intentionally not exposed to authenticated clients.
-- Use audited Edge Functions for invitations, role changes, suspension,
-- ownership transfer and removal. Those functions must protect the last owner
-- and prevent admins from granting the owner role.

-- Organization settings
create policy org_settings_select_member
on public.organization_settings for select
to authenticated
using (public.is_org_member(organization_id));

create policy org_settings_manage_privileged
on public.organization_settings for all
to authenticated
using (public.has_org_role(organization_id, array['owner','admin']::public.org_role[]))
with check (public.has_org_role(organization_id, array['owner','admin']::public.org_role[]));

-- Published global templates and org-specific templates.
create policy templates_select_available
on public.assessment_templates for select
to authenticated
using (
  is_published = true
  and (
    scope_organization_id is null
    or public.is_org_member(scope_organization_id)
  )
);

create policy categories_select_available
on public.assessment_categories for select
to authenticated
using (
  exists (
    select 1
    from public.assessment_templates t
    where t.id = template_id
      and t.is_published = true
      and (t.scope_organization_id is null or public.is_org_member(t.scope_organization_id))
  )
);

create policy questions_select_available
on public.assessment_questions for select
to authenticated
using (
  exists (
    select 1
    from public.assessment_templates t
    where t.id = template_id
      and t.is_published = true
      and (t.scope_organization_id is null or public.is_org_member(t.scope_organization_id))
  )
);

create policy controls_select_authenticated
on public.controls for select
to authenticated
using (active = true);

-- Assessments
create policy assessments_select_member
on public.assessments for select
to authenticated
using (public.is_org_member(organization_id));

create policy assessments_insert_contributor
on public.assessments for insert
to authenticated
with check (
  created_by = auth.uid()
  and public.has_org_role(
    organization_id,
    array['owner','admin','auditor','contributor']::public.org_role[]
  )
);

create policy assessments_update_contributor
on public.assessments for update
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
);

create policy assessments_delete_privileged_draft
on public.assessments for delete
to authenticated
using (
  status = 'draft'
  and public.has_org_role(
    organization_id,
    array['owner','admin','auditor']::public.org_role[]
  )
);

-- Responses
create policy responses_select_member
on public.assessment_responses for select
to authenticated
using (public.is_org_member(organization_id));

create policy responses_insert_contributor
on public.assessment_responses for insert
to authenticated
with check (
  updated_by = auth.uid()
  and public.has_org_role(
    organization_id,
    array['owner','admin','auditor','contributor']::public.org_role[]
  )
);

create policy responses_update_contributor_reviewer
on public.assessment_responses for update
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
);

-- Evidence metadata
create policy evidence_select_member
on public.evidence_files for select
to authenticated
using (public.is_org_member(organization_id) and deleted_at is null);

create policy evidence_insert_contributor
on public.evidence_files for insert
to authenticated
with check (
  uploaded_by = auth.uid()
  and public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
);

create policy evidence_update_reviewer
on public.evidence_files for update
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer']::public.org_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer']::public.org_role[]
  )
);

create policy evidence_links_select_member
on public.response_evidence_links for select
to authenticated
using (public.is_org_member(organization_id));

create policy evidence_links_manage_contributor
on public.response_evidence_links for all
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
);

-- Vendors and AI systems
create policy vendors_select_member
on public.vendors for select
to authenticated
using (public.is_org_member(organization_id));

create policy vendors_manage_auditor
on public.vendors for all
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer']::public.org_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer']::public.org_role[]
  )
);

create policy systems_select_member
on public.ai_systems for select
to authenticated
using (public.is_org_member(organization_id));

create policy systems_manage_auditor
on public.ai_systems for all
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer']::public.org_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer']::public.org_role[]
  )
);

-- Regulatory sources and mappings: authenticated read only.
-- Writes should be performed by a protected internal admin service.
create policy regulatory_sources_select
on public.regulatory_sources for select
to authenticated
using (review_status in ('internal_review','counsel_reviewed'));

create policy control_mappings_select
on public.control_regulation_mappings for select
to authenticated
using (review_status in ('internal_review','counsel_reviewed'));

-- Findings
create policy findings_select_member
on public.findings for select
to authenticated
using (public.is_org_member(organization_id));

create policy findings_manage_auditor
on public.findings for all
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer']::public.org_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer']::public.org_role[]
  )
);

-- Actions
create policy actions_select_member
on public.remediation_actions for select
to authenticated
using (public.is_org_member(organization_id));

create policy actions_insert_contributor
on public.remediation_actions for insert
to authenticated
with check (
  created_by = auth.uid()
  and public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
);

create policy actions_update_member
on public.remediation_actions for update
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
)
with check (
  public.has_org_role(
    organization_id,
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
);

create policy comments_select_member
on public.action_comments for select
to authenticated
using (public.is_org_member(organization_id) and deleted_at is null);

create policy comments_insert_member
on public.action_comments for insert
to authenticated
with check (
  author_user_id = auth.uid()
  and public.is_org_member(organization_id)
);

create policy comments_update_own
on public.action_comments for update
to authenticated
using (author_user_id = auth.uid())
with check (author_user_id = auth.uid());

-- Immutable snapshots
create policy snapshots_select_member
on public.assessment_snapshots for select
to authenticated
using (public.is_org_member(organization_id));

create policy snapshots_insert_auditor
on public.assessment_snapshots for insert
to authenticated
with check (
  created_by = auth.uid()
  and public.has_org_role(
    organization_id,
    array['owner','admin','auditor']::public.org_role[]
  )
);

-- Report jobs
create policy report_jobs_select_member
on public.report_jobs for select
to authenticated
using (public.is_org_member(organization_id));

create policy report_jobs_insert_auditor
on public.report_jobs for insert
to authenticated
with check (
  requested_by = auth.uid()
  and public.has_org_role(
    organization_id,
    array['owner','admin','auditor']::public.org_role[]
  )
);

-- No client update policy for report jobs. Worker/service updates them.

-- Reports
create policy reports_select_member
on public.reports for select
to authenticated
using (public.is_org_member(organization_id) and deleted_at is null);

-- Audit log: selected privileged roles may read. No client insert/update/delete.
create policy audit_events_select_privileged
on public.audit_events for select
to authenticated
using (
  organization_id is not null
  and public.has_org_role(
    organization_id,
    array['owner','admin','auditor']::public.org_role[]
  )
);

-- Invitations
create policy invitations_select_privileged
on public.organization_invitations for select
to authenticated
using (
  public.has_org_role(
    organization_id,
    array['owner','admin']::public.org_role[]
  )
);


-- Invitation insert/update/revoke is performed only by audited Edge Functions.

-- Storage policies
-- Create private buckets: evidence, reports, quarantine.
-- Path convention: <organization_id>/<resource_id>/<generated-filename>
-- Do not use original filenames as object paths.

create policy storage_evidence_select_member
on storage.objects for select
to authenticated
using (
  bucket_id = 'evidence'
  and public.is_org_member(public.storage_path_org_id(name))
);

create policy storage_evidence_insert_contributor
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'evidence'
  and public.has_org_role(
    public.storage_path_org_id(name),
    array['owner','admin','auditor','reviewer','contributor']::public.org_role[]
  )
);

create policy storage_evidence_delete_privileged
on storage.objects for delete
to authenticated
using (
  bucket_id = 'evidence'
  and public.has_org_role(
    public.storage_path_org_id(name),
    array['owner','admin','auditor']::public.org_role[]
  )
);

create policy storage_reports_select_member
on storage.objects for select
to authenticated
using (
  bucket_id = 'reports'
  and public.is_org_member(public.storage_path_org_id(name))
);

-- No authenticated insert/update policy for reports or quarantine.
-- Only the report worker / scanner service should write them.

-- Important follow-up database constraints/triggers:
-- 1. Prevent deleting or demoting the last active owner.
-- 2. Prevent contributors from modifying submitted/approved assessments.
-- 3. Prevent users from approving their own response/evidence when separation
--    of duties is enabled.
-- 4. Validate organization_id consistency across assessment/response/evidence.
-- 5. Make assessment snapshots and issued reports immutable.
-- 6. Create append-only audit triggers using a service-owned function.