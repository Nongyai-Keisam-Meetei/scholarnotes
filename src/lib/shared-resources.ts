import type { ResourceItem } from './scholar-data';

/** A row of the shared library as stored online. */
export interface SharedResourceRow {
  id: string;
  uploader_id: string;
  item: unknown;
  created_at: string;
}

/** Only the student who uploaded a shared item may delete it; starter items have no owner. */
export function canDeleteResource(
  item: Pick<ResourceItem, 'ownerId'>,
  userId: string | null
): boolean {
  return Boolean(userId) && item.ownerId === userId;
}

export function formatUpdatedLabel(createdAt: string, now: number): string {
  const minutes = Math.floor((now - new Date(createdAt).getTime()) / 60000);
  if (!Number.isFinite(minutes) || minutes < 1) return 'Updated just now';
  if (minutes < 60) return `Updated ${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Updated ${hours} h ago`;
  const days = Math.floor(hours / 24);
  return `Updated ${days} day${days === 1 ? '' : 's'} ago`;
}

/** Turns a stored row into a library item, always trusting the row for id and owner. */
export function toResourceItem(
  row: SharedResourceRow,
  now: number
): ResourceItem | null {
  const raw = row.item;
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const item = raw as ResourceItem;
  if (typeof item.title !== 'string' || typeof item.subject !== 'string')
    return null;
  return {
    ...item,
    id: row.id,
    ownerId: row.uploader_id,
    updatedLabel: formatUpdatedLabel(row.created_at, now),
    updatedAt: row.created_at,
  };
}
