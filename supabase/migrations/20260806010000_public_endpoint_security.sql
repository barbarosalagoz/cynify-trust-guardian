begin;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.edge_rate_limits (
  scope text not null,
  subject_hash text not null,
  window_start timestamptz not null,
  request_count integer not null default 1 check (request_count > 0),
  primary key (scope, subject_hash, window_start)
);

revoke all on table private.edge_rate_limits from public, anon, authenticated;

create or replace function public.consume_edge_rate_limit(
  p_scope text,
  p_subject_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_window_start timestamptz;
  v_count integer;
begin
  if p_scope is null or length(p_scope) < 1 or length(p_scope) > 100 then
    raise exception 'invalid_scope';
  end if;
  if p_subject_hash is null or length(p_subject_hash) <> 64 then
    raise exception 'invalid_subject_hash';
  end if;
  if p_limit < 1 or p_limit > 10000 then
    raise exception 'invalid_limit';
  end if;
  if p_window_seconds < 1 or p_window_seconds > 604800 then
    raise exception 'invalid_window';
  end if;

  v_window_start := to_timestamp(
    floor(extract(epoch from clock_timestamp()) / p_window_seconds)
    * p_window_seconds
  );

  insert into private.edge_rate_limits as rate_limit (
    scope,
    subject_hash,
    window_start,
    request_count
  )
  values (
    p_scope,
    p_subject_hash,
    v_window_start,
    1
  )
  on conflict (scope, subject_hash, window_start)
  do update
    set request_count = rate_limit.request_count + 1
  returning request_count into v_count;

  return v_count <= p_limit;
end;
$$;

revoke all on function public.consume_edge_rate_limit(text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_edge_rate_limit(text, text, integer, integer)
  to service_role;

create table if not exists public.lead_submissions (
  id uuid primary key default gen_random_uuid(),
  form_type text not null,
  full_name text not null,
  work_email text not null,
  company text not null,
  phone text,
  role text,
  organization_type text,
  user_count text,
  main_interest text,
  service_interest text,
  subject text,
  message text,
  consent boolean not null default false,
  source_lang text,
  source_url text,
  ip_address text,
  ip_hash text,
  user_agent text,
  notification_status text not null default 'pending',
  notification_error text,
  correlation_id uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.lead_submissions
  add column if not exists ip_hash text,
  add column if not exists updated_at timestamptz not null default now();

create unique index if not exists lead_submissions_correlation_id_idx
  on public.lead_submissions (correlation_id);
create index if not exists lead_submissions_created_at_idx
  on public.lead_submissions (created_at desc);
create index if not exists lead_submissions_work_email_idx
  on public.lead_submissions (lower(work_email));

alter table public.lead_submissions enable row level security;
revoke all on table public.lead_submissions from anon, authenticated;
grant select, insert, update on table public.lead_submissions to service_role;

commit;
