-- Cynify evidence upload security foundation.
--
-- Two-phase flow:
-- 1. Authenticated user reserves metadata through
--    create_evidence_upload_for_current_user().
-- 2. Browser uploads the object to the returned generated path through the
--    Supabase Storage API with upsert=false.
--
-- A pending object cannot be selected/downloaded. A trusted scanner service
-- must set scan_status='clean' after validating the real file contents.
-- This migration does not pretend that a client-declared MIME type is a scan.

-- ---------------------------------------------------------------------------
-- Private bucket configuration
-- ---------------------------------------------------------------------------

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'evidence',
  'evidence',
  false,
  10485760,
  array[
    'application/pdf',
    'image/png',
    'image/jpeg',
    'text/plain',
    'text/csv',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]::text[]
)
on conflict (id) do update
set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- Cross-table scope validation
-- ---------------------------------------------------------------------------

create or replace function public.validate_evidence_file_scope()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
begin
  if new.storage_bucket <> 'evidence' then
    raise exception 'Evidence must use the private evidence bucket.'
      using errcode = '22023';
  end if;

  if split_part(new.storage_path, '/', 1) <> new.organization_id::text then
    raise exception 'Evidence storage path organization does not match metadata.'
      using errcode = '23514';
  end if;

  if split_part(new.storage_path, '/', 2) <> new.id::text then
    raise exception 'Evidence storage path resource does not match metadata.'
      using errcode = '23514';
  end if;

  if split_part(new.storage_path, '/', 3) = '' then
    raise exception 'Evidence storage path must include a generated filename.'
      using errcode = '23514';
  end if;

  if new.size_bytes <= 0 or new.size_bytes > 10485760 then
    raise exception 'Evidence file size must be between 1 byte and 10 MB.'
      using errcode = '22023';
  end if;

  if new.assessment_id is not null and not exists (
    select 1
    from public.assessments assessment
    where assessment.id = new.assessment_id
      and assessment.organization_id = new.organization_id
  ) then
    raise exception 'Evidence assessment does not belong to the organization.'
      using errcode = '23514';
  end if;

  return new;
end;
$function$;

drop trigger if exists validate_evidence_file_scope_trigger
on public.evidence_files;

create trigger validate_evidence_file_scope_trigger
before insert or update
on public.evidence_files
for each row
execute function public.validate_evidence_file_scope();

create or replace function public.validate_response_evidence_link_scope()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_response_organization_id uuid;
  v_response_assessment_id uuid;
  v_evidence_organization_id uuid;
  v_evidence_assessment_id uuid;
begin
  select
    response.organization_id,
    response.assessment_id
  into
    v_response_organization_id,
    v_response_assessment_id
  from public.assessment_responses response
  where response.id = new.response_id;

  if not found then
    raise exception 'Assessment response was not found.'
      using errcode = '23503';
  end if;

  select
    evidence.organization_id,
    evidence.assessment_id
  into
    v_evidence_organization_id,
    v_evidence_assessment_id
  from public.evidence_files evidence
  where evidence.id = new.evidence_id
    and evidence.deleted_at is null;

  if not found then
    raise exception 'Evidence record was not found.'
      using errcode = '23503';
  end if;

  if new.organization_id <> v_response_organization_id
     or new.organization_id <> v_evidence_organization_id then
    raise exception 'Evidence link organization does not match its resources.'
      using errcode = '23514';
  end if;

  if v_evidence_assessment_id is null
     or v_evidence_assessment_id <> v_response_assessment_id then
    raise exception 'Evidence and response must belong to the same assessment.'
      using errcode = '23514';
  end if;

  return new;
end;
$function$;

drop trigger if exists validate_response_evidence_link_scope_trigger
on public.response_evidence_links;

create trigger validate_response_evidence_link_scope_trigger
before insert or update
on public.response_evidence_links
for each row
execute function public.validate_response_evidence_link_scope();

-- ---------------------------------------------------------------------------
-- Secure metadata reservation RPC
-- ---------------------------------------------------------------------------

