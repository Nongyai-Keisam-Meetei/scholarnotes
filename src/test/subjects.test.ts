import { describe, expect, it } from 'vitest';
import { DEFAULT_COURSES, DEFAULT_WEEKLY_CLASSES } from '@/lib/default-timetable';
import { attendanceHint, subjectsFrom } from '@/lib/weekly-schedule';

describe('subjects from the timetable', () => {
  it('lists exactly the timetabled courses', () => {
    expect(subjectsFrom(DEFAULT_WEEKLY_CLASSES, DEFAULT_COURSES).map((s) => s.code)).toEqual([
      'CH1101', 'HS1101', 'IC1192', 'MA1101', 'ME1101', 'ME1149', 'PH1101',
    ]);
    expect(subjectsFrom([], DEFAULT_COURSES)).toEqual([]);
  });

  it('says how many classes can be skipped or are needed', () => {
    expect(attendanceHint(10, 10)).toBe('Can skip 2 classes');
    expect(attendanceHint(4, 5)).toBe("Can't skip the next class");
    expect(attendanceHint(2, 5)).toBe('Attend the next 10 classes to reach 80%');
    expect(attendanceHint(0, 0)).toBe('No classes held yet');
  });
});
