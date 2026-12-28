import { isImageFile, MAX_IMAGES_PER_SET } from './drive-files';
import { safeUrl } from './links';
import { MAX_TOPIC } from './syllabus';
import type { ResourceItem, SharedImage } from './scholar-data';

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

/** The row's JSON is client-writable, so keep only well-formed images. */
export function cleanImages(value: unknown): SharedImage[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const images: SharedImage[] = [];
  for (const entry of value.slice(0, MAX_IMAGES_PER_SET)) {
    if (typeof entry !== 'object' || entry === null) continue;
    const { driveFileId, fileName, size } = entry as Record<string, unknown>;
    if (typeof driveFileId !== 'string' || !/^[\w-]+$/.test(driveFileId)) continue;
    if (typeof fileName !== 'string' || !isImageFile(fileName)) continue;
    images.push({ driveFileId, fileName, size: typeof size === 'number' ? size : undefined });
  }
  return images.length > 0 ? images : undefined;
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
  const { images: _rawImages, externalUrl: rawUrl, topic: rawTopic, ...rest } = item;
  // Any student can write this JSON, so a link is only kept if it is a real web address.
  const externalUrl = safeUrl(rawUrl);
  const images = externalUrl ? undefined : cleanImages(_rawImages);
  if (externalUrl) delete rest.driveFileId;
  return {
    ...rest,
    // Older notes were saved as "Uploaded by name"; show them as "by name" too.
    ...(typeof rest.meta === 'string' ? { meta: rest.meta.replace('· Uploaded by ', '· by ') } : {}),
    ...(images ? { images } : {}),
    ...(externalUrl ? { externalUrl } : {}),
    ...(typeof rawTopic === 'string' && rawTopic ? { topic: rawTopic.slice(0, MAX_TOPIC) } : {}),
    id: row.id,
    ownerId: row.uploader_id,
    updatedLabel: formatUpdatedLabel(row.created_at, now),
    updatedAt: row.created_at,
  };
}
