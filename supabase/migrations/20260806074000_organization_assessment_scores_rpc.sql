-- Returns every non-archived assessment score for one organization in a
-- single authenticated request.
--
-- The canonical calculation remains
-- calculate_assessment_score_for_current_user(uuid). This wrapper prevents
-- the browser from issuing one network request per assessment.

create or replace function public.calculate_organization_assessment_scores_for_current_user(
  p_organization_id uuid
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_result jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.'
      using errcode = '42501';
  end if;

  if p_organization_id is null then
    raise exception 'Organization is required.'
      using errcode = '22023';
  end if;

  if not exists (
    select 1
    from public.organization_memberships membership
    where membership.organization_id = p_organization_id
      and membership.user_id = v_user_id
      and membership.status = 'active'::public.membership_status
  ) then
    raise exception 'You do not have access to this organization.'
      using errcode = '42501';
  end if;

  with scored_assessments as (
    select
      assessment.updated_at,
      public.calculate_assessment_score_for_current_user(
        assessment.id
      ) as score
    from public.assessments assessment
    where assessment.organization_id = p_organization_id
      and assessment.archived_at is null
  )
  select coalesce(
    jsonb_agg(score order by updated_at desc),
    '[]'::jsonb
  )
  into v_result
  from scored_assessments;

  return v_result;
end;
$function$;

revoke all
on function public.calculate_organization_assessment_scores_for_current_user(uuid)
from public, anon;

grant execute
on function public.calculate_organization_assessment_scores_for_current_user(uuid)
to authenticated;

comment on function public.calculate_organization_assessment_scores_for_current_user(uuid)
is 'Returns deterministic maturity, coverage, exposure and category scores for all non-archived assessments in an organization, using the canonical single-assessment scoring function.';