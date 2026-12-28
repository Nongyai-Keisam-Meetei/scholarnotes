import { describe, expect, it } from 'vitest';

import { randomTimetable } from '@/lib/random-timetable';
import { sanitizeClasses, sanitizeCourses } from '@/lib/weekly-schedule';

describe('random timetable', () => {
  it('gives the five theory subjects, three classes each, with lunch and library every day', () => {
    const theory = ['CE1201', 'CS1201', 'EC1201', 'EE1201', 'MA1201'];
    for (let run = 0; run < 200; run++) {
      const { courses, classes } = randomTimetable();
      expect(sanitizeCourses(courses)).toHaveLength(5);
      expect(courses.map((c) => c.code).sort()).toEqual(theory);
      expect(sanitizeClasses(classes)).toHaveLength(25);
      for (const code of theory) expect(classes.filter((c) => c.title === code)).toHaveLength(3);
      for (let day = 0; day < 5; day++) {
        const today = classes.filter((c) => c.day === day);
        expect(new Set(today.map((c) => c.title)).size).toBe(5);
        expect(new Set(today.map((c) => c.start)).size).toBe(5);
        expect(today.find((c) => c.title === 'Lunch break')?.start).toBe('12:00');
        expect(today.find((c) => c.title === 'Library')?.start).toBe('13:00');
      }
    }
  });
});
