-- Atomically creates an organization assessment and its initial response rows.

create or replace function public.create_assessment_for_current_user(
  p_organization_id uuid,
  p_template_key text,
  p_template_version text,
  p_name text,
  p_locale text default 'tr',
  p_due_at timestamptz default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_template_id uuid;
  v_assessment_id uuid;
  v_name text := btrim(coalesce(p_name, ''));
  v_template_key text := btrim(coalesce(p_template_key, ''));
  v_template_version text := btrim(coalesce(p_template_version, ''));
  v_locale text := lower(btrim(coalesce(p_locale, 'tr')));
  v_expected_question_count integer;
  v_created_response_count integer;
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
      'owner'::public.org_role,
      'admin'::public.org_role,
      'auditor'::public.org_role,
      'contributor'::public.org_role
    ]
  ) then
    raise exception 'You do not have permission to create assessments for this organization.'
      using errcode = '42501';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 200 then
    raise exception 'Assessment name must contain between 2 and 200 characters.'
      using errcode = '22023';
  end if;

  if char_length(v_template_key) < 2 or char_length(v_template_version) < 1 then
    raise exception 'A valid assessment template is required.'
      using errcode = '22023';
  end if;

  if v_locale not in ('tr', 'en', 'fr') then
    raise exception 'Unsupported assessment locale.'
      using errcode = '22023';
  end if;

  if p_due_at is not null and p_due_at <= now() then
    raise exception 'Assessment due date must be in the future.'
      using errcode = '22023';
  end if;

  select template.id
    into v_template_id
  from public.assessment_templates template
  where template.key = v_template_key
    and template.version = v_template_version
    and template.is_published = true
    and template.retired_at is null
    and (
      template.scope_organization_id is null
      or template.scope_organization_id = p_organization_id
    )
  order by
    case
      when template.scope_organization_id = p_organization_id then 0
      else 1
    end
  limit 1;

  if v_template_id is null then
    raise exception 'The requested published assessment template was not found.'
      using errcode = '22023';
  end if;

  select count(*)
    into v_expected_question_count
  from public.assessment_questions question
  where question.template_id = v_template_id
    and question.active = true;

  if v_expected_question_count < 1 then
    raise exception 'The requested assessment template has no active questions.'
      using errcode = '22023';
  end if;

  -- Serializes rapid repeated submissions from the same user for this organization.
  perform pg_advisory_xact_lock(
    hashtext(v_user_id::text || ':' || p_organization_id::text)
  );

  insert into public.assessments (
    organization_id,
    template_id,
    name,
    status,
    locale,
    owner_user_id,
    due_at,
    started_at,
    created_by
  )
  values (
    p_organization_id,
    v_template_id,
    v_name,
    'draft'::public.assessment_status,
    v_locale,
    v_user_id,
    p_due_at,
    now(),
    v_user_id
  )
  returning id into v_assessment_id;

  insert into public.assessment_responses (
    organization_id,
    assessment_id,
    question_id,
    response,
    notes,
    updated_by
  )
  select
    p_organization_id,
    v_assessment_id,
    question.id,
    'not_assessed'::public.response_value,
    '',
    v_user_id
  from public.assessment_questions question
  where question.template_id = v_template_id
    and question.active = true
  order by question.category_id, question.position;

  get diagnostics v_created_response_count = row_count;

  if v_created_response_count <> v_expected_question_count then
    raise exception
      'Assessment initialization failed: expected % responses but created %.',
      v_expected_question_count,
      v_created_response_count;
  end if;

  return v_assessment_id;
end;
$function$;

revoke all
on function public.create_assessment_for_current_user(
  uuid,
  text,
  text,
  text,
  text,
  timestamptz
)
from public, anon;

grant execute
on function public.create_assessment_for_current_user(
  uuid,
  text,
  text,
  text,
  text,
  timestamptz
)
to authenticated;

comment on function public.create_assessment_for_current_user(
  uuid,
  text,
  text,
  text,
  text,
  timestamptz
)
is 'Atomically creates a draft assessment and one not_assessed response row for every active template question.';