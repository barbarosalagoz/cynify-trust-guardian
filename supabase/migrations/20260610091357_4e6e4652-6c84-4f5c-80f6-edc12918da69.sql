-- Lead submissions captured from public Demo and Contact forms.
-- Source of truth so no lead is ever lost even if email delivery fails.

CREATE TABLE IF NOT EXISTS public.lead_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  form_type text NOT NULL CHECK (form_type IN ('demo', 'contact')),
  full_name text NOT NULL,
  work_email text NOT NULL,
  company text,
  phone text,
  role text,
  organization_type text,
  user_count text,
  main_interest text,
  service_interest text,
  subject text,
  message text,
  consent boolean NOT NULL DEFAULT false,
  source_lang text,
  source_url text,
  ip_address text,
  user_agent text,
  notification_status text NOT NULL DEFAULT 'pending'
    CHECK (notification_status IN ('pending', 'sent', 'failed', 'skipped')),
  notification_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lead_submissions_created_at_idx
  ON public.lead_submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS lead_submissions_form_type_idx
  ON public.lead_submissions (form_type);

-- GRANTs: no anon, no authenticated. Only service role (edge function) writes.
-- Superadmins read via the policy below using the existing has_role() helper.
GRANT SELECT ON public.lead_submissions TO authenticated;
GRANT ALL ON public.lead_submissions TO service_role;

ALTER TABLE public.lead_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Superadmins can read lead submissions"
  ON public.lead_submissions
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'::app_role));

-- updated_at trigger
CREATE TRIGGER trg_lead_submissions_updated_at
  BEFORE UPDATE ON public.lead_submissions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();