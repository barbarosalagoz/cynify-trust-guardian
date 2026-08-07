-- Batch 3C-1 — Organisation onboarding completion persistence.
-- Forward-only, additive. Row absence = onboarding incomplete.
-- Mutation is RPC-only: no authenticated mutation policy and no mutation privileges.

create table if not exists public.organization_onboarding_state (
  organization_id uuid primary key
    references public.organizations(id) on delete cascade,
  completed_at timestamptz not null default now(),
  completed_by uuid
    references auth.users(id) on delete set null,
  onboarding_version integer not null default 1
    check (onboarding_version >= 1)
);

-- Explicit privilege normalisation (project defaults are broad; do not rely on them).
revoke all on table public.organization_onboarding_state from public;
revoke all on table public.organization_onboarding_state from anon;
revoke all on table public.organization_onboarding_state from authenticated;
revoke all on table public.organization_onboarding_state from service_role;

grant select on table public.organization_onboarding_state to authenticated;
grant all on table public.organization_onboarding_state to service_role;

alter table public.organization_onboarding_state enable row level security;

drop policy if exists organization_onboarding_state_select_member
  on public.organization_onboarding_state;

create policy organization_onboarding_state_select_member
  on public.organization_onboarding_state
  for select
  to authenticated
  using (public.is_org_member(organization_id));


create or replace function public.complete_organization_onboarding_for_current_user(
  p_organization_id uuid
)
returns timestamptz
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  -- Server-owned lifecycle version. Never client supplied.
  c_onboarding_version constant integer := 1;
  v_user_id uuid := auth.uid();
  v_completed_at timestamptz;
begin
  if v_user_id is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;

  if p_organization_id is null then
    raise exception 'Invalid request.' using errcode = '22023';
  end if;

  if not public.has_org_role(
       p_organization_id,
       array['owner','admin']::public.org_role[]
     ) then
    raise exception 'Not authorized.' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.organizations o
    where o.id = p_organization_id
      and o.deleted_at is null
  ) then
    raise exception 'Workspace is not available.' using errcode = '22023';
  end if;

  if not exists (
    select 1
    from public.organization_settings s
    where s.organization_id = p_organization_id
  ) then
    raise exception 'Workspace configuration is incomplete.' using errcode = '22023';
  end if;

  -- Transaction-scoped lock keyed on the organisation for exactly-once transition.
  perform pg_advisory_xact_lock(hashtext(p_organization_id::text));

  select st.completed_at
    into v_completed_at
  from public.organization_onboarding_state st
  where st.organization_id = p_organization_id;

  if v_completed_at is not null then
    -- Idempotent replay: no overwrite, no second audit event.
    return v_completed_at;
  end if;

  insert into public.organization_onboarding_state (
    organization_id,
    completed_at,
    completed_by,
    onboarding_version
  )
  values (
    p_organization_id,
    now(),
    v_user_id,
    c_onboarding_version
  )
  returning completed_at into v_completed_at;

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
    p_organization_id,
    v_user_id,
    'organization.onboarding.completed',
    'organization',
    p_organization_id::text,
    true,
    jsonb_build_object('onboarding_version', c_onboarding_version)
  );

  return v_completed_at;
end;
$$;

revoke all on function public.complete_organization_onboarding_for_current_user(uuid) from public;
revoke all on function public.complete_organization_onboarding_for_current_user(uuid) from anon;
revoke all on function public.complete_organization_onboarding_for_current_user(uuid) from authenticated;
grant execute on function public.complete_organization_onboarding_for_current_user(uuid) to authenticated;
