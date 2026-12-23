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
