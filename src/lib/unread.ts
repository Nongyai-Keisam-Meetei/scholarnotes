import { useEffect, useMemo } from 'react';

const KEEP = 2000;
const storageKey = (userId: string, section: string) => `scholar-seen:${userId}:${section}`;

export function readSeen(userId: string, section: string): string[] | null {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(storageKey(userId, section)) ?? 'null');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : null;
  } catch {
    return null;
  }
}

/** How many of `ids` the student hasn't seen. Nothing is "new" the very first time. */
export function countUnread(ids: string[], seen: string[] | null): number {
  if (!seen) return 0;
  const known = new Set(seen);
  return ids.filter((id) => !known.has(id)).length;
}

/**
 * The unread count for one tab. `ids` are other people's items (null until they have loaded);
 * opening the tab (`viewing`) marks them all as seen on this device.
 */
export function useUnread(userId: string | null, section: string, ids: string[] | null, viewing: boolean): number {
  const count = useMemo(
    () => (!userId || !ids || viewing ? 0 : countUnread(ids, readSeen(userId, section))),
    [userId, section, ids, viewing]
  );
  useEffect(() => {
    if (!userId || !ids) return;
    const seen = readSeen(userId, section);
    if (seen && !viewing) return;
    try {
      const all = [...new Set([...(seen ?? []), ...ids])].slice(-KEEP);
      window.localStorage.setItem(storageKey(userId, section), JSON.stringify(all));
    } catch {
      // Storage can be blocked; the counts are then simply not shown.
    }
  }, [userId, section, ids, viewing]);
  return count;
}
