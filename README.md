

## Push notifications

1. Run `supabase/migrations/20261226000000_push_subscriptions.sql` in the Supabase SQL editor (once).
2. Make a key pair: `npx web-push generate-vapid-keys`.
3. Put the public key in `.env` and your hosting settings as `VITE_VAPID_PUBLIC_KEY`, then redeploy.
4. Set the Edge Function secrets. Use any long random string for `WEBHOOK_SECRET`:

   ```
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:you@example.com WEBHOOK_SECRET=...
   npx supabase functions deploy push --no-verify-jwt
   ```

5. In Supabase, open Database Webhooks and add two, both for **Insert** only: one on `shared_notices`,
   one on `shared_resources`. Each calls the `push` Edge Function with the HTTP header
   `x-webhook-secret: <your WEBHOOK_SECRET>`.
6. Each student turns on "Push notifications on this device" on their Profile page. On iPhone and iPad,
   they first add the site to the home screen and open it from there.

### Class attendance reminders

1. Run `supabase/migrations/20261229000000_class_reminders.sql` in the SQL editor (once).
2. Deploy the function again: `npx supabase functions deploy push --no-verify-jwt`.
3. Have the database call it every minute, with your own project reference and secret:

   ```sql
   create extension if not exists pg_cron;
   create extension if not exists pg_net;
   select cron.schedule('class-reminders', '* * * * *', $$
     select net.http_post(
       url := 'https://<project-ref>.supabase.co/functions/v1/push',
       headers := jsonb_build_object('Content-Type', 'application/json', 'x-webhook-secret', '<WEBHOOK_SECRET>'),
       body := '{"type":"REMIND"}'::jsonb
     );
   $$);
   ```

