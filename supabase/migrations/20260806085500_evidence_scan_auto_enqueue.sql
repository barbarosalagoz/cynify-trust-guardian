-- Automatically queue every evidence reservation in the same database
-- transaction that creates evidence_files metadata.
--
-- The scan worker may claim the row only after the matching private Storage
-- object exists. This removes a reliability gap where a browser could upload
-- the object successfully but fail before making a second enqueue request.
--
-- enqueue_evidence_scan_for_current_user() remains available as an idempotent
-- recovery/diagnostic operation.

create or replace function public.enqueue_evidence_scan_job_after_insert()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $function$
begin
  insert into public.evidence_scan_jobs (
    evidence_id,
    organization_id,
    status,
    available_at
  )
  values (
    new.id,
    new.organization_id,
    'queued',
    now()
  )
  on conflict (evidence_id) do nothing;

  return new;
end;
$function$;

drop trigger if exists enqueue_evidence_scan_job_after_insert_trigger
on public.evidence_files;

create trigger enqueue_evidence_scan_job_after_insert_trigger
after insert
on public.evidence_files
for each row
execute function public.enqueue_evidence_scan_job_after_insert();

-- Replace the claim RPC so a reserved job is not claimable until the browser
-- has completed the private Storage upload.
create or replace function public.claim_next_evidence_scan_job(
  p_worker_id text,
  p_lease_seconds integer default 120
)
returns jsonb
language plpgsql
security definer
set search_path = public, storage, pg_temp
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
    join storage.objects object
      on object.bucket_id = evidence.storage_bucket
     and object.name = evidence.storage_path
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

revoke all
on function public.claim_next_evidence_scan_job(text, integer)
from public, anon, authenticated;

grant execute
on function public.claim_next_evidence_scan_job(text, integer)
to service_role;

-- Repair any reservation that might have been inserted between the previous
-- migration and this trigger being installed.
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
where evidence.deleted_at is null
  and evidence.review_status <> 'deleted'
  and evidence.scan_status = 'pending'
on conflict (evidence_id) do nothing;

comment on function public.enqueue_evidence_scan_job_after_insert()
is 'Creates an idempotent private scan queue row whenever evidence metadata is reserved. Claim remains blocked until the Storage object exists.';