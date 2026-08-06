-- Cynify evidence malware-scan queue.
--
-- Trust boundary:
-- - Browser users may enqueue only organization-scoped evidence after the
--   Storage object exists.
-- - Claim, lease renewal, and completion RPCs are executable only by the
--   server-side service_role Postgres role.
-- - The scanner never receives arbitrary paths from a browser. It receives the
--   generated bucket/path already bound to evidence_files metadata.
-- - Pending/scanning/failed/quarantined objects remain unreadable to normal
--   members under the existing Storage RLS policy.

create table if not exists public.evidence_scan_jobs (
  id uuid primary key default gen_random_uuid(),
  evidence_id uuid not null unique
    references public.evidence_files(id) on delete cascade,
  organization_id uuid not null
    references public.organizations(id) on delete cascade,

  status text not null default 'queued'
    check (
      status in (
        'queued',
        'processing',
        'retry',
        'completed',
        'dead_letter',
        'cancelled'
      )
    ),
  outcome text
    check (
      outcome is null
      or outcome in ('clean', 'infected', 'quarantined', 'failed')
    ),

  attempts integer not null default 0
    check (attempts >= 0),
  max_attempts integer not null default 5
    check (max_attempts between 1 and 10),
  available_at timestamptz not null default now(),

  lease_token uuid,
  lease_expires_at timestamptz,
  worker_id text
    check (worker_id is null or char_length(worker_id) between 1 and 120),

  scanner_engine text
    check (
      scanner_engine is null
      or char_length(scanner_engine) between 1 and 100
    ),
  scanner_version text
    check (
      scanner_version is null
      or char_length(scanner_version) between 1 and 100
    ),
  detected_mime_type text
    check (
      detected_mime_type is null
      or char_length(detected_mime_type) between 1 and 255
    ),
  sha256 text
    check (
      sha256 is null
      or sha256 ~ '^[0-9a-f]{64}$'
    ),
  malware_signature text
    check (
      malware_signature is null
      or char_length(malware_signature) between 1 and 255
    ),
  last_error_code text
    check (
      last_error_code is null
      or char_length(last_error_code) between 1 and 100
    ),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,

  check (
    (
      status = 'processing'
      and lease_token is not null
      and lease_expires_at is not null
      and worker_id is not null
    )
    or (
      status <> 'processing'
      and lease_token is null
      and lease_expires_at is null
    )
  )
);

create index if not exists evidence_scan_jobs_claim_idx
  on public.evidence_scan_jobs (
    status,
    available_at,
    lease_expires_at,
    created_at
  );

create index if not exists evidence_scan_jobs_org_idx
  on public.evidence_scan_jobs (
    organization_id,
    created_at desc
  );

alter table public.evidence_scan_jobs enable row level security;

revoke all
on public.evidence_scan_jobs
from public, anon, authenticated;

grant select, insert, update, delete
on public.evidence_scan_jobs
to service_role;

create or replace function public.set_evidence_scan_job_updated_at()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $function$
begin
  new.updated_at := now();
  return new;
end;
$function$;

drop trigger if exists set_evidence_scan_job_updated_at_trigger
on public.evidence_scan_jobs;

create trigger set_evidence_scan_job_updated_at_trigger
before update
on public.evidence_scan_jobs
for each row
execute function public.set_evidence_scan_job_updated_at();

-- Cancel queued work when evidence is soft-deleted.
create or replace function public.cancel_evidence_scan_job_on_soft_delete()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
begin
  if old.deleted_at is null and new.deleted_at is not null then
    update public.evidence_scan_jobs
    set
      status = 'cancelled',
      outcome = null,
      lease_token = null,
      lease_expires_at = null,
      worker_id = null,
      completed_at = now(),
      last_error_code = 'evidence_deleted'
    where evidence_id = new.id
      and status not in ('completed', 'cancelled');
  end if;

  return new;
end;
$function$;

drop trigger if exists cancel_evidence_scan_job_on_soft_delete_trigger
on public.evidence_files;

create trigger cancel_evidence_scan_job_on_soft_delete_trigger
after update of deleted_at
on public.evidence_files
for each row
execute function public.cancel_evidence_scan_job_on_soft_delete();

