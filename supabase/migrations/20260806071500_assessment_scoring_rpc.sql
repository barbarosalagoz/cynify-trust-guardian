-- Deterministic maturity and coverage scoring for live assessments.
--
-- Scoring rules:
--   implemented      = 1.0
--   partial          = 0.5
--   not_implemented  = 0.0
--   not_assessed     = 0.0 for maturity, incomplete for coverage
--   not_applicable   = excluded from maturity and coverage
--
-- Category and question weights are read from the versioned assessment
-- template in the database. The browser never supplies score values.

create or replace function public.calculate_assessment_score_for_current_user(
  p_assessment_id uuid
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_organization_id uuid;
  v_template_id uuid;
  v_template_key text;
  v_template_version text;
  v_scoring_engine_version text;
  v_assessment_status public.assessment_status;
  v_result jsonb;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.'
      using errcode = '42501';
  end if;

  if p_assessment_id is null then
    raise exception 'Assessment is required.'
      using errcode = '22023';
  end if;

  select
    assessment.organization_id,
    assessment.template_id,
    assessment.status,
    template.key,
    template.version,
    template.scoring_engine_version
  into
    v_organization_id,
    v_template_id,
    v_assessment_status,
    v_template_key,
    v_template_version,
    v_scoring_engine_version
  from public.assessments assessment
  join public.assessment_templates template
    on template.id = assessment.template_id
  where assessment.id = p_assessment_id
    and assessment.archived_at is null;

  if v_organization_id is null then
    raise exception 'Assessment was not found.'
      using errcode = '22023';
  end if;

  if not exists (
    select 1
    from public.organization_memberships membership
    where membership.organization_id = v_organization_id
      and membership.user_id = v_user_id
      and membership.status = 'active'::public.membership_status
  ) then
    raise exception 'You do not have access to this assessment.'
      using errcode = '42501';
  end if;

  with raw_categories as (
    select
      category.id as category_id,
      category.key as category_key,
      category.position,
      category.weight as category_weight,
      category.title,
      count(question.id)::integer as total_question_count,
      count(question.id) filter (
        where coalesce(response.response, 'not_assessed'::public.response_value)
          in (
            'implemented'::public.response_value,
            'partial'::public.response_value,
            'not_implemented'::public.response_value
          )
      )::integer as answered_count,
      count(question.id) filter (
        where coalesce(
          response.response,
          'not_assessed'::public.response_value
        ) = 'not_assessed'::public.response_value
      )::integer as not_assessed_count,
      count(question.id) filter (
        where response.response = 'not_applicable'::public.response_value
      )::integer as not_applicable_count,
      sum(
        case
          when response.response = 'not_applicable'::public.response_value
            then 0::numeric
          else question.weight
        end
      ) as maturity_weight_total,
      sum(
        case coalesce(
          response.response,
          'not_assessed'::public.response_value
        )
          when 'implemented'::public.response_value
            then question.weight
          when 'partial'::public.response_value
            then question.weight * 0.5::numeric
          else 0::numeric
        end
      ) as maturity_weight_earned
    from public.assessment_categories category
    join public.assessment_questions question
      on question.category_id = category.id
     and question.template_id = v_template_id
     and question.active = true
    left join public.assessment_responses response
      on response.assessment_id = p_assessment_id
     and response.question_id = question.id
     and response.organization_id = v_organization_id
    where category.template_id = v_template_id
    group by
      category.id,
      category.key,
      category.position,
      category.weight,
      category.title
  ),
  category_scores as (
    select
      category_id,
      category_key,
      position,
      category_weight,
      title,
      total_question_count,
      answered_count,
      not_assessed_count,
      not_applicable_count,
      (answered_count + not_assessed_count)::integer
        as applicable_question_count,
      round(
        case
          when maturity_weight_total > 0
            then maturity_weight_earned / maturity_weight_total * 100::numeric
          else 0::numeric
        end,
        1
      ) as maturity,
      round(
        case
          when answered_count + not_assessed_count > 0
            then answered_count::numeric
              / (answered_count + not_assessed_count)::numeric
              * 100::numeric
          else 100::numeric
        end,
        1
      ) as coverage
    from raw_categories
  ),
  overall as (
    select
      round(
        coalesce(
          sum(maturity * category_weight)
            / nullif(sum(category_weight), 0::numeric),
          0::numeric
        ),
        1
      ) as overall_maturity,
      round(
        coalesce(
          sum(coverage * category_weight)
            / nullif(sum(category_weight), 0::numeric),
          0::numeric
        ),
        1
      ) as overall_coverage,
      coalesce(sum(total_question_count), 0)::integer
        as total_question_count,
      coalesce(sum(answered_count), 0)::integer
        as answered_count,
      coalesce(sum(not_assessed_count), 0)::integer
        as not_assessed_count,
      coalesce(sum(not_applicable_count), 0)::integer
        as not_applicable_count
    from category_scores
  ),
  category_payload as (
    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'category_id', category_id,
          'key', category_key,
          'position', position,
          'weight', category_weight,
          'title', title,
          'maturity', maturity,
          'coverage', coverage,
          'total_question_count', total_question_count,
          'applicable_question_count', applicable_question_count,
          'answered_count', answered_count,
          'not_assessed_count', not_assessed_count,
          'not_applicable_count', not_applicable_count
        )
        order by position
      ),
      '[]'::jsonb
    ) as categories
    from category_scores
  )
  select jsonb_build_object(
    'assessment_id', p_assessment_id,
    'organization_id', v_organization_id,
    'assessment_status', v_assessment_status,
    'template_key', v_template_key,
    'template_version', v_template_version,
    'scoring_engine_version', v_scoring_engine_version,
    'overall_maturity', overall.overall_maturity,
    'overall_coverage', overall.overall_coverage,
    'inherent_exposure',
      case
        when overall.overall_maturity <= 39::numeric then 'high'
        when overall.overall_maturity <= 69::numeric then 'medium'
        else 'low'
      end,
    'total_question_count', overall.total_question_count,
    'answered_count', overall.answered_count,
    'not_assessed_count', overall.not_assessed_count,
    'not_applicable_count', overall.not_applicable_count,
    'categories', category_payload.categories
  )
  into v_result
  from overall
  cross join category_payload;

  if v_result is null then
    raise exception 'Assessment score could not be calculated.'
      using errcode = '22023';
  end if;

  return v_result;
end;
$function$;

revoke all
on function public.calculate_assessment_score_for_current_user(uuid)
from public, anon;

grant execute
on function public.calculate_assessment_score_for_current_user(uuid)
to authenticated;

comment on function public.calculate_assessment_score_for_current_user(uuid)
is 'Returns deterministic, organization-scoped maturity and coverage scores using the versioned template category/question weights. Not assessed controls score zero for maturity but remain distinct in coverage; not applicable controls are excluded.';