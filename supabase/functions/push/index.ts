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

  const payload = await req.json();
  const reminding = payload?.type === 'REMIND';
  const message = reminding ? null : messageFor(payload);
  if (!reminding && !message) return Response.json({ sent: 0 });

  webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
  });

  if (!message) return Response.json(await sendReminders(db));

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

  const targets = subscriptions.filter((s) => s.user_id !== message.senderId && !muted.has(s.user_id));
  const body = JSON.stringify(message.notification);
  return Response.json(await deliver(db, targets.map((s) => ({ ...s, body })), 86400));
});

type Target = { endpoint: string; p256dh: string; auth: string; body: string };
type Db = ReturnType<typeof createClient<any>>;

async function deliver(db: Db, targets: Target[], ttl: number) {
  let sent = 0;
  let failed = 0;
  await Promise.all(
    targets.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          s.body,
          { TTL: ttl, timeout: 10_000 },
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
  return { sent, failed };
}

/** Called every minute: sends the class reminders that are due. */
async function sendReminders(db: Db) {
  const now = Date.now();
  // Taking the rows out as they are read means two runs can't send the same one.
  const { data: due, error } = await db
    .from('class_reminders')
    .delete()
    .lte('send_at', new Date(now).toISOString())
    .select('user_id, session_id, send_at, title, body');
  if (error) throw error;
  // One that is long overdue is no use any more.
  const current = due.filter((r) => now - Date.parse(r.send_at) < 20 * 60_000);
  if (current.length === 0) return { sent: 0, failed: 0 };

  const { data: subscriptions, error: subscriptionError } = await db
    .from('push_subscriptions')
    .select('endpoint, p256dh, auth, user_id')
    .in('user_id', [...new Set(current.map((r) => r.user_id))]);
  if (subscriptionError) throw subscriptionError;

  const targets = current.flatMap((r) => {
    const body = JSON.stringify({
      title: r.title,
      body: r.body,
      url: '/',
      tag: `class-${r.session_id}`,
      session: r.session_id,
    });
    return subscriptions.filter((s) => s.user_id === r.user_id).map((s) => ({ ...s, body }));
  });
  return deliver(db, targets, 1800);
}
