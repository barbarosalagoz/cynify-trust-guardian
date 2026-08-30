-- One-time verification that the notification trigger cannot break an insert.
--
-- The central guarantee of this design is that a visitor's submission is never
-- delayed or failed by anything to do with notifying us. Adding an AFTER INSERT
-- trigger is the one change that could silently violate it: a trigger that
-- raises rolls the transaction back, and the lead is lost precisely because we
-- tried to email about it.
--
-- Reasoning about the exception handler is not the same as proving it, so this
-- inserts a row, asserts it survived, and removes it. It leaves no data behind
-- and is safe to re-run on any environment.

do $$
declare
  v_id uuid;
  v_status text;
begin
  insert into public.lead_submissions (form_type, full_name, work_email, company, consent)
  values ('contact', 'trigger verification', 'verify@cynify.invalid', 'Cynify', false)
  returning id into v_id;

  if v_id is null then
    raise exception 'lead insert did not return an id -- the trigger blocked it';
  end if;

  select notification_status into v_status
    from public.lead_submissions where id = v_id;

  if v_status is null then
    raise exception 'inserted lead is not readable back -- the trigger rolled it back';
  end if;

  raise notice 'verified: lead insert survives the notification trigger (status=%)', v_status;

  delete from public.lead_submissions where id = v_id;
end;
$$;
