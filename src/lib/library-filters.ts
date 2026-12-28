import { isYouTubeUrl } from './links';
import type { ResourceCategory, ResourceItem, SubjectCode } from './scholar-data';

export type SubjectFilter = 'all' | SubjectCode;
export type CategoryFilter = 'all' | ResourceCategory;
export type DateFilter = 'any' | 'week' | 'month' | 'older';
export type FileType = 'pdf' | 'document' | 'slides' | 'image' | 'link' | 'other';
export type FileTypeFilter = 'all' | FileType;

export const DATE_FILTER_OPTIONS: { value: DateFilter; label: string }[] = [
  { value: 'any', label: 'Any date' },
  { value: 'week', label: 'Last 7 days' },
  { value: 'month', label: 'Last 30 days' },
  { value: 'older', label: 'Older than 30 days' },
];

export const FILE_TYPE_OPTIONS: { value: FileTypeFilter; label: string }[] = [
  { value: 'all', label: 'All file types' },
  { value: 'pdf', label: 'PDF' },
  { value: 'document', label: 'Document' },
  { value: 'slides', label: 'Slides' },
  { value: 'image', label: 'Image' },
  { value: 'link', label: 'Web link or video' },
  { value: 'other', label: 'Other' },
];

const EXTENSION_TYPES: Record<string, FileType> = {
  pdf: 'pdf',
  doc: 'document',
  docx: 'document',
  txt: 'document',
  md: 'document',
  rtf: 'document',
  odt: 'document',
  ppt: 'slides',
  pptx: 'slides',
  key: 'slides',
  odp: 'slides',
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  webp: 'image',
  heic: 'image',
};

/** A note that points at a website or video is a link, whatever its saved file name is. */
export function resourceFileType(item: Pick<ResourceItem, 'fileName' | 'externalUrl'>): FileType {
  if (item.externalUrl) return 'link';
  const extension = item.fileName.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSION_TYPES[extension] ?? 'other';
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * When a note was last updated. Shared notes carry a real timestamp; starter notes only
 * have a label such as "Updated Dec 5", read as the most recent such day that is not in
 * the future. Returns null when the date cannot be told.
 */
export function resourceDate(
  item: Pick<ResourceItem, 'updatedAt' | 'updatedLabel'>,
  now: number
): number | null {
  if (item.updatedAt) {
    const stamp = new Date(item.updatedAt).getTime();
    if (Number.isFinite(stamp)) return stamp;
  }
  const label = item.updatedLabel.toLowerCase();
  if (/just now|min ago|h ago/.test(label)) return now;
  const daysAgo = /(\d+) days? ago/.exec(label);
  if (daysAgo?.[1]) return now - Number(daysAgo[1]) * DAY_MS;
  const named = /updated ([a-z]{3})[a-z]* (\d{1,2})/.exec(label);
  if (named?.[1] && named[2]) {
    const month = MONTHS.indexOf(named[1]);
    if (month < 0) return null;
    const year = new Date(now).getFullYear();
    const thisYear = new Date(year, month, Number(named[2])).getTime();
    return thisYear <= now ? thisYear : new Date(year - 1, month, Number(named[2])).getTime();
  }
  return null;
}

export function matchesDateFilter(date: number | null, filter: DateFilter, now: number): boolean {
  if (filter === 'any') return true;
  if (date === null) return false;
  const age = now - date;
  if (filter === 'week') return age <= 7 * DAY_MS;
  if (filter === 'month') return age <= 30 * DAY_MS;
  return age > 30 * DAY_MS;
}

export interface LibraryFilters {
  subject: SubjectFilter;
  category: CategoryFilter;
  date: DateFilter;
  fileType: FileTypeFilter;
  query: string;
}

/** A note is shown only when it passes every filter that is set. */
export function filterResources(
  resources: ResourceItem[],
  filters: LibraryFilters,
  now: number
): ResourceItem[] {
  const q = filters.query.trim().toLowerCase();
  return resources.filter(
    (item) =>
      (filters.subject === 'all' || item.subject === filters.subject) &&
      (filters.category === 'all' || item.category === filters.category) &&
      (filters.fileType === 'all' || resourceFileType(item) === filters.fileType) &&
      matchesDateFilter(resourceDate(item, now), filters.date, now) &&
      (!q ||
        item.title.toLowerCase().includes(q) ||
        item.meta.toLowerCase().includes(q) ||
        item.badgeLabel.toLowerCase().includes(q) ||
        Boolean(item.topic?.toLowerCase().includes(q)))
  );
}

export type ResourceKind = 'slides' | 'pdf' | 'image' | 'note' | 'youtube' | 'link' | 'file';

/**
 * Which logo a note gets in the library. Links are told apart by their address and files by
 * their type; anything filed under slides counts as slides.
 */
export function resourceKind(
  item: Pick<ResourceItem, 'category' | 'fileName' | 'externalUrl'>
): ResourceKind {
  if (item.externalUrl) return isYouTubeUrl(item.externalUrl) ? 'youtube' : 'link';
  const type = resourceFileType(item);
  if (item.category === 'slides' || type === 'slides') return 'slides';
  if (type === 'pdf') return 'pdf';
  if (type === 'image') return 'image';
  if (item.category === 'notes' || type === 'document') return 'note';
  return 'file';
}

/** The day a shared note was uploaded, like "23 Dec 2026". Null for starter notes without a real timestamp. */
export function formatUploadedDate(item: Pick<ResourceItem, 'updatedAt'>): string | null {
  if (!item.updatedAt) return null;
  const stamp = new Date(item.updatedAt);
  if (Number.isNaN(stamp.getTime())) return null;
  return stamp.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
