ALTER TABLE public.lead_submissions
  ADD COLUMN IF NOT EXISTS correlation_id uuid,
  ADD COLUMN IF NOT EXISTS lead_status text NOT NULL DEFAULT 'new',
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz,
  ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS internal_notes text;

-- Validate lead_status via trigger (CHECK constraints are fine here, but use trigger for forward compat)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'lead_submissions_lead_status_check'
  ) THEN
    ALTER TABLE public.lead_submissions
      ADD CONSTRAINT lead_submissions_lead_status_check
      CHECK (lead_status IN ('new','contacted','qualified','unqualified','converted'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS lead_submissions_created_at_idx
  ON public.lead_submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS lead_submissions_lead_status_idx
  ON public.lead_submissions (lead_status);

-- Allow superadmins to update review fields
DROP POLICY IF EXISTS "Superadmins can update lead submissions" ON public.lead_submissions;
CREATE POLICY "Superadmins can update lead submissions"
  ON public.lead_submissions
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'superadmin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'superadmin'::app_role));

-- updated_at trigger if missing
DROP TRIGGER IF EXISTS update_lead_submissions_updated_at ON public.lead_submissions;
CREATE TRIGGER update_lead_submissions_updated_at
  BEFORE UPDATE ON public.lead_submissions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();