// Sends a push notification to classmates when a notice or note is added.
// Called by Supabase Database Webhooks, which prove who they are with x-webhook-secret.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';
import { messageFor } from './message.ts';

const env = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`${name} is not set`);
  return value;
};

Deno.serve(async (req) => {
  const secret = Deno.env.get('WEBHOOK_SECRET');
  if (!secret || req.headers.get('x-webhook-secret') !== secret) {
    return new Response('Forbidden', { status: 403 });
  }

  const message = messageFor(await req.json());
  if (!message) return Response.json({ sent: 0 });

  webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
  });

  // People who switched "New cohort note uploads" off on their profile.
  const muted = new Set<string>();
  if (message.kind === 'upload') {
    const { data, error } = await db
      .from('profiles')
      .select('id')
      .eq('preferences->>uploadNotifications', 'false');
    if (error) throw error;
    for (const row of data) muted.add(row.id);
  }

  const { data: subscriptions, error } = await db
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth, user_id')
    .limit(1000);
  if (error) throw error;

  const body = JSON.stringify(message.notification);
  let sent = 0;
  let failed = 0;
  await Promise.all(
    subscriptions
      .filter((s) => s.user_id !== message.senderId && !muted.has(s.user_id))
      .map(async (s) => {
        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            body,
            { TTL: 86400, timeout: 10_000 },
          );
          sent++;
        } catch (e) {
          const status = (e as { statusCode?: number }).statusCode;
          // 404 and 410: the browser dropped this subscription, so forget it.
          if (status === 404 || status === 410) {
            await db.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
          } else {
            failed++;
            console.error('Push failed', status, (e as Error).message);
          }
        }
      }),
  );
  return Response.json({ sent, failed });
});
