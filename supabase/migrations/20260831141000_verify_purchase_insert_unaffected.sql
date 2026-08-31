-- Proves the notification trigger cannot break a purchase write.
--
-- Same guarantee the lead path proves in 20260830211000, and it matters more
-- here: the row represents money that has already left a customer's account.
-- If the trigger could roll back its own transaction, a completed payment
-- would vanish because an email failed.
--
-- Runs as a migration so the proof is in version control and re-runs on every
-- fresh environment rather than being a claim in a document.

do $$
declare
  v_id uuid;
  v_status text;
  v_notification text;
begin
  -- Insert a completed purchase, which is exactly the case that fires the
  -- trigger. Vault may or may not hold the secret and pg_net may or may not
  -- reach the function; neither outcome may affect this insert.
  insert into public.purchases (
    paddle_transaction_id, product_sku, amount_minor, currency_code,
    customer_email, status
  )
  values (
    'txn_migration_selftest_' || gen_random_uuid()::text,
    'quick-check', '490000', 'TRY',
    'selftest@example.invalid', 'completed'
  )
  returning id into v_id;

  if v_id is null then
    raise exception 'purchase insert did not return an id; the notification trigger affected the write';
  end if;

  select status, notification_status
    into v_status, v_notification
    from public.purchases
   where id = v_id;

  if v_status is distinct from 'completed' then
    raise exception 'purchase status was altered by the notification path: %', v_status;
  end if;

  -- The row must survive regardless of what the notification attempt did.
  if v_notification is null then
    raise exception 'notification_status was nulled by the notification path';
  end if;

  -- Clean up only this self-test row, by the id this block created.
  delete from public.purchases where id = v_id;

  raise notice 'verify_purchase_insert_unaffected: ok (status=%, notification=%)', v_status, v_notification;
end;
$$;