create or replace function public.create_evidence_upload_for_current_user(
  p_organization_id uuid,
  p_original_name text,
  p_declared_mime_type text,
  p_size_bytes bigint,
  p_assessment_id uuid default null,
  p_response_id uuid default null,
  p_document_type text default null,
  p_confidentiality text default 'confidential',
  p_issued_at date default null,
  p_review_due_at date default null,
  p_expires_at date default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_evidence_id uuid := gen_random_uuid();
  v_original_name text := btrim(coalesce(p_original_name, ''));
  v_mime_type text := lower(
    split_part(btrim(coalesce(p_declared_mime_type, '')), ';', 1)
  );
  v_extension text;
  v_storage_path text;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.'
      using errcode = '42501';
  end if;

  if p_organization_id is null then
    raise exception 'Organization is required.'
      using errcode = '22023';
  end if;

  if not public.has_org_role(
    p_organization_id,
    array[
      'owner',
      'admin',
      'auditor',
      'reviewer',
      'contributor'
    ]::public.org_role[]
  ) then
    raise exception 'You do not have permission to upload evidence.'
      using errcode = '42501';
  end if;

  if char_length(v_original_name) < 1
     or char_length(v_original_name) > 255 then
    raise exception 'Original filename must contain 1 to 255 characters.'
      using errcode = '22023';
  end if;

  if p_size_bytes is null
     or p_size_bytes <= 0
     or p_size_bytes > 10485760 then
    raise exception 'Evidence file size must be between 1 byte and 10 MB.'
      using errcode = '22023';
  end if;

  v_extension := case v_mime_type
    when 'application/pdf' then 'pdf'
    when 'image/png' then 'png'
    when 'image/jpeg' then 'jpg'
    when 'text/plain' then 'txt'
    when 'text/csv' then 'csv'
    when 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      then 'docx'
    when 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      then 'xlsx'
    else null
  end;

  if v_extension is null then
    raise exception 'This evidence file type is not allowed.'
      using errcode = '22023';
  end if;

  if p_confidentiality not in ('internal', 'confidential', 'restricted') then
    raise exception 'Invalid evidence confidentiality.'
      using errcode = '22023';
  end if;

  if p_document_type is not null
     and char_length(btrim(p_document_type)) > 100 then
    raise exception 'Document type cannot exceed 100 characters.'
      using errcode = '22023';
  end if;

  if p_issued_at is not null
     and p_review_due_at is not null
     and p_review_due_at < p_issued_at then
    raise exception 'Review date cannot be earlier than issue date.'
      using errcode = '22023';
  end if;

  if p_issued_at is not null
     and p_expires_at is not null
     and p_expires_at < p_issued_at then
    raise exception 'Expiry date cannot be earlier than issue date.'
      using errcode = '22023';
  end if;

  if p_assessment_id is not null and not exists (
    select 1
    from public.assessments assessment
    where assessment.id = p_assessment_id
      and assessment.organization_id = p_organization_id
      and assessment.archived_at is null
  ) then
    raise exception 'Assessment was not found in this organization.'
      using errcode = '42501';
  end if;

  if p_response_id is not null then
    if p_assessment_id is null then
      raise exception 'Assessment is required when linking evidence to a response.'
        using errcode = '22023';
    end if;

    if not exists (
      select 1
      from public.assessment_responses response
      where response.id = p_response_id
        and response.organization_id = p_organization_id
        and response.assessment_id = p_assessment_id
    ) then
      raise exception 'Assessment response was not found in the requested scope.'
        using errcode = '42501';
    end if;
  end if;

  v_storage_path :=
    p_organization_id::text
    || '/'
    || v_evidence_id::text
    || '/evidence.'
    || v_extension;

  insert into public.evidence_files (
    id,
    organization_id,
    assessment_id,
    uploaded_by,
    storage_bucket,
    storage_path,
    original_name,
    declared_mime_type,
    size_bytes,
    scan_status,
    review_status,
    document_type,
    confidentiality,
    issued_at,
    review_due_at,
    expires_at
  )
  values (
    v_evidence_id,
    p_organization_id,
    p_assessment_id,
    v_user_id,
    'evidence',
    v_storage_path,
    v_original_name,
    v_mime_type,
    p_size_bytes,
    'pending',
    'uploaded',
    nullif(btrim(p_document_type), ''),
    p_confidentiality,
    p_issued_at,
    p_review_due_at,
    p_expires_at
  );

  if p_response_id is not null then
    insert into public.response_evidence_links (
      organization_id,
      response_id,
      evidence_id,
      linked_by
    )
    values (
      p_organization_id,
      p_response_id,
      v_evidence_id,
      v_user_id
    );
  end if;

  return jsonb_build_object(
    'evidence_id', v_evidence_id,
    'storage_bucket', 'evidence',
    'storage_path', v_storage_path,
    'scan_status', 'pending',
    'review_status', 'uploaded',
    'max_size_bytes', 10485760
  );
end;
$function$;

create or replace function public.cancel_evidence_upload_for_current_user(
  p_evidence_id uuid
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_evidence public.evidence_files%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.'
      using errcode = '42501';
  end if;

  select *
  into v_evidence
  from public.evidence_files evidence
  where evidence.id = p_evidence_id
  for update;

  if not found or v_evidence.deleted_at is not null then
    return false;
  end if;

  if v_evidence.uploaded_by <> v_user_id
     and not public.has_org_role(
       v_evidence.organization_id,
       array['owner', 'admin', 'auditor']::public.org_role[]
     ) then
    raise exception 'You do not have permission to cancel this upload.'
      using errcode = '42501';
  end if;

  if v_evidence.scan_status not in ('pending', 'failed', 'quarantined') then
    raise exception 'This upload can no longer be cancelled.'
      using errcode = '55000';
  end if;

  delete from public.response_evidence_links
  where evidence_id = p_evidence_id;

  update public.evidence_files
  set
    review_status = 'deleted',
    deleted_at = now()
  where id = p_evidence_id;

  return true;
end;
$function$;

revoke all
on function public.create_evidence_upload_for_current_user(
  uuid,
  text,
  text,
  bigint,
  uuid,
  uuid,
  text,
  text,
  date,
  date,
  date
)
from public, anon;

grant execute
on function public.create_evidence_upload_for_current_user(
  uuid,
  text,
  text,
  bigint,
  uuid,
  uuid,
  text,
  text,
  date,
  date,
  date
)
to authenticated;

revoke all
on function public.cancel_evidence_upload_for_current_user(uuid)
from public, anon;

grant execute
on function public.cancel_evidence_upload_for_current_user(uuid)
to authenticated;

-- Force browser writes through the validated RPCs.
revoke insert, update, delete
on public.evidence_files
from authenticated;

revoke insert, update, delete
on public.response_evidence_links
from authenticated;

grant select
on public.evidence_files, public.response_evidence_links
to authenticated;

-- ---------------------------------------------------------------------------
-- Storage object RLS
-- ---------------------------------------------------------------------------

drop policy if exists storage_evidence_select_member
on storage.objects;

create policy storage_evidence_select_clean_member
on storage.objects
for select
to authenticated
using (
  bucket_id = 'evidence'
  and exists (
    select 1
    from public.evidence_files evidence
    where evidence.storage_bucket = bucket_id
      and evidence.storage_path = name
      and evidence.organization_id =
        public.storage_path_org_id(name)
      and evidence.deleted_at is null
      and evidence.scan_status = 'clean'
      and evidence.review_status <> 'deleted'
      and public.is_org_member(evidence.organization_id)
  )
);

drop policy if exists storage_evidence_insert_contributor
on storage.objects;

create policy storage_evidence_insert_reserved_upload
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'evidence'
  and exists (
    select 1
    from public.evidence_files evidence
    where evidence.storage_bucket = bucket_id
      and evidence.storage_path = name
      and evidence.organization_id =
        public.storage_path_org_id(name)
      and evidence.uploaded_by = auth.uid()
      and evidence.deleted_at is null
      and evidence.scan_status = 'pending'
      and public.has_org_role(
        evidence.organization_id,
        array[
          'owner',
          'admin',
          'auditor',
          'reviewer',
          'contributor'
        ]::public.org_role[]
      )
  )
);

drop policy if exists storage_evidence_delete_privileged
on storage.objects;

create policy storage_evidence_delete_privileged
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'evidence'
  and exists (
    select 1
    from public.evidence_files evidence
    where evidence.storage_bucket = bucket_id
      and evidence.storage_path = name
      and evidence.organization_id =
        public.storage_path_org_id(name)
      and public.has_org_role(
        evidence.organization_id,
        array['owner', 'admin', 'auditor']::public.org_role[]
      )
  )
);

comment on function public.create_evidence_upload_for_current_user(
  uuid,
  text,
  text,
  bigint,
  uuid,
  uuid,
  text,
  text,
  date,
  date,
  date
)
is 'Reserves organization-scoped evidence metadata and a generated private Storage path. The object remains unreadable until a trusted scanner marks it clean.';

comment on function public.cancel_evidence_upload_for_current_user(uuid)
is 'Soft-cancels a pending, failed, or quarantined evidence reservation. Storage object cleanup must use the Storage API.';