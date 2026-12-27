import { describe, expect, it } from 'vitest';

import {
  filterResources,
  formatUploadedDate,
  resourceKind,
  type LibraryFilters,
} from '@/lib/library-filters';
import type { ResourceItem } from '@/lib/scholar-data';

const NOW = new Date(2026, 11, 16, 12).getTime();
const DAY = 24 * 60 * 60 * 1000;

function note(patch: Partial<ResourceItem> & { id: string }): ResourceItem {
  return {
    subject: 'MA1102',
    category: 'notes',
    badgeLabel: 'Class Notes',
    badgeTone: 'secondary',
    title: patch.id,
    meta: '',
    updatedLabel: 'Updated just now',
    previewMeta: '',
    previewBody: '',
    fileName: `${patch.id}.pdf`,
    ...patch,
  };
}

const notes = [
  note({ id: 'math-pdf-today', updatedAt: new Date(NOW - DAY).toISOString() }),
  note({ id: 'math-slides-old', fileName: 'deck.pptx', updatedAt: new Date(NOW - 45 * DAY).toISOString() }),
  note({ id: 'cs-doc-recent', subject: 'CS1101', fileName: 'notes.docx', updatedAt: new Date(NOW - 20 * DAY).toISOString() }),
  note({ id: 'cs-link-starter', subject: 'CS1101', fileName: 'ref.txt', externalUrl: 'https://visualgo.net', updatedLabel: 'Updated Dec 5' }),
];

const all: LibraryFilters = { subject: 'all', category: 'all', date: 'any', fileType: 'all', query: '' };
const ids = (filters: Partial<LibraryFilters>) =>
  filterResources(notes, { ...all, ...filters }, NOW).map((n) => n.id);

describe('library filters', () => {
  it('finds notes by subject', () => {
    expect(ids({ subject: 'CS1101' })).toEqual(['cs-doc-recent', 'cs-link-starter']);
    expect(ids({})).toHaveLength(4);
  });

  it('finds notes by date', () => {
    expect(ids({ date: 'week' })).toEqual(['math-pdf-today']);
    expect(ids({ date: 'month' })).toEqual(['math-pdf-today', 'cs-doc-recent', 'cs-link-starter']);
    expect(ids({ date: 'older' })).toEqual(['math-slides-old']);
  });

  it('finds notes by file type', () => {
    expect(ids({ fileType: 'pdf' })).toEqual(['math-pdf-today']);
    expect(ids({ fileType: 'slides' })).toEqual(['math-slides-old']);
    expect(ids({ fileType: 'document' })).toEqual(['cs-doc-recent']);
    expect(ids({ fileType: 'link' })).toEqual(['cs-link-starter']);
  });

  it('combines filters', () => {
    expect(ids({ subject: 'CS1101', date: 'month', fileType: 'document' })).toEqual(['cs-doc-recent']);
    expect(ids({ subject: 'MA1102', fileType: 'link' })).toEqual([]);
  });
});

describe('card logo and upload date', () => {
  it('picks the logo from the shelf first, then the file', () => {
    expect(resourceKind(note({ id: 'a', category: 'books', fileName: 'text.pdf' }))).toBe('pdf');
    expect(resourceKind(note({ id: 'b', category: 'slides', fileName: 'week1.pdf' }))).toBe('slides');
    expect(resourceKind(note({ id: 'c', fileName: 'deck.pptx' }))).toBe('slides');
    expect(resourceKind(note({ id: 'd', fileName: 'lecture.pdf' }))).toBe('pdf');
    expect(resourceKind(note({ id: 'e', fileName: 'Screenshot.png' }))).toBe('image');
    expect(resourceKind(note({ id: 'y', category: 'misc', externalUrl: 'https://youtu.be/abc' }))).toBe('youtube');
    expect(resourceKind(note({ id: 'f', category: 'misc', externalUrl: 'https://visualgo.net' }))).toBe('link');
    expect(resourceKind(note({ id: 'g', category: 'misc', fileName: 'data.bin' }))).toBe('file');
  });

  it('shows an upload date only when the note has a real timestamp', () => {
    expect(formatUploadedDate(note({ id: 'h', updatedAt: '2026-12-23T10:00:00.000Z' }))).toBe('23 Dec 2026');
    expect(formatUploadedDate(note({ id: 'i' }))).toBeNull();
    expect(formatUploadedDate(note({ id: 'j', updatedAt: 'not a date' }))).toBeNull();
  });
});
