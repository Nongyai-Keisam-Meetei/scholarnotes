CREATE TABLE public.shared_notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL DEFAULT auth.uid(),
  item jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX shared_notices_created_at_idx ON public.shared_notices (created_at DESC, id);
CREATE INDEX shared_notices_author_id_idx ON public.shared_notices (author_id);
GRANT SELECT, INSERT, DELETE ON public.shared_notices TO authenticated;
GRANT ALL ON public.shared_notices TO service_role;
ALTER TABLE public.shared_notices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in students can read all notices" ON public.shared_notices
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Students can post notices as themselves" ON public.shared_notices
  FOR INSERT TO authenticated WITH CHECK (author_id = (select auth.uid()));
CREATE POLICY "Students can delete their own notices" ON public.shared_notices
  FOR DELETE TO authenticated USING (author_id = (select auth.uid()));
