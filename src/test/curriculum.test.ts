import { describe, expect, it } from 'vitest';

import { SEMESTER_ELECTIVES, SEMESTER_SUBJECTS, coursesForSemester, hasSemesterSubjects } from '@/lib/curriculum';
import { DEFAULT_COURSES } from '@/lib/default-timetable';

describe('curriculum', () => {
  it('covers all eight semesters without repeating a code', () => {
    expect(Object.keys(SEMESTER_SUBJECTS)).toHaveLength(8);
    const codes = [...Object.values(SEMESTER_SUBJECTS), ...Object.values(SEMESTER_ELECTIVES)].flat().map((s) => s.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('keeps what the student already has for the same code or name', () => {
    const codes = coursesForSemester(1, DEFAULT_COURSES).map((c) => c.code);
    expect(codes).toContain('ME1149');
    expect(codes).not.toContain('ME1102');
    expect(hasSemesterSubjects(1, DEFAULT_COURSES)).toBe(true);
    expect(hasSemesterSubjects(3, DEFAULT_COURSES)).toBe(false);
  });
});
