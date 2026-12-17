CREATE TABLE public.shared_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  uploader_id uuid NOT NULL DEFAULT auth.uid(),
  subject text NOT NULL,
  item jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX shared_resources_created_at_idx ON public.shared_resources (created_at DESC, id);
CREATE INDEX shared_resources_uploader_id_idx ON public.shared_resources (uploader_id);
GRANT SELECT, INSERT, DELETE ON public.shared_resources TO authenticated;
GRANT ALL ON public.shared_resources TO service_role;
ALTER TABLE public.shared_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in students can read all shared materials" ON public.shared_resources
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Students can share materials as themselves" ON public.shared_resources
  FOR INSERT TO authenticated WITH CHECK (uploader_id = (select auth.uid()));
CREATE POLICY "Students can delete their own shared materials" ON public.shared_resources
  FOR DELETE TO authenticated USING (uploader_id = (select auth.uid()));
