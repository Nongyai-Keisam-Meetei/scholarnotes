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
