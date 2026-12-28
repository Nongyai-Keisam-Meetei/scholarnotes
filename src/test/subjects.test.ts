import { describe, expect, it } from 'vitest';
import { DEFAULT_COURSES, DEFAULT_WEEKLY_CLASSES } from '@/lib/default-timetable';
import { attendanceHint, sessionsForDate, subjectsFrom } from '@/lib/weekly-schedule';

describe('enrolled subjects', () => {
  it('lists exactly the enrolled subjects', () => {
    expect(subjectsFrom(DEFAULT_COURSES).map((s) => s.code)).toEqual([
      'CH1101', 'HS1101', 'IC1191', 'IC1192', 'MA1101', 'ME1101', 'ME1149', 'PH1101',
    ]);
    expect(subjectsFrom([])).toEqual([]);
  });

  it('treats Library and subjects not enrolled in as breaks', () => {
    const monday = sessionsForDate(DEFAULT_WEEKLY_CLASSES, DEFAULT_COURSES.slice(0, 1), new Date(2026, 11, 21), {});
    expect(monday.find((s) => s.subjectCode === 'CH1101')!.isBreak).toBe(false);
    expect(monday.find((s) => s.subjectCode === 'Library')!.isBreak).toBe(true);
    expect(monday.find((s) => s.subjectCode === 'HS1101')!.isBreak).toBe(true);
  });

  it('says how many classes can be skipped or are needed', () => {
    expect(attendanceHint(10, 10)).toBe('Can skip 2 classes');
    expect(attendanceHint(4, 5)).toBe("Can't skip the next class");
    expect(attendanceHint(2, 5)).toBe('Attend the next 10 classes to reach 80%');
    expect(attendanceHint(0, 0)).toBe('No classes held yet');
  });
});
