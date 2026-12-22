import { describe, expect, it } from 'vitest';

import { DEFAULT_COURSES, DEFAULT_WEEKLY_CLASSES } from '@/lib/default-timetable';
import { codesIn, compareClasses, normalizeCode, sanitizeClasses, sanitizeCourses } from '@/lib/weekly-schedule';

describe('default timetable', () => {
  it('is valid saved data, so nothing is dropped when it is loaded', () => {
    expect(sanitizeClasses(DEFAULT_WEEKLY_CLASSES)).toHaveLength(DEFAULT_WEEKLY_CLASSES.length);
    expect(sanitizeCourses(DEFAULT_COURSES)).toHaveLength(DEFAULT_COURSES.length);
  });

  it('has no overlapping classes on any day', () => {
    const sorted = [...DEFAULT_WEEKLY_CLASSES].sort(compareClasses);
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i]!.day === sorted[i - 1]!.day) {
        expect(sorted[i]!.start >= sorted[i - 1]!.end).toBe(true);
      }
    }
  });

  it('only mentions courses that are in the course list', () => {
    const known = new Set(DEFAULT_COURSES.map((c) => normalizeCode(c.code)));
    for (const c of DEFAULT_WEEKLY_CLASSES) {
      for (const code of codesIn(c.title)) expect(known.has(code)).toBe(true);
    }
  });
});