-- Browser-side upload completion step. This function is idempotent.
create or replace function public.enqueue_evidence_scan_for_current_user(
  p_evidence_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public, storage, pg_temp
as $function$
declare
  v_user_id uuid := auth.uid();
  v_evidence public.evidence_files%rowtype;
  v_job public.evidence_scan_jobs%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication is required.'
      using errcode = '42501';
  end if;

  select *
  into v_evidence
  from public.evidence_files evidence
  where evidence.id = p_evidence_id
    and evidence.deleted_at is null
  for update;

  if not found then
    raise exception 'Evidence record was not found.'
      using errcode = '22023';
  end if;

  if not public.has_org_role(
    v_evidence.organization_id,
    array[
      'owner',
      'admin',
      'auditor',
      'reviewer',
      'contributor'
    ]::public.org_role[]
  ) then
    raise exception 'You do not have permission to enqueue this evidence.'
      using errcode = '42501';
  end if;

  if v_evidence.scan_status <> 'pending' then
    raise exception 'Only pending evidence can be enqueued for its initial scan.'
      using errcode = '55000';
  end if;

  if not exists (
    select 1
    from storage.objects object
    where object.bucket_id = v_evidence.storage_bucket
      and object.name = v_evidence.storage_path
  ) then
    raise exception 'The evidence Storage object does not exist.'
      using errcode = '55000';
  end if;

  select *
  into v_job
  from public.evidence_scan_jobs job
  where job.evidence_id = v_evidence.id;

  if found then
    return jsonb_build_object(
      'job_id', v_job.id,
      'evidence_id', v_job.evidence_id,
      'status', v_job.status,
      'already_enqueued', true
    );
  end if;

  insert into public.evidence_scan_jobs (
    evidence_id,
    organization_id,
    status,
    available_at
  )
  values (
    v_evidence.id,
    v_evidence.organization_id,
    'queued',
    now()
  )
  returning *
  into v_job;

  return jsonb_build_object(
    'job_id', v_job.id,
    'evidence_id', v_job.evidence_id,
    'status', v_job.status,
    'already_enqueued', false
  );
end;
$function$;

-- Claims one job atomically. Expired processing leases are recoverable.
create or replace function public.claim_next_evidence_scan_job(
  p_worker_id text,
  p_lease_seconds integer default 120
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_worker_id text := btrim(coalesce(p_worker_id, ''));
  v_lease_seconds integer :=
    greatest(30, least(coalesce(p_lease_seconds, 120), 900));
  v_job public.evidence_scan_jobs%rowtype;
  v_evidence public.evidence_files%rowtype;
begin
  if char_length(v_worker_id) < 1 or char_length(v_worker_id) > 120 then
    raise exception 'Worker ID must contain 1 to 120 characters.'
      using errcode = '22023';
  end if;

  -- A worker may die after consuming its final allowed attempt. Without this
  -- transition the row would remain processing forever because it is no
  -- longer eligible for another claim.
  with exhausted as (
    update public.evidence_scan_jobs job
    set
      status = 'dead_letter',
      outcome = 'failed',
      lease_token = null,
      lease_expires_at = null,
      worker_id = null,
      completed_at = now(),
      last_error_code = 'lease_expired_max_attempts'
    where job.status = 'processing'
      and job.lease_expires_at < now()
      and job.attempts >= job.max_attempts
    returning job.evidence_id
  )
  update public.evidence_files evidence
  set scan_status = 'failed'
  from exhausted
  where evidence.id = exhausted.evidence_id
    and evidence.deleted_at is null;

  with candidate as (
    select job.id
    from public.evidence_scan_jobs job
    join public.evidence_files evidence
      on evidence.id = job.evidence_id
    where evidence.deleted_at is null
      and evidence.review_status <> 'deleted'
      and job.attempts < job.max_attempts
      and (
        (
          job.status in ('queued', 'retry')
          and job.available_at <= now()
        )
        or (
          job.status = 'processing'
          and job.lease_expires_at < now()
        )
      )
    order by
      case when job.status = 'processing' then 0 else 1 end,
      job.available_at asc,
      job.created_at asc
    for update of job skip locked
    limit 1
  )
  update public.evidence_scan_jobs job
  set
    status = 'processing',
    attempts = job.attempts + 1,
    lease_token = gen_random_uuid(),
    lease_expires_at = now() + make_interval(secs => v_lease_seconds),
    worker_id = v_worker_id,
    outcome = null,
    scanner_engine = null,
    scanner_version = null,
    detected_mime_type = null,
    sha256 = null,
    malware_signature = null,
    last_error_code = null,
    completed_at = null
  from candidate
  where job.id = candidate.id
  returning job.*
  into v_job;

  if not found then
    return null;
  end if;

  select *
  into strict v_evidence
  from public.evidence_files evidence
  where evidence.id = v_job.evidence_id;

  update public.evidence_files
  set scan_status = 'scanning'
  where id = v_evidence.id
    and deleted_at is null;

  return jsonb_build_object(
    'job_id', v_job.id,
    'lease_token', v_job.lease_token,
    'lease_expires_at', v_job.lease_expires_at,
    'attempt', v_job.attempts,
    'max_attempts', v_job.max_attempts,
    'evidence_id', v_evidence.id,
    'organization_id', v_evidence.organization_id,
    'storage_bucket', v_evidence.storage_bucket,
    'storage_path', v_evidence.storage_path,
    'original_name', v_evidence.original_name,
    'declared_mime_type', v_evidence.declared_mime_type,
    'expected_size_bytes', v_evidence.size_bytes
  );
end;
$function$;

create or replace function public.renew_evidence_scan_job_lease(
  p_job_id uuid,
  p_lease_token uuid,
  p_lease_seconds integer default 120
)
returns timestamptz
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_lease_seconds integer :=
    greatest(30, least(coalesce(p_lease_seconds, 120), 900));
  v_expires_at timestamptz;
begin
  update public.evidence_scan_jobs
  set lease_expires_at = now() + make_interval(secs => v_lease_seconds)
  where id = p_job_id
    and status = 'processing'
    and lease_token = p_lease_token
    and lease_expires_at > now()
  returning lease_expires_at
  into v_expires_at;

  if not found then
    raise exception 'Active scan lease was not found.'
      using errcode = '55000';
  end if;

  return v_expires_at;
end;
$function$;

create or replace function public.complete_evidence_scan_job(
  p_job_id uuid,
  p_lease_token uuid,
  p_outcome text,
  p_detected_mime_type text default null,
  p_sha256 text default null,
  p_scanner_engine text default null,
  p_scanner_version text default null,
  p_malware_signature text default null,
  p_error_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
declare
  v_job public.evidence_scan_jobs%rowtype;
  v_evidence_status public.evidence_scan_status;
  v_job_status text;
  v_available_at timestamptz;
  v_completed_at timestamptz;
  v_retryable boolean := false;
  v_detected_mime_type text :=
    nullif(btrim(coalesce(p_detected_mime_type, '')), '');
  v_sha256 text := lower(nullif(btrim(coalesce(p_sha256, '')), ''));
  v_scanner_engine text :=
    nullif(btrim(coalesce(p_scanner_engine, '')), '');
  v_scanner_version text :=
    nullif(btrim(coalesce(p_scanner_version, '')), '');
  v_malware_signature text :=
    nullif(btrim(coalesce(p_malware_signature, '')), '');
  v_error_code text :=
    nullif(btrim(coalesce(p_error_code, '')), '');
begin
  if p_outcome not in ('clean', 'infected', 'quarantined', 'failed') then
    raise exception 'Invalid scan outcome.'
      using errcode = '22023';
  end if;

  if v_sha256 is not null and v_sha256 !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid SHA-256 digest.'
      using errcode = '22023';
  end if;

  select *
  into v_job
  from public.evidence_scan_jobs job
  where job.id = p_job_id
  for update;

  if not found
     or v_job.status <> 'processing'
     or v_job.lease_token <> p_lease_token
     or v_job.lease_expires_at <= now() then
    raise exception 'Active scan lease was not found.'
      using errcode = '55000';
  end if;

  if p_outcome = 'failed' and v_job.attempts < v_job.max_attempts then
    v_retryable := true;
    v_job_status := 'retry';
    v_evidence_status := 'pending';
    v_available_at :=
      now()
      + case
          when v_job.attempts <= 1 then interval '1 minute'
          when v_job.attempts = 2 then interval '5 minutes'
          when v_job.attempts = 3 then interval '15 minutes'
          else interval '1 hour'
        end;
    v_completed_at := null;
  elsif p_outcome = 'failed' then
    v_job_status := 'dead_letter';
    v_evidence_status := 'failed';
    v_available_at := now();
    v_completed_at := now();
  else
    v_job_status := 'completed';
    v_evidence_status := p_outcome::public.evidence_scan_status;
    v_available_at := now();
    v_completed_at := now();
  end if;

  update public.evidence_scan_jobs
  set
    status = v_job_status,
    outcome = p_outcome,
    available_at = v_available_at,
    lease_token = null,
    lease_expires_at = null,
    worker_id = null,
    scanner_engine = v_scanner_engine,
    scanner_version = v_scanner_version,
    detected_mime_type = v_detected_mime_type,
    sha256 = v_sha256,
    malware_signature = v_malware_signature,
    last_error_code = v_error_code,
    completed_at = v_completed_at
  where id = v_job.id;

  update public.evidence_files
  set
    scan_status = v_evidence_status,
    detected_mime_type = coalesce(
      v_detected_mime_type,
      detected_mime_type
    ),
    sha256 = coalesce(v_sha256, sha256)
  where id = v_job.evidence_id
    and deleted_at is null;

  return jsonb_build_object(
    'job_id', v_job.id,
    'evidence_id', v_job.evidence_id,
    'job_status', v_job_status,
    'evidence_scan_status', v_evidence_status,
    'retryable', v_retryable,
    'available_at', v_available_at,
    'attempt', v_job.attempts,
    'max_attempts', v_job.max_attempts
  );
end;
$function$;

revoke all
on function public.enqueue_evidence_scan_for_current_user(uuid)
from public, anon;

grant execute
on function public.enqueue_evidence_scan_for_current_user(uuid)
to authenticated;

revoke all
on function public.claim_next_evidence_scan_job(text, integer)
from public, anon, authenticated;

grant execute
on function public.claim_next_evidence_scan_job(text, integer)
to service_role;

revoke all
on function public.renew_evidence_scan_job_lease(uuid, uuid, integer)
from public, anon, authenticated;

grant execute
on function public.renew_evidence_scan_job_lease(uuid, uuid, integer)
to service_role;

revoke all
on function public.complete_evidence_scan_job(
  uuid,
  uuid,
  text,
  text,
  text,
  text,
  text,
  text,
  text
)
from public, anon, authenticated;

grant execute
on function public.complete_evidence_scan_job(
  uuid,
  uuid,
  text,
  text,
  text,
  text,
  text,
  text,
  text
)
to service_role;

-- Backfill existing pending evidence only when its private Storage object
-- actually exists. This safely queues the three staging test uploads created
-- before the explicit enqueue step was introduced.
insert into public.evidence_scan_jobs (
  evidence_id,
  organization_id,
  status,
  available_at
)
select
  evidence.id,
  evidence.organization_id,
  'queued',
  now()
from public.evidence_files evidence
join storage.objects object
  on object.bucket_id = evidence.storage_bucket
 and object.name = evidence.storage_path
where evidence.deleted_at is null
  and evidence.review_status <> 'deleted'
  and evidence.scan_status = 'pending'
on conflict (evidence_id) do nothing;

comment on table public.evidence_scan_jobs
is 'Private lease-based queue for evidence malware scanning. Browser roles have no direct table access.';

comment on function public.enqueue_evidence_scan_for_current_user(uuid)
is 'Idempotently queues an uploaded pending evidence object for scanning after verifying organization scope and Storage object existence.';

comment on function public.claim_next_evidence_scan_job(text, integer)
is 'Atomically claims one queued/retry/expired-lease evidence scan job for a server-side scanner worker. Service role only.';

comment on function public.complete_evidence_scan_job(
  uuid,
  uuid,
  text,
  text,
  text,
  text,
  text,
  text,
  text
)
is 'Finalizes or retries an evidence scan job and updates evidence_files scan metadata. Service role only.';