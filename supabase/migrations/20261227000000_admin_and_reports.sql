-- Admins can delete any shared note or notice; students can report them.

CREATE TABLE IF NOT EXISTS public.admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE
);
-- No policies on purpose: the app can't read or change this table, only is_admin() can.
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admins FROM anon, authenticated;

-- The account must already exist and have a confirmed email.
INSERT INTO public.admins (user_id)
SELECT id FROM auth.users
WHERE lower(email) = 'scholarnotesmail@gmail.com' AND email_confirmed_at IS NOT NULL
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.admins WHERE user_id = auth.uid()) $$;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE POLICY "Admins can delete any shared material" ON public.shared_resources
  FOR DELETE TO authenticated USING ((select public.is_admin()));
CREATE POLICY "Admins can delete any notice" ON public.shared_notices
  FOR DELETE TO authenticated USING ((select public.is_admin()));

CREATE TABLE public.content_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('note', 'notice')),
  target_id uuid NOT NULL,
  reporter_id uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (reporter_id, target_id)
);
GRANT SELECT, INSERT, DELETE ON public.content_reports TO authenticated;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students can report as themselves" ON public.content_reports
  FOR INSERT TO authenticated WITH CHECK (reporter_id = (select auth.uid()));
CREATE POLICY "Admins can read reports" ON public.content_reports
  FOR SELECT TO authenticated USING ((select public.is_admin()));
CREATE POLICY "Admins can dismiss reports" ON public.content_reports
  FOR DELETE TO authenticated USING ((select public.is_admin()));
