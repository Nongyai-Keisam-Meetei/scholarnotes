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
