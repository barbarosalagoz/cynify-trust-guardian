-- Phase 2 B3 (6 September 2026): lead_submissions grant drift (M-1).
--
-- 20260805144959 granted SELECT, UPDATE on lead_submissions to authenticated
-- for the admin Leads page; 20260806010000 then revoked ALL from
-- authenticated while adding the rate-limit machinery, so the migrations as
-- a sequence leave the Leads page with no table privilege at all -- it works
-- (or not) depending on what the live database happened to keep. Make the
-- intended state explicit and minimal, mirroring purchases:
--
--   * SELECT for authenticated, filtered by the existing superadmin RLS policy;
--   * UPDATE only on the four review columns the page writes
--     (lead_status, reviewed_at, reviewed_by, internal_notes);
--   * everything else stays service_role only (the demo-request function).
--
-- RLS policies from 20260610091357 / 20260610102332 are re-created here so
-- this file is the single place that states who may read and annotate leads.

begin;

revoke all on table public.lead_submissions from anon;
revoke all on table public.lead_submissions from authenticated;

grant select on table public.lead_submissions to authenticated;
grant update (lead_status, reviewed_at, reviewed_by, internal_notes)
  on table public.lead_submissions to authenticated;

grant select, insert, update on table public.lead_submissions to service_role;

alter table public.lead_submissions enable row level security;

drop policy if exists "Superadmins can read lead submissions" on public.lead_submissions;
create policy "Superadmins can read lead submissions"
  on public.lead_submissions for select
  to authenticated
  using (public.has_role(auth.uid(), 'superadmin'::app_role));

drop policy if exists "Superadmins can update lead submissions" on public.lead_submissions;
create policy "Superadmins can update lead submissions"
  on public.lead_submissions for update
  to authenticated
  using (public.has_role(auth.uid(), 'superadmin'::app_role))
  with check (public.has_role(auth.uid(), 'superadmin'::app_role));

comment on table public.lead_submissions is
  'Lead-form submissions. Written by the demo-request function (service_role). Superadmins read all rows and may update lead_status, reviewed_at, reviewed_by and internal_notes only.';

commit;
