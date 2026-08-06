-- Secure and idempotent organization onboarding for authenticated users.

drop policy if exists profiles_select_self on public.profiles;
drop policy if exists profiles_update_self on public.profiles;

create or replace function public.create_organization_for_current_user(
  p_name text,
  p_slug text,
  p_country_code text default null,
  p_default_locale text default 'tr',
  p_display_name text default null
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_organization_id uuid;
  v_name text := btrim(coalesce(p_name, ''));
  v_slug_base text := lower(btrim(coalesce(p_slug, '')));
  v_default_locale text := lower(btrim(coalesce(p_default_locale, 'tr')));
  v_slug_candidate text;
  v_country_code text;
  v_attempt integer;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.'
      using errcode = '42501';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 200 then
    raise exception 'Organization name must contain between 2 and 200 characters.'
      using errcode = '22023';
  end if;

  if char_length(v_slug_base) < 2
     or char_length(v_slug_base) > 63
     or v_slug_base !~ '^[a-z0-9][a-z0-9-]{1,62}$'
  then
    raise exception 'Invalid organization slug.'
      using errcode = '22023';
  end if;

  if v_default_locale not in ('tr', 'en', 'fr') then
    raise exception 'Unsupported locale.'
      using errcode = '22023';
  end if;

  if p_country_code is not null and btrim(p_country_code) <> '' then
    v_country_code := upper(btrim(p_country_code));

    if v_country_code !~ '^[A-Z]{2}$' then
      raise exception 'Country code must use two ISO letters.'
        using errcode = '22023';
    end if;
  end if;

  -- Prevent duplicate organizations from repeated onboarding submissions.
  perform pg_advisory_xact_lock(hashtext(v_user_id::text));

  select membership.organization_id
    into v_organization_id
  from public.organization_memberships membership
  where membership.user_id = v_user_id
    and membership.status = 'active'::public.membership_status
  order by
    case
      when membership.role = 'owner'::public.org_role then 0
      else 1
    end,
    membership.joined_at nulls last,
    membership.created_at
  limit 1;

  if v_organization_id is not null then
    return v_organization_id;
  end if;

  for v_attempt in 0..10 loop
    v_slug_candidate :=
      case
        when v_attempt = 0 then v_slug_base
        else
          left(v_slug_base, 56)
          || '-'
          || substring(replace(gen_random_uuid()::text, '-', '') from 1 for 6)
      end;

    begin
      insert into public.organizations (
        name,
        slug,
        country_code,
        default_locale,
        created_by
      )
      values (
        v_name,
        v_slug_candidate,
        v_country_code,
        v_default_locale,
        v_user_id
      )
      returning id into v_organization_id;

      exit;
    exception
      when unique_violation then
        if v_attempt = 10 then
          raise exception 'A unique organization address could not be generated.'
            using errcode = '23505';
        end if;
    end;
  end loop;

  insert into public.organization_memberships (
    organization_id,
    user_id,
    role,
    status,
    joined_at
  )
  values (
    v_organization_id,
    v_user_id,
    'owner'::public.org_role,
    'active'::public.membership_status,
    now()
  )
  on conflict (organization_id, user_id)
  do update set
    role = 'owner'::public.org_role,
    status = 'active'::public.membership_status,
    joined_at = coalesce(
      public.organization_memberships.joined_at,
      now()
    ),
    updated_at = now();

  update public.profiles
  set
    display_name = coalesce(
      nullif(btrim(p_display_name), ''),
      display_name
    ),
    updated_at = now()
  where user_id = v_user_id;

  return v_organization_id;
end;
$function$;

revoke all
on function public.create_organization_for_current_user(
  text,
  text,
  text,
  text,
  text
)
from public, anon;

grant execute
on function public.create_organization_for_current_user(
  text,
  text,
  text,
  text,
  text
)
to authenticated;

comment on function public.create_organization_for_current_user(
  text,
  text,
  text,
  text,
  text
)
is 'Creates the first organization and active owner membership for the current authenticated user.';
