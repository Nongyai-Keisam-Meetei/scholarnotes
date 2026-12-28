import { describe, expect, it } from 'vitest';

import type { Course, WeeklyClass } from '@/lib/scholar-data';
import {
  classProblem,
  codesIn,
  sanitizeAttendance,
  sanitizeClasses,
  sanitizeCourses,
  sessionsForDate,
  subjectOptions,
  timeSlots,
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
    expect(sessions.map((s) => s.timeRange)).toEqual(['9:00 AM – 10:00 AM', '2:00 PM – 3:00 PM']);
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

import { DEFAULT_COURSES, DEFAULT_WEEKLY_CLASSES } from '@/lib/default-timetable';
import { attendanceByCourse } from '@/lib/weekly-schedule';

describe('attendance by course', () => {
  const stat = (rows: ReturnType<typeof attendanceByCourse>, code: string) => rows.find((r) => r.code === code)!;
  const monday = '2026-12-21';

  it('counts a class as held once it has started, and ticks as attended', () => {
    const rows = attendanceByCourse(
      DEFAULT_WEEKLY_CLASSES,
      DEFAULT_COURSES,
      { [`${monday}|default-0-09:00`]: true },
      monday,
      new Date(2026, 11, 21, 11, 30)
    );
    expect(stat(rows, 'CH1101')).toMatchObject({ attended: 1, total: 1, name: 'Engineering Chemistry' });
    expect(stat(rows, 'HS1101')).toMatchObject({ attended: 0, total: 1 });
    expect(stat(rows, 'PH1101')).toMatchObject({ attended: 0, total: 1 });
    // The 15:00 lab hasn't started, so it isn't held yet.
    expect(stat(rows, 'MA1101')).toMatchObject({ attended: 0, total: 0 });
  });

  it('counts a tick on a class that has not started yet', () => {
    const rows = attendanceByCourse(
      DEFAULT_WEEKLY_CLASSES,
      DEFAULT_COURSES,
      { [`${monday}|default-0-15:00`]: true },
      monday,
      new Date(2026, 11, 21, 8, 0)
    );
    // The PH1101/CH1101 lab counts for both courses.
    expect(stat(rows, 'CH1101')).toMatchObject({ attended: 1, total: 1 });
    expect(stat(rows, 'PH1101')).toMatchObject({ attended: 1, total: 1 });
  });

  it('counts every earlier day since the start, and nothing before it', () => {
    const fromMonday = attendanceByCourse(DEFAULT_WEEKLY_CLASSES, DEFAULT_COURSES, {}, monday, new Date(2026, 11, 22, 20, 0));
    // Mon CH1101, Mon lab (1), Tue lab (2) = 3 classes held for CH1101.
    expect(stat(fromMonday, 'CH1101').total).toBe(3);
    const fromTuesday = attendanceByCourse(DEFAULT_WEEKLY_CLASSES, DEFAULT_COURSES, {}, '2026-12-22', new Date(2026, 11, 22, 20, 0));
    expect(stat(fromTuesday, 'CH1101').total).toBe(1);
  });

  it('ignores slots that name no course', () => {
    const rows = attendanceByCourse(DEFAULT_WEEKLY_CLASSES, DEFAULT_COURSES, {}, monday, new Date(2026, 11, 21, 20, 0));
    expect(rows.some((r) => r.code === 'LIBRARY')).toBe(false);
  });
});

describe('choices in the Add class card', () => {
  it('lists each start and end time once, earliest first', () => {
    const classes = [
      cls({ id: '1', start: '14:00', end: '15:00' }),
      cls({ id: '2', start: '09:00', end: '10:00' }),
      cls({ id: '3', day: 2, start: '14:00', end: '15:00' }),
      cls({ id: '4', start: '09:00', end: '11:00' }),
    ];
    expect(timeSlots(classes)).toEqual([
      { start: '09:00', end: '10:00' },
      { start: '09:00', end: '11:00' },
      { start: '14:00', end: '15:00' },
    ]);
  });

  it('lists the courses, then any other name the timetable uses, without repeats', () => {
    const courses: Course[] = [
      { code: 'ME1101', name: 'Engineering Mechanics', faculty: '' },
      { code: 'CH1101', name: '', faculty: '' },
    ];
    const classes = [
      cls({ id: '1', title: 'ch 1101' }),
      cls({ id: '2', title: 'Library' }),
      cls({ id: '3', title: 'Library' }),
      cls({ id: '4', title: 'PH1101/CH1101 (1)' }),
    ];
    expect(subjectOptions(courses, classes)).toEqual([
      { value: 'CH1101', label: 'CH1101' },
      { value: 'ME1101', label: 'ME1101 · Engineering Mechanics' },
      { value: 'Library', label: 'Library' },
      { value: 'PH1101/CH1101 (1)', label: 'PH1101/CH1101 (1)' },
    ].sort((a, b) => a.value.localeCompare(b.value)));
  });
});

describe('classes that did not happen', () => {
  // Monday 4 January 2027 is a teaching day.
  const classes = [{ id: 'a', day: 0, start: '09:00', end: '10:00', title: 'CS1101', location: '' }];
  const key = '2027-01-04|a';
  const now = new Date(2027, 0, 4, 12, 0);

  it('are left out of the totals, even if ticked', () => {
    const [course] = attendanceByCourse(classes, DEFAULT_COURSES, { [key]: true }, '2027-01-04', now, { [key]: true });
    expect(course).toMatchObject({ attended: 0, total: 0 });
  });

  it('are flagged on the day schedule', () => {
    const [session] = sessionsForDate(classes, [], new Date(2027, 0, 4), {}, { [key]: true });
    expect(session?.notHeld).toBe(true);
  });
});
