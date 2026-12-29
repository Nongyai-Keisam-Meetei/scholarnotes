import { useSyncExternalStore } from 'react';

// What this device has cleared and already looked at. Both bells read the same copy.
interface State {
  cleared: string[];
  seenAt: string;
}

const EMPTY: State = { cleared: [], seenAt: '' };
const KEEP = 500;
const key = (userId: string) => `scholar-notifications:${userId}`;
const listeners = new Set<() => void>();
const cache = new Map<string, State>();

function read(userId: string): State {
  let state = cache.get(userId);
  if (!state) {
    state = EMPTY;
    try {
      const saved = JSON.parse(window.localStorage.getItem(key(userId)) ?? 'null');
      if (saved && Array.isArray(saved.cleared)) {
        state = { cleared: saved.cleared, seenAt: String(saved.seenAt ?? '') };
      }
    } catch {
      // Storage can be blocked; clearing then lasts until the app closes.
    }
    cache.set(userId, state);
  }
  return state;
}

function write(userId: string, state: State) {
  cache.set(userId, state);
  try {
    window.localStorage.setItem(key(userId), JSON.stringify(state));
  } catch {
    // Kept in memory only.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function useNotificationState(userId: string | null) {
  const state = useSyncExternalStore(
    subscribe,
    () => (userId ? read(userId) : EMPTY),
    () => EMPTY
  );
  return {
    ...state,
    clear: (ids: string[]) => {
      if (!userId) return;
      const now = read(userId);
      write(userId, { ...now, cleared: [...new Set([...now.cleared, ...ids])].slice(-KEEP) });
    },
    markSeen: () => {
      if (userId) write(userId, { ...read(userId), seenAt: new Date().toISOString() });
    },
  };
}
