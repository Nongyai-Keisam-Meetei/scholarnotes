import { SEMESTER_SUBJECTS } from './curriculum';
import type { Course, WeeklyClass } from './scholar-data';
import { newId } from './weekly-schedule';

const SLOTS = [
  ['09:00', '10:00'],
  ['10:00', '11:00'],
  ['11:00', '12:00'],
  ['14:00', '15:00'],
  ['15:00', '16:00'],
  ['16:00', '17:00'],
] as const;
/** Semester II entries that aren't theory papers: the workshop and the activity credit. */
const NOT_THEORY = new Set(['ME1201']);
/** The same every weekday; neither is an enrolled subject, so no attendance is counted. */
const BREAKS = [
  ['12:00', '13:00', 'Lunch break'],
  ['13:00', '14:00', 'Library'],
] as const;
const PER_DAY = 6;

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * The five Semester II theory subjects on a random Monday to Friday timetable: three classes a
 * day, three a week for each subject, never the same subject twice in a day. Lunch is at 12
 * and library at 1.
 */
export function randomTimetable(random: () => number = Math.random): {
  courses: Course[];
  classes: WeeklyClass[];
} {
  const picked = shuffled(
    SEMESTER_SUBJECTS[2]!.filter((s) => !NOT_THEORY.has(s.code)),
    random
  );
  const classes: WeeklyClass[] = [];
  for (let day = 0; day < 5; day++) {
    const slots = shuffled(SLOTS, random).slice(0, PER_DAY);
    slots.forEach(([start, end], i) => {
      const subject = picked[(day * PER_DAY + i) % picked.length]!;
      // New ids, so attendance ticks of the old classes don't move to other subjects.
      classes.push({ id: `${newId()}-${day}-${start}`, day, start, end, title: subject.code, location: '' });
    });
    for (const [start, end, title] of BREAKS) {
      classes.push({ id: `${newId()}-${day}-${start}`, day, start, end, title, location: '' });
    }
  }
  return { courses: picked.map((s) => ({ ...s, faculty: '' })), classes };
}
