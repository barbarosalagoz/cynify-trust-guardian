-- Fires lead notification out of band on INSERT into lead_submissions.
--
-- Written as a migration rather than created through the dashboard so the
-- trigger is in version control and reviewable. The shared secret is NOT here:
-- it is read from Vault at call time, so this file carries no credential and
-- can be committed.
--
-- The secret is inserted separately, out of band:
--   select vault.create_secret('<value>', 'lead_webhook_secret',
--                              'Shared secret presented to the notify-lead function');

create extension if not exists pg_net;

create or replace function public.notify_lead_on_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_secret text;
begin
  /*
   * Everything here is wrapped so that NO failure in notification can affect
   * the insert. An AFTER INSERT trigger that raises rolls the transaction
   * back, which would mean a lead is lost precisely because we tried to send
   * an email about it -- the exact coupling this whole design exists to
   * prevent. A warning is the correct outcome: the row stays, the status
   * column stays 'pending', and the failure is visible without being fatal.
   */
  begin
    select ds.decrypted_secret
      into v_secret
      from vault.decrypted_secrets ds
     where ds.name = 'lead_webhook_secret'
     limit 1;

    if v_secret is null or v_secret = '' then
      raise warning 'notify_lead_on_insert: lead_webhook_secret absent from vault; lead % left pending', new.id;
      return new;
    end if;

    -- pg_net queues the request and returns immediately; the INSERT does not
    -- wait on HTTP, so a slow or unreachable function cannot slow a visitor's
    -- submission either.
    perform net.http_post(
      url := 'https://iapbtqceoubkigcurkdk.supabase.co/functions/v1/notify-lead',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-lead-webhook-secret', v_secret
      ),
      body := jsonb_build_object(
        'type', 'INSERT',
        'table', 'lead_submissions',
        'record', to_jsonb(new)
      ),
      timeout_milliseconds := 15000
    );
  exception
    when others then
      raise warning 'notify_lead_on_insert: notification dispatch failed for lead %: %', new.id, sqlerrm;
  end;

  return new;
end;
$$;

revoke all on function public.notify_lead_on_insert() from public, anon, authenticated;

drop trigger if exists notify_lead_on_insert on public.lead_submissions;

-- INSERT only. An UPDATE event would re-fire when notify-lead writes
-- notification_status back to the row, producing a mail loop.
create trigger notify_lead_on_insert
  after insert on public.lead_submissions
  for each row
  execute function public.notify_lead_on_insert();
