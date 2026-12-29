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

-- ===== rename_shared_resource =====
-- Lets a student change the title of a note they uploaded, and nothing else about it.
CREATE OR REPLACE FUNCTION public.rename_shared_resource(resource_id uuid, new_title text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  clean_title text := left(btrim(COALESCE(new_title, '')), 200);
BEGIN
  IF clean_title = '' THEN
    RAISE EXCEPTION 'A title is required.' USING ERRCODE = '22023';
  END IF;

  UPDATE public.shared_resources
  SET item = jsonb_set(item, '{title}', to_jsonb(clean_title))
  WHERE id = resource_id
    AND uploader_id = (select auth.uid());

  IF NOT FOUND THEN
    RAISE EXCEPTION 'That note does not exist, or you did not upload it.' USING ERRCODE = '42501';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.rename_shared_resource(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.rename_shared_resource(uuid, text) TO authenticated;

-- ===== edit_shared_notice =====
-- Lets a student edit a notice they posted. Only the notice's own text fields can change,
-- and only the author can change them.
CREATE OR REPLACE FUNCTION public.edit_shared_notice(notice_id uuid, changes jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  allowed constant text[] := ARRAY[
    'title', 'body', 'category', 'categoryLabel', 'subject', 'dateLabel', 'calendarDate', 'calendarChip'
  ];
  patch jsonb;
BEGIN
  IF changes IS NULL OR jsonb_typeof(changes) <> 'object' THEN
    RAISE EXCEPTION 'Invalid changes.' USING ERRCODE = '22023';
  END IF;

  -- Keep only the allowed keys. Only the date may be cleared (null); everything else is text.
  SELECT COALESCE(jsonb_object_agg(key, value), '{}'::jsonb) INTO patch
  FROM jsonb_each(changes)
  WHERE key = ANY (allowed)
    AND (jsonb_typeof(value) = 'string' OR (key = 'calendarDate' AND jsonb_typeof(value) = 'null'));

  IF patch ? 'title' AND (btrim(patch ->> 'title') = '' OR length(patch ->> 'title') > 200) THEN
    RAISE EXCEPTION 'The title must be 1 to 200 characters.' USING ERRCODE = '22023';
  END IF;
  IF patch ? 'body' AND length(patch ->> 'body') > 2000 THEN
    RAISE EXCEPTION 'The details are too long.' USING ERRCODE = '22023';
  END IF;
  IF patch ? 'category' AND (patch ->> 'category') NOT IN ('exam', 'deadline', 'dept') THEN
    RAISE EXCEPTION 'Unknown category.' USING ERRCODE = '22023';
  END IF;

  UPDATE public.shared_notices
  SET item = (item || patch) - ARRAY(SELECT key FROM jsonb_each(patch) WHERE value = 'null'::jsonb)
  WHERE id = notice_id
    AND author_id = (select auth.uid());

  IF NOT FOUND THEN
    RAISE EXCEPTION 'That notice does not exist, or you did not post it.' USING ERRCODE = '42501';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.edit_shared_notice(uuid, jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.edit_shared_notice(uuid, jsonb) TO authenticated;

-- ===== enable_realtime =====
-- Sends changes to shared notices and shared notes to signed-in students' open pages as they
-- happen, so new posts appear (and pop an alert) without a refresh. Row-level security still
-- decides who receives what.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'shared_notices'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.shared_notices;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'shared_resources'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.shared_resources;
  END IF;
END
$$;

commit;

-- Class reminders waiting to be sent. Each student's app fills in their own upcoming ones.
CREATE TABLE public.class_reminders (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL CHECK (length(session_id) <= 80),
  send_at timestamptz NOT NULL,
  title text NOT NULL CHECK (length(title) <= 150),
  body text NOT NULL CHECK (length(body) <= 200),
  PRIMARY KEY (user_id, session_id)
);
CREATE INDEX class_reminders_send_at_idx ON public.class_reminders (send_at);

ALTER TABLE public.class_reminders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.class_reminders FROM public, anon, authenticated;
GRANT ALL ON public.class_reminders TO service_role;

-- Replaces the signed-in student's queue.
CREATE OR REPLACE FUNCTION public.set_class_reminders(p_rows jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Sign in first.' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.class_reminders WHERE user_id = auth.uid();
  INSERT INTO public.class_reminders (user_id, session_id, send_at, title, body)
  SELECT auth.uid(), r.session_id, r.send_at, left(r.title, 150), left(r.body, 200)
  FROM jsonb_to_recordset(p_rows) AS r(session_id text, send_at timestamptz, title text, body text)
  LIMIT 600
  ON CONFLICT DO NOTHING;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.set_class_reminders(jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.set_class_reminders(jsonb) TO authenticated;
