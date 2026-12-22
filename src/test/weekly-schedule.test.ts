import { describe, expect, it } from 'vitest';

import type { Course, WeeklyClass } from '@/lib/scholar-data';
import {
  classProblem,
  codesIn,
  sanitizeAttendance,
  sanitizeClasses,
  sanitizeCourses,
  sessionsForDate,
  weekdayIndex,
} from '@/lib/weekly-schedule';

const cls = (over: Partial<WeeklyClass>): WeeklyClass => ({
  id: 'a',
  day: 0,
  start: '09:00',
  end: '10:00',
  title: 'CH1101',
  location: '',
  ...over,
});

describe('weekly schedule', () => {
  it('counts Monday as day 0 and Sunday as day 6', () => {
    expect(weekdayIndex(new Date(2026, 11, 21))).toBe(0); // Mon 21 Dec 2026
    expect(weekdayIndex(new Date(2026, 11, 27))).toBe(6); // Sun
  });

  it('finds every course code in a label', () => {
    expect(codesIn('PH1101/CH1101 (1)')).toEqual(['PH1101', 'CH1101']);
    expect(codesIn('Lab - HS1101')).toEqual(['HS1101']);
    expect(codesIn('Library')).toEqual([]);
  });

  it('checks a class before it is saved', () => {
    expect(classProblem({ start: '09:00', end: '10:00', title: 'CH1101' })).toBeNull();
    expect(classProblem({ start: '10:00', end: '09:00', title: 'CH1101' })).toMatch(/after it starts/);
    expect(classProblem({ start: '09:00', end: '10:00', title: ' ' })).toMatch(/Enter the class/);
  });

  it("lists only that day's classes, in time order, with course details", () => {
    const classes = [
      cls({ id: 'late', start: '14:00', end: '15:00', title: 'MA1101', location: 'LH 16' }),
      cls({ id: 'early', start: '09:00', end: '10:00', title: 'CH1101' }),
      cls({ id: 'other', day: 1, title: 'ME1101' }),
    ];
    const courses: Course[] = [
      { code: 'CH 1101', name: 'Engineering Chemistry', faculty: 'Dr. Premananda' },
      { code: 'MA1101', name: 'Engineering Mathematics-I', faculty: 'Prof. Barchand' },
    ];
    const sessions = sessionsForDate(classes, courses, new Date(2026, 11, 21), { '2026-12-21|early': true });
    expect(sessions.map((s) => s.timeRange)).toEqual(['09:00 – 10:00', '14:00 – 15:00']);
    expect(sessions[0]).toMatchObject({
      id: '2026-12-21|early',
      subjectCode: 'CH1101',
      title: 'Engineering Chemistry',
      instructor: 'Dr. Premananda',
      attended: true,
    });
    expect(sessions[1]).toMatchObject({ location: 'LH 16', attended: false });
  });

  it('falls back to the typed label when the course is not in the list', () => {
    const [s] = sessionsForDate([cls({})], [], new Date(2026, 11, 21), {});
    expect(s).toMatchObject({ title: 'CH1101', instructor: '' });
  });

  it('drops malformed saved data', () => {
    expect(
      sanitizeClasses([
        cls({}),
        cls({ id: 'bad-day', day: 9 }),
        cls({ id: 'bad-time', start: '11:00', end: '10:00' }),
        cls({ id: 'a' }),
        'junk',
      ]).map((c) => c.id)
    ).toEqual(['a']);
    expect(sanitizeCourses([{ code: 'ME 1149' }, { code: 'me1149' }, {}])).toHaveLength(1);
    expect(sanitizeClasses('nope')).toEqual([]);
  });

  it('forgets old attendance ticks', () => {
    const now = new Date(2026, 11, 21);
    expect(
      sanitizeAttendance({ '2026-12-20|a': true, '2025-01-01|a': true, '2026-12-19|a': false, bad: true }, now)
    ).toEqual({ '2026-12-20|a': true });
  });
});
