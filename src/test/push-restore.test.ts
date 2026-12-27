import { beforeEach, describe, expect, it, vi } from 'vitest';

const rpc = vi.fn(async () => ({ error: null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));

describe('notifications across signing out and in', () => {
  let subscription: unknown = null;
  const make = () => ({
    endpoint: 'https://push.example/1',
    toJSON: () => ({ endpoint: 'https://push.example/1', keys: { p256dh: 'p', auth: 'a' } }),
    unsubscribe: async () => {
      subscription = null;
    },
  });
  const registration = {
    pushManager: {
      getSubscription: async () => subscription,
      subscribe: async () => (subscription = make()),
    },
  };

  beforeEach(() => {
    vi.stubEnv('VITE_VAPID_PUBLIC_KEY', '-_8');
    vi.stubGlobal('Notification', { permission: 'granted' });
    vi.stubGlobal('PushManager', class {});
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        register: async () => registration,
        ready: Promise.resolve(registration),
        getRegistration: async () => registration,
      },
    });
    localStorage.clear();
    subscription = make();
  });

  it('switches them back on for the same student only', async () => {
    const { pausePush, syncPush } = await import('@/lib/push');
    await pausePush('asha');
    expect(subscription).toBeNull();
    await syncPush('ravi');
    expect(subscription).toBeNull();
    await syncPush('asha');
    expect(subscription).not.toBeNull();
  });

  it('stays off when the student had turned them off', async () => {
    const { disablePush, pausePush, syncPush } = await import('@/lib/push');
    await disablePush();
    await pausePush('asha');
    await syncPush('asha');
    expect(subscription).toBeNull();
  });
});
