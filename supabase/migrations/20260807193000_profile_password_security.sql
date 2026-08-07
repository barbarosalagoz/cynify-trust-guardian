begin;

-- ---------------------------------------------------------------------------
-- Profile client write authority
-- ---------------------------------------------------------------------------

revoke all on table public.profiles from public;
revoke all on table public.profiles from anon;

-- Remove table-wide browser UPDATE authority.
revoke update on table public.profiles from authenticated;

-- Remove any pre-existing column UPDATE authority before establishing
-- the explicit browser allow-list.
revoke update (
  id,
  user_id,
  email,
  display_name,
  must_change_password,
  is_seeded,
  created_at,
  updated_at
)
on table public.profiles
from authenticated;

-- The only directly self-editable profile field.
grant update (display_name)
on table public.profiles
to authenticated;


-- ---------------------------------------------------------------------------
-- Own-profile UPDATE RLS defence in depth
-- ---------------------------------------------------------------------------

drop policy if exists "Users update own profile"
on public.profiles;

create policy "Users update own profile"
on public.profiles
for update
to authenticated
using (
  auth.uid() = user_id
)
with check (
  auth.uid() = user_id
);


-- ---------------------------------------------------------------------------
-- Forced-password completion
--
-- The browser cannot clear must_change_password directly and there is no
-- authenticated flag-clear RPC.
--
-- The security transition is driven only by an actual password-hash change
-- inside Supabase Auth.
-- ---------------------------------------------------------------------------

create or replace function public.handle_forced_password_change_completion()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_profile_id uuid;
  v_must_change_password boolean;
begin
  -- Defence in depth. The trigger itself also has a WHEN condition.
  if new.encrypted_password is not distinct from old.encrypted_password then
    return new;
  end if;

  -- Lock and resolve the canonical profile security state.
  select
    p.id,
    p.must_change_password
  into
    v_profile_id,
    v_must_change_password
  from public.profiles as p
  where p.user_id = new.id
  for update;

  if not found then
    raise exception 'Profile security state not found.'
      using errcode = 'P0002';
  end if;

  -- Normal password changes for users who are not under a forced-change
  -- requirement have no profile or audit side effect.
  if v_must_change_password = false then
    return new;
  end if;

  update public.profiles
  set
    must_change_password = false,
    updated_at = now()
  where
    id = v_profile_id
    and user_id = new.id
    and must_change_password = true;

  if not found then
    raise exception 'Unable to complete password security state transition.'
      using errcode = 'P0001';
  end if;

  -- User-scoped security event. organization_id is intentionally NULL
  -- because forced password change may occur before organization setup.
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
    null,
    null,
    'user.password.forced_change_completed',
    'profile',
    v_profile_id::text,
    true,
    jsonb_build_object(
      'source',
      'auth_users_password_hash_change'
    )
  );

  return new;
end;
$function$;


-- Trigger functions are not client RPCs.
-- Normalize EXECUTE privileges so browser roles cannot invoke the function
-- directly even outside the intended trigger path.
revoke all
on function public.handle_forced_password_change_completion()
from public;

revoke all
on function public.handle_forced_password_change_completion()
from anon;

revoke all
on function public.handle_forced_password_change_completion()
from authenticated;


-- ---------------------------------------------------------------------------
-- Supabase Auth password-change trigger
-- ---------------------------------------------------------------------------

drop trigger if exists on_auth_user_forced_password_change_completed
on auth.users;

create trigger on_auth_user_forced_password_change_completed
after update of encrypted_password
on auth.users
for each row
when (
  old.encrypted_password is distinct from new.encrypted_password
)
execute function public.handle_forced_password_change_completion();

commit;