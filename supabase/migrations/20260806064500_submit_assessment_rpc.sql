-- Securely submits an assessment after validating its required responses.

create or replace function public.submit_assessment_for_current_user(
  p_assessment_id uuid,
  p_expected_lock_version integer default null
)
returns table (
  assessment_id uuid,
  assessment_status public.assessment_status,
  submitted_at timestamptz,
  answered_count integer,
  total_question_count integer
)
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_organization_id uuid;
  v_template_id uuid;
  v_current_status public.assessment_status;
  v_current_lock_version integer;
  v_required_count integer;
  v_unanswered_required_count integer;
  v_response_count integer;
  v_submitted_at timestamptz;
  v_updated_count integer;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.'
      using errcode = '42501';
  end if;

  if p_assessment_id is null then
    raise exception 'Assessment is required.'
      using errcode = '22023';
  end if;

  if p_expected_lock_version is not null and p_expected_lock_version < 0 then
    raise exception 'Expected lock version cannot be negative.'
      using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_assessment_id::text));

  select
    assessment.organization_id,
    assessment.template_id,
    assessment.status,
    assessment.lock_version
  into
    v_organization_id,
    v_template_id,
    v_current_status,
    v_current_lock_version
  from public.assessments assessment
  where assessment.id = p_assessment_id
    and assessment.archived_at is null
  for update;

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
    raise exception 'You do not have permission to submit this assessment.'
      using errcode = '42501';
  end if;

  if v_current_status not in (
    'draft'::public.assessment_status,
    'in_progress'::public.assessment_status
  ) then
    raise exception 'Only draft or in-progress assessments can be submitted.'
      using errcode = '55000';
  end if;

  if p_expected_lock_version is not null
     and v_current_lock_version <> p_expected_lock_version then
    raise exception 'This assessment changed elsewhere. Refresh it and try again.'
      using errcode = '40001';
  end if;

  select count(*)
    into total_question_count
  from public.assessment_questions question
  where question.template_id = v_template_id
    and question.active = true;

  if total_question_count < 1 then
    raise exception 'The assessment template has no active questions.'
      using errcode = '22023';
  end if;

  select count(*)
    into v_required_count
  from public.assessment_questions question
  where question.template_id = v_template_id
    and question.active = true
    and question.required = true;

  select count(*)
    into v_response_count
  from public.assessment_responses response
  where response.organization_id = v_organization_id
    and response.assessment_id = p_assessment_id;

  if v_response_count <> total_question_count then
    raise exception
      'Assessment response set is incomplete: expected % rows but found %.',
      total_question_count,
      v_response_count
      using errcode = '55000';
  end if;

  select count(*)
    into v_unanswered_required_count
  from public.assessment_questions question
  left join public.assessment_responses response
    on response.question_id = question.id
   and response.assessment_id = p_assessment_id
   and response.organization_id = v_organization_id
  where question.template_id = v_template_id
    and question.active = true
    and question.required = true
    and (
      response.id is null
      or response.response = 'not_assessed'::public.response_value
    );

  if v_unanswered_required_count > 0 then
    raise exception
      'Complete all required questions before submission. Remaining: %.',
      v_unanswered_required_count
      using errcode = '22023';
  end if;

  select count(*)
    into answered_count
  from public.assessment_responses response
  where response.organization_id = v_organization_id
    and response.assessment_id = p_assessment_id
    and response.response <> 'not_assessed'::public.response_value;

  update public.assessments assessment
  set
    status = 'submitted'::public.assessment_status,
    submitted_at = now(),
    updated_at = now(),
    lock_version = assessment.lock_version + 1
  where assessment.id = p_assessment_id
    and assessment.status in (
      'draft'::public.assessment_status,
      'in_progress'::public.assessment_status
    )
    and (
      p_expected_lock_version is null
      or assessment.lock_version = p_expected_lock_version
    )
  returning
    assessment.id,
    assessment.status,
    assessment.submitted_at
  into
    assessment_id,
    assessment_status,
    v_submitted_at;

  get diagnostics v_updated_count = row_count;

  if v_updated_count <> 1 then
    raise exception 'This assessment changed elsewhere. Refresh it and try again.'
      using errcode = '40001';
  end if;

  submitted_at := v_submitted_at;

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
    'assessment.submitted',
    'assessment',
    p_assessment_id::text,
    true,
    jsonb_build_object(
      'answered_count', answered_count,
      'required_question_count', v_required_count,
      'total_question_count', total_question_count,
      'previous_status', v_current_status,
      'previous_lock_version', v_current_lock_version
    )
  );

  return next;
end;
$function$;

revoke all
on function public.submit_assessment_for_current_user(
  uuid,
  integer
)
from public, anon;

grant execute
on function public.submit_assessment_for_current_user(
  uuid,
  integer
)
to authenticated;

comment on function public.submit_assessment_for_current_user(
  uuid,
  integer
)
is 'Validates required responses, locks an editable assessment as submitted, and records an audit event.';