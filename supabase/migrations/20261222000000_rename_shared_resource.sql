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
