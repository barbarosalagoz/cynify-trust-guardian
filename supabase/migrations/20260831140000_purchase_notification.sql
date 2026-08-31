-- Notifies the Founder out of band when a purchase completes.
--
-- Same structure as notify_lead_on_insert (20260830210000) and for the same
-- reason: a trigger that raises rolls back the transaction that fired it, so a
-- failure to send email would destroy the purchase record it was announcing.
-- Everything here is wrapped, and a warning is the correct outcome -- the row
-- stays, notification_status stays 'pending', and the failure is visible
-- without being fatal.
--
-- Fires on INSERT *or* UPDATE rather than INSERT alone, because the webhook
-- upserts: a purchase can arrive already completed, or arrive pending and be
-- completed by a later delivery. The WHEN clause makes it exactly-once in
-- practice -- notification_status leaves 'pending' on the first successful
-- send, and the condition then stops matching.
--
-- The shared secret is read from Vault at call time, so this file carries no
-- credential. It reuses lead_webhook_secret, which the notify-purchase
-- function checks with the same header as notify-lead.

create extension if not exists pg_net;

create or replace function public.notify_purchase_on_completion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_secret text;
begin
  begin
    select ds.decrypted_secret
      into v_secret
      from vault.decrypted_secrets ds
     where ds.name = 'lead_webhook_secret'
     limit 1;

    if v_secret is null or v_secret = '' then
      raise warning 'notify_purchase_on_completion: lead_webhook_secret absent from vault; purchase % left pending', new.id;
      return new;
    end if;

    -- pg_net queues and returns immediately, so the webhook's upsert never
    -- waits on SMTP.
    perform net.http_post(
      url := 'https://iapbtqceoubkigcurkdk.supabase.co/functions/v1/notify-purchase',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-lead-webhook-secret', v_secret
      ),
      body := jsonb_build_object(
        'type', tg_op,
        'table', 'purchases',
        'record', to_jsonb(new)
      ),
      timeout_milliseconds := 15000
    );
  exception
    when others then
      raise warning 'notify_purchase_on_completion: notification dispatch failed for purchase %: %',
        new.id, sqlerrm;
  end;

  return new;
end;
$$;

revoke all on function public.notify_purchase_on_completion() from public, anon, authenticated;

drop trigger if exists purchases_notify_on_completion on public.purchases;
create trigger purchases_notify_on_completion
  after insert or update on public.purchases
  for each row
  when (new.status = 'completed' and new.notification_status = 'pending')
  execute function public.notify_purchase_on_completion();

comment on function public.notify_purchase_on_completion() is
  'Fires notify-purchase over pg_net when a purchase reaches completed. Cannot fail the write that triggered it.';
