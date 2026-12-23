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
