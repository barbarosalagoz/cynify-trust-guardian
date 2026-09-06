-- Phase 2 B2 (6 September 2026): PayTR callback hardening.
--
-- 1. purchases.status gains 'test_mismatch': a test_mode=1 callback that
--    arrives while PAYTR_TEST_MODE=0. Recorded, never completed, never
--    notified (purchases_notify_on_completion fires on 'completed' only).
-- 2. public.paytr_record_callback: the callback's single write. Locks the
--    row, compares the amount for a success, applies the ranked-status rule
--    and updates in one transaction -- replacing the read-then-upsert in the
--    edge function, which could race two PayTR deliveries of the same oid.
-- 3. consume_edge_rate_limit prunes expired windows opportunistically (about
--    one call in fifty), so private.edge_rate_limits stops growing without a
--    scheduler dependency.

begin;

-- 1. Status vocabulary -------------------------------------------------------

alter table public.purchases drop constraint if exists purchases_status_check;
alter table public.purchases
  add constraint purchases_status_check
  check (status in ('pending','completed','payment_failed','test_mismatch','refunded','canceled'));

-- 2. Atomic callback recording ----------------------------------------------

create or replace function public.paytr_record_callback(
  p_merchant_oid text,
  p_callback_status text,
  p_intended_status text,
  p_total_amount text,
  p_raw_event jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_row public.purchases%rowtype;
  v_rank_current integer;
  v_rank_next integer;
begin
  if p_merchant_oid is null or length(p_merchant_oid) < 1 or length(p_merchant_oid) > 64 then
    raise exception 'invalid_merchant_oid';
  end if;
  if p_intended_status not in ('completed','payment_failed','test_mismatch') then
    raise exception 'invalid_intended_status';
  end if;

  -- The pending row is created by paytr-token before the buyer can pay; an
  -- unknown oid is not an order and is not recorded.
  select * into v_row
    from public.purchases
   where paddle_transaction_id = p_merchant_oid
   for update;
  if not found then
    return jsonb_build_object('outcome', 'not_found');
  end if;

  -- A success for any amount other than the one we asked for must never
  -- complete the order. Exact string compare on minor units; nothing is
  -- parsed as a number. The mismatch is recorded on the row for review but
  -- the status is left alone.
  if p_callback_status = 'success'
     and (v_row.amount_minor is null or v_row.amount_minor <> p_total_amount) then
    update public.purchases
       set last_event_type = 'paytr.amount_mismatch',
           last_event_at   = now(),
           raw_event       = p_raw_event,
           internal_notes  = coalesce(internal_notes || E'\n', '')
                             || 'PayTR success for total_amount ' || p_total_amount
                             || ' but order amount is ' || coalesce(v_row.amount_minor, 'null')
                             || ' -- not completed, investigate'
     where id = v_row.id;
    return jsonb_build_object('outcome', 'amount_mismatch', 'status', v_row.status);
  end if;

  -- Ranked statuses, mirroring PAYTR_STATUS_RANK in
  -- supabase/functions/_shared/paytr.ts: a lower rank never overwrites a
  -- higher one, so a duplicate success is a no-op and a late failure cannot
  -- regress a completed order.
  v_rank_current := case v_row.status
    when 'pending'        then 0
    when 'payment_failed' then 1
    when 'test_mismatch'  then 1
    when 'completed'      then 2
    when 'canceled'       then 3
    when 'refunded'       then 4
    else 0 end;
  v_rank_next := case p_intended_status
    when 'payment_failed' then 1
    when 'test_mismatch'  then 1
    when 'completed'      then 2
    else 0 end;

  if v_rank_next <= v_rank_current then
    return jsonb_build_object('outcome', 'duplicate', 'status', v_row.status);
  end if;

  update public.purchases
     set status          = p_intended_status,
         last_event_type = 'paytr.' || p_callback_status,
         last_event_at   = now(),
         raw_event       = p_raw_event
   where id = v_row.id;

  return jsonb_build_object(
    'outcome', 'updated',
    'status', p_intended_status,
    'previous_status', v_row.status
  );
end;
$$;

revoke all on function public.paytr_record_callback(text, text, text, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.paytr_record_callback(text, text, text, text, jsonb)
  to service_role;

comment on function public.paytr_record_callback(text, text, text, text, jsonb) is
  'Atomic PayTR callback write: row lock, amount check for success, ranked status. Service role only; called by paytr-callback.';

-- 3. Opportunistic pruning of the rate-limit table ---------------------------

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

  -- Windows are at most 7 days; anything older than 8 is dead weight. Done on
  -- roughly one call in fifty so no caller pays for it noticeably and no
  -- scheduler is needed.
  if random() < 0.02 then
    delete from private.edge_rate_limits
     where window_start < clock_timestamp() - interval '8 days';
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

commit;
