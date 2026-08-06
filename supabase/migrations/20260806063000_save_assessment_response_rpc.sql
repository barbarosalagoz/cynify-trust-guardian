-- Secure, version-aware draft response saving for assessment questionnaires.

create or replace function public.save_assessment_response_for_current_user(
  p_assessment_id uuid,
  p_response_id uuid,
  p_response public.response_value,
  p_notes text default '',
  p_not_applicable_reason text default null,
  p_expected_version integer default null
)
returns table (
  response_id uuid,
  response_version integer,
  response_updated_at timestamptz,
  current_assessment_status public.assessment_status
)
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_organization_id uuid;
  v_assessment_status public.assessment_status;
  v_response_assessment_id uuid;
  v_response_organization_id uuid;
  v_clean_notes text := coalesce(p_notes, '');
  v_clean_na_reason text := nullif(btrim(coalesce(p_not_applicable_reason, '')), '');
  v_updated_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.'
      using errcode = '42501';
  end if;

  if p_assessment_id is null or p_response_id is null or p_response is null then
    raise exception 'Assessment, response row, and response value are required.'
      using errcode = '22023';
  end if;

  if char_length(v_clean_notes) > 5000 then
    raise exception 'Response notes cannot exceed 5000 characters.'
      using errcode = '22023';
  end if;

  if p_expected_version is not null and p_expected_version < 1 then
    raise exception 'Expected response version must be a positive integer.'
      using errcode = '22023';
  end if;

  if p_response = 'not_applicable'::public.response_value then
    if v_clean_na_reason is null or char_length(v_clean_na_reason) < 10 then
      raise exception 'Not applicable responses require a justification of at least 10 characters.'
        using errcode = '22023';
    end if;
  else
    v_clean_na_reason := null;
  end if;

  select
    assessment.organization_id,
    assessment.status
  into
    v_organization_id,
    v_assessment_status
  from public.assessments assessment
  where assessment.id = p_assessment_id
    and assessment.archived_at is null;

  if v_organization_id is null then
    raise exception 'Assessment was not found.'
      using errcode = '22023';
  end if;

  if not public.has_org_role(
    v_organization_id,
    array[
      'owner'::public.org_role,
      'admin'::public.org_role,
      'auditor'::public.org_role,
      'contributor'::public.org_role
    ]
  ) then
    raise exception 'You do not have permission to edit this assessment.'
      using errcode = '42501';
  end if;

  if v_assessment_status not in (
    'draft'::public.assessment_status,
    'in_progress'::public.assessment_status
  ) then
    raise exception 'Only draft or in-progress assessments can be edited.'
      using errcode = '55000';
  end if;

  select
    response.assessment_id,
    response.organization_id
  into
    v_response_assessment_id,
    v_response_organization_id
  from public.assessment_responses response
  where response.id = p_response_id;

  if v_response_assessment_id is null
     or v_response_assessment_id <> p_assessment_id
     or v_response_organization_id <> v_organization_id then
    raise exception 'The response row does not belong to this assessment.'
      using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_response_id::text));

  update public.assessment_responses response
  set
    response = p_response,
    notes = v_clean_notes,
    not_applicable_reason = v_clean_na_reason,
    updated_by = v_user_id,
    version = response.version + 1
  where response.id = p_response_id
    and response.assessment_id = p_assessment_id
    and (
      p_expected_version is null
      or response.version = p_expected_version
    )
  returning
    response.id,
    response.version,
    response.updated_at
  into
    response_id,
    response_version,
    response_updated_at;

  get diagnostics v_updated_count = row_count;

  if v_updated_count <> 1 then
    raise exception 'This response was changed elsewhere. Refresh the assessment and try again.'
      using errcode = '40001';
  end if;

  update public.assessments assessment
  set
    status = case
      when assessment.status = 'draft'::public.assessment_status
        then 'in_progress'::public.assessment_status
      else assessment.status
    end,
    updated_at = now(),
    lock_version = assessment.lock_version + 1
  where assessment.id = p_assessment_id
  returning assessment.status
  into current_assessment_status;

  insert into public.audit_events (
    organization_id,
    actor_user_id,
    action,
    resource_type,
    resource_id,
    success,
    metadata
  )
  values (
    v_organization_id,
    v_user_id,
    'assessment.response.saved',
    'assessment_response',
    p_response_id::text,
    true,
    jsonb_build_object(
      'assessment_id', p_assessment_id,
      'response_value', p_response,
      'response_version', response_version
    )
  );

  return next;
end;
$function$;

revoke all
on function public.save_assessment_response_for_current_user(
  uuid,
  uuid,
  public.response_value,
  text,
  text,
  integer
)
from public, anon;

grant execute
on function public.save_assessment_response_for_current_user(
  uuid,
  uuid,
  public.response_value,
  text,
  text,
  integer
)
to authenticated;

comment on function public.save_assessment_response_for_current_user(
  uuid,
  uuid,
  public.response_value,
  text,
  text,
  integer
)
is 'Saves one editable assessment response with optimistic version checking, audit logging, and automatic draft-to-in-progress transition.';