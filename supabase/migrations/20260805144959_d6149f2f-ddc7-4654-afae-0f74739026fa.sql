-- Lead submissions are written exclusively by the `demo-request` edge function
-- using the service role (which bypasses RLS). No client role should be able to
-- insert, update-delete or read rows directly, so remove the leftover grants.

REVOKE ALL ON public.lead_submissions FROM anon;
REVOKE INSERT, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.lead_submissions FROM authenticated;

-- Superadmin read/update flows in the admin Leads page still need these:
GRANT SELECT, UPDATE ON public.lead_submissions TO authenticated;
GRANT ALL ON public.lead_submissions TO service_role;