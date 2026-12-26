import type { RecentFile, ResourceItem } from '@/lib/scholar-data';

export const MAX_RECENT_FILES = 6;

/** The dashboard entry for a library note, stamped with the moment it was opened. */
export function recentEntryFor(item: ResourceItem, now: Date = new Date()): RecentFile {
  return {
    id: `rf-${item.id}`,
    resourceId: item.id,
    title: item.title,
    subject: item.subject,
    categoryLabel: item.badgeLabel,
    categoryTone:
      item.category === 'notes' ? 'secondary' : item.category === 'slides' ? 'slides' : 'neutral',
    opened: 'Just now',
    openedAt: now.toISOString(),
    previewMeta: item.previewMeta,
    previewBody: item.previewBody,
    fileName: item.fileName,
  };
}

/** Puts a file at the top of the list. Opening one that is already there moves it up instead of repeating it. */
export function withOpened(list: RecentFile[], entry: RecentFile): RecentFile[] {
  const rest = list.filter(
    (file) => file.id !== entry.id && (!entry.resourceId || file.resourceId !== entry.resourceId)
  );
  return [entry, ...rest].slice(0, MAX_RECENT_FILES);
}

/** The note a recent entry points to. Entries saved before ids were stored are matched by their details. */
export function resolveRecent(file: RecentFile, resources: ResourceItem[]): ResourceItem | undefined {
  if (file.resourceId) return resources.find((item) => item.id === file.resourceId);
  return resources.find(
    (item) =>
      item.title === file.title && item.subject === file.subject && item.fileName === file.fileName
  );
}

/** When an entry was opened. Older entries have no stamp, but their id holds the time they were added. */
function openedTime(file: Pick<RecentFile, 'id' | 'openedAt'>): number | null {
  if (file.openedAt) {
    const stamp = new Date(file.openedAt).getTime();
    if (!Number.isNaN(stamp)) return stamp;
  }
  const legacy = /^rf-(\d{13})$/.exec(file.id);
  return legacy ? Number(legacy[1]) : null;
}

/** "Just now", "5 min ago", "3 h ago", "2 days ago" or a date, instead of a label saved once and never updated. */
export function openedLabel(
  file: Pick<RecentFile, 'id' | 'opened' | 'openedAt'>,
  now: Date = new Date()
): string {
  const stamp = openedTime(file);
  if (stamp === null) return file.opened;
  const minutes = Math.max(0, Math.floor((now.getTime() - stamp) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(stamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
