// The last copy of a student's data, kept on the device so the app still opens without a connection.
import type { User } from '@supabase/supabase-js';

const PREFIX = 'scholar-offline:';

export const isOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

export function saveSnapshot(name: string, userId: string, value: unknown): void {
  try {
    localStorage.setItem(`${PREFIX}${name}`, JSON.stringify({ userId, value }));
  } catch {
    // Storage full or blocked: offline use is a bonus.
  }
}

export function readSnapshot<T>(name: string, userId: string | null): T | null {
  try {
    const saved = JSON.parse(localStorage.getItem(`${PREFIX}${name}`) ?? 'null');
    return saved && saved.userId === userId ? (saved.value as T) : null;
  } catch {
    return null;
  }
}

export function clearSnapshots(): void {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // Nothing was saved.
  }
}

/** Who is signed in according to this device, for when an expired session can't be renewed. */
export function storedUser(): User | null {
  try {
    const key = Object.keys(localStorage).find((k) => /^sb-.+-auth-token$/.test(k));
    return key ? (JSON.parse(localStorage.getItem(key) ?? 'null')?.user ?? null) : null;
  } catch {
    return null;
  }
}
