import { describe, expect, it } from 'vitest';

import {
  MAX_RECENT_FILES,
  openedLabel,
  recentEntryFor,
  resolveRecent,
  withOpened,
} from '@/lib/recent-files';
import type { RecentFile, ResourceItem } from '@/lib/scholar-data';

function note(over: Partial<ResourceItem> & { id: string }): ResourceItem {
  return {
    subject: 'MA1102',
    category: 'notes',
    badgeLabel: 'Class Notes',
    badgeTone: 'secondary',
    title: over.id,
    meta: '',
    updatedLabel: '',
    previewMeta: '',
    previewBody: '',
    fileName: `${over.id}.pdf`,
    ...over,
  };
}

const NOW = new Date(2026, 11, 26, 12, 0, 0);
const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString();
const MIN = 60 * 1000;

describe('recent files list', () => {
  it('puts the newest file first and moves a reopened one up instead of repeating it', () => {
    let list: RecentFile[] = [];
    for (const id of ['a', 'b', 'c']) list = withOpened(list, recentEntryFor(note({ id }), NOW));
    expect(list.map((f) => f.resourceId)).toEqual(['c', 'b', 'a']);
    list = withOpened(list, recentEntryFor(note({ id: 'a' }), NOW));
    expect(list.map((f) => f.resourceId)).toEqual(['a', 'c', 'b']);
  });

  it('keeps only the latest few', () => {
    let list: RecentFile[] = [];
    for (let i = 0; i < 10; i++) list = withOpened(list, recentEntryFor(note({ id: `n${i}` }), NOW));
    expect(list).toHaveLength(MAX_RECENT_FILES);
    expect(list[0]!.resourceId).toBe('n9');
  });

  it('finds the note behind an entry, including entries saved before ids were stored', () => {
    const items = [note({ id: 'x', title: 'Limits' }), note({ id: 'y', title: 'Series' })];
    expect(resolveRecent(recentEntryFor(items[1]!, NOW), items)?.id).toBe('y');
    const legacy: RecentFile = {
      ...recentEntryFor(items[0]!, NOW),
      id: 'rf-1766400000000',
    };
    delete legacy.resourceId;
    expect(resolveRecent(legacy, items)?.id).toBe('x');
    expect(resolveRecent(recentEntryFor(note({ id: 'gone' }), NOW), items)).toBeUndefined();
  });

  it('turns the opened time into a label that keeps up with the clock', () => {
    const entry = (openedAt?: string): RecentFile => {
      const file = recentEntryFor(note({ id: 'a' }), NOW);
      file.openedAt = openedAt;
      return file;
    };
    expect(openedLabel(entry(ago(20 * 1000)), NOW)).toBe('Just now');
    expect(openedLabel(entry(ago(5 * MIN)), NOW)).toBe('5 min ago');
    expect(openedLabel(entry(ago(3 * 60 * MIN)), NOW)).toBe('3 h ago');
    expect(openedLabel(entry(ago(24 * 60 * MIN)), NOW)).toBe('1 day ago');
    expect(openedLabel(entry(ago(3 * 24 * 60 * MIN)), NOW)).toBe('3 days ago');
  });

  it('reads the time of older entries from their id', () => {
    const legacy = {
      id: `rf-${NOW.getTime() - 2 * 60 * MIN}`,
      opened: 'Just now',
    };
    expect(openedLabel(legacy, NOW)).toBe('2 h ago');
    expect(openedLabel({ id: 'custom', opened: 'Yesterday' }, NOW)).toBe('Yesterday');
  });
});
