import { supabase } from '@/integrations/supabase/client';

/** `unsupported` covers old browsers; `needs-install` is an iPhone or iPad not yet on the home screen. */
export type PushState = 'unconfigured' | 'unsupported' | 'needs-install' | 'blocked' | 'off' | 'on';

const publicKey = () => String(import.meta.env['VITE_VAPID_PUBLIC_KEY'] ?? '');

function isSupported() {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

function isAppleMobile() {
  // iPads report themselves as Macs, but Macs have no touch screen.
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  );
}

export function keyToBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

async function currentSubscription() {
  const registration = await navigator.serviceWorker.getRegistration('/');
  return (await registration?.pushManager.getSubscription()) ?? null;
}

// The table and function are newer than the generated Supabase types.
type Rpc = (name: string, args: Record<string, string>) => PromiseLike<{ error: unknown }>;
const rpc: Rpc = (name, args) => (supabase.rpc as unknown as Rpc).call(supabase, name, args);

async function save(subscription: PushSubscription) {
  const { endpoint, keys } = subscription.toJSON();
  if (!endpoint || !keys?.['p256dh'] || !keys['auth']) throw new Error('Incomplete subscription.');
  const { error } = await rpc('save_push_subscription', {
    p_endpoint: endpoint,
    p_p256dh: keys['p256dh'],
    p_auth: keys['auth'],
  });
  if (error) throw error;
}

export async function pushState(): Promise<PushState> {
  if (!publicKey()) return 'unconfigured';
  if (!isSupported()) {
    return typeof navigator !== 'undefined' && isAppleMobile() ? 'needs-install' : 'unsupported';
  }
  if (Notification.permission === 'denied') return 'blocked';
  return Notification.permission === 'granted' && (await currentSubscription()) ? 'on' : 'off';
}

/** Call from a tap or click: browsers ignore or penalise unprompted permission requests. */
export async function enablePush(): Promise<PushState> {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'blocked' : 'off';
  await navigator.serviceWorker.register('/sw.js');
  const registration = await navigator.serviceWorker.ready;
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyToBytes(publicKey()),
    }));
  await save(subscription);
  return 'on';
}

/** Stops notifications on this device. Call before signing out, while the row can still be removed. */
export async function disablePush(): Promise<void> {
  if (!isSupported()) return;
  const subscription = await currentSubscription();
  if (!subscription) return;
  const { endpoint } = subscription;
  await subscription.unsubscribe();
  const { error } = await rpc('remove_push_subscription', { p_endpoint: endpoint });
  // The browser has already dropped it, so the sender deletes a leftover row on its next try.
  if (error) console.error(error);
}

/** On app start: browsers can replace a subscription, so store whatever this device has now. */
export async function syncPush(): Promise<void> {
  if (!publicKey() || !isSupported() || Notification.permission !== 'granted') return;
  const subscription = await currentSubscription();
  if (subscription) await save(subscription);
}
