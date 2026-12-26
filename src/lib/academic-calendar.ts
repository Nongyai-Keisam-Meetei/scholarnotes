/**
 * NIT Manipur Academic Calendar 2027 (notification NITM.3/(21-Acad)/A-Calendar/2022/447).
 * Only the dates that concern B.Tech students. Holidays come from a separate list (holidays.ts).
 */
import { HOLIDAY_EVENTS, RESTRICTED_EVENTS, isHoliday } from './holidays';
import type { CalendarEvent } from './scholar-data';

export const ACADEMIC_PREFIX = 'nitm-';

type Type = 'deadline' | 'exam' | 'activity';
/** [start, last day or '', type, short label, description] */
type Row = [string, string, Type, string, string];

const ROWS: Row[] = [
  // Even semester
  ['01-02', '01-03', 'activity', 'Registration', 'Semester registration'],
  ['01-04', '01-06', 'deadline', 'Late reg.', 'Late registration with fine'],
  ['01-04', '', 'activity', 'Classes begin', 'Even semester classes begin'],
  ['01-29', '', 'deadline', 'Assignment 1', 'Last date for first assignment submission'],
  ['01-29', '', 'deadline', 'Unit test 1', 'Last date for completion of first unit test'],
  ['02-26', '', 'deadline', 'Assignment 2', 'Last date for second assignment submission'],
  ['02-26', '', 'deadline', 'Unit test 2', 'Last date for completion of second unit test'],
  ['03-15', '03-19', 'exam', 'Mid-sem', 'Mid Semester Theory Examination'],
  ['03-29', '', 'activity', 'Mid-sem scripts', 'Last date for showing mid-sem answer scripts'],
  ['04-16', '', 'deadline', 'Assignment 3', 'Last date for third assignment submission'],
  ['04-16', '', 'deadline', 'Unit test 3', 'Last date for completion of third unit test'],
  ['04-20', '04-23', 'deadline', 'Exam reg.', 'Registration for parallel end semester examination'],
  ['04-26', '04-28', 'exam', 'Lab exams', 'Laboratory End Semester Examination'],
  ['05-04', '', 'activity', 'Last day', 'Last working day of semester'],
  ['05-04', '', 'deadline', 'Feedback', 'Online submission of feedback'],
  ['05-06', '05-18', 'exam', 'End-sem', 'End Semester Theory Examination'],
  ['05-21', '', 'deadline', 'Script queries', 'Last date for clarification of end-sem answer scripts'],
  ['05-22', '07-18', 'activity', 'Vacation', 'Vacation for B.Tech students'],
  ['05-27', '', 'activity', 'Grades out', 'Provisional grade report available online'],
  ['06-04', '', 'deadline', 'Grade appeal', 'Last date to appeal a grade to the course instructor'],
  ['06-10', '06-11', 'deadline', 'Branch change', 'Branch change applications (tentative)'],
  ['06-18', '', 'activity', 'Branch result', 'Finalisation of branch change'],
  // Odd semester
  ['07-19', '07-20', 'activity', 'Registration', 'Semester registration'],
  ['07-21', '07-23', 'deadline', 'Late reg.', 'Late registration with fine'],
  ['07-21', '', 'activity', 'Classes begin', 'Odd semester classes begin'],
  ['08-18', '', 'deadline', 'Assignment 1', 'Last date for first assignment submission'],
  ['08-18', '', 'deadline', 'Unit test 1', 'Last date for completion of first unit test'],
  ['09-16', '', 'deadline', 'Assignment 2', 'Last date for second assignment submission'],
  ['09-16', '', 'deadline', 'Unit test 2', 'Last date for completion of second unit test'],
  ['09-20', '09-24', 'exam', 'Mid-sem', 'Mid Semester Theory Examination'],
  ['10-18', '', 'deadline', 'Assignment 3', 'Last date for third assignment submission'],
  ['10-18', '', 'deadline', 'Unit test 3', 'Last date for completion of third unit test'],
  ['10-29', '', 'activity', 'Mid-sem scripts', 'Last date for showing mid-sem answer scripts'],
  ['11-11', '11-12', 'exam', 'Lab exams', 'Laboratory End Semester Examination'],
  ['11-22', '', 'activity', 'Last day', 'Last working day of semester'],
  ['11-22', '', 'deadline', 'Feedback', 'Online submission of feedback'],
  ['11-24', '12-03', 'exam', 'End-sem', 'End Semester Theory Examination'],
  ['12-09', '', 'deadline', 'Script queries', 'Last date for clarification of end-sem answer scripts'],
  ['12-09', '2028-01-01', 'activity', 'Vacation', 'Vacation for B.Tech students'],
  ['12-15', '', 'activity', 'Grades out', 'Provisional grade report available online'],
  ['12-16', '', 'deadline', 'Grade appeal', 'Last date to appeal a grade to the course instructor'],
];

const full = (d: string) => (d.length === 5 ? `2027-${d}` : d);

export const ACADEMIC_EVENTS: CalendarEvent[] = ROWS.map(([start, end, type, chipLabel, detail], i) => ({
  id: `${ACADEMIC_PREFIX}${i}`,
  date: full(start),
  ...(end ? { endDate: full(end) } : {}),
  title: detail,
  chipLabel,
  type,
  detail,
}));

/** Everything built in. Holidays come first so they show in a crowded day cell. */
export const INSTITUTE_EVENTS: CalendarEvent[] = [...HOLIDAY_EVENTS, ...ACADEMIC_EVENTS, ...RESTRICTED_EVENTS];

/** First day of classes to last working day, for each 2027 semester. */
const TERMS = [
  ['2027-01-04', '2027-05-04'],
  ['2027-07-21', '2027-11-22'],
] as const;

/** False on 2027 holidays and outside the teaching terms. Other years are left alone. */
export function isTeachingDay(key: string): boolean {
  if (!key.startsWith('2027-')) return true;
  return !isHoliday(key) && TERMS.some(([from, to]) => key >= from && key <= to);
}
