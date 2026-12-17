-- Paste this whole file into Supabase Dashboard > SQL Editor and click Run (once, on a new project).
-- Same content as supabase/migrations/, for people not using the Supabase CLI.
begin;

-- ===== create_profiles_with_workspace =====
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  preferences jsonb NOT NULL DEFAULT '{"attendanceAlerts": true, "uploadNotifications": true}'::jsonb,
  workspace jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own profile" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = (select auth.uid()));

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (select auth.uid()))
  WITH CHECK (id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(trim(NEW.raw_user_meta_data ->> 'display_name'), ''),
      NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
      NULLIF(trim(NEW.raw_user_meta_data ->> 'name'), ''),
      split_part(COALESCE(NEW.email, ''), '@', 1)
    )
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.set_profiles_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_profiles_updated_at();

-- ===== create_shared_resources =====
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

-- ===== create_shared_notices =====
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

commit;
