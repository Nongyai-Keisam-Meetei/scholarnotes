import { isTeachingDay } from './academic-calendar';
import { dateKey, formatTimeRange, parseKey } from './dates';
import type { Course, ScheduleSession, Subject, SubjectIconName, WeeklyClass } from './scholar-data';

export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const MAX_CLASSES = 120;
export const MAX_COURSES = 40;
export const MAX_TITLE = 60;
export const MAX_LOCATION = 60;
export const MAX_COURSE_NAME = 80;
/** How long a day's attendance ticks are kept. */
const ATTENDANCE_KEEP_DAYS = 120;

/** Monday = 0 … Sunday = 6. */
export function weekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
export function isTime(value: unknown): value is string {
  return typeof value === 'string' && TIME.test(value);
}

export function newId(prefix = 'c'): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function classProblem(input: { start: string; end: string; title: string }): string | null {
  if (!input.title.trim()) return 'Enter the class, for example CH1101.';
  if (!isTime(input.start) || !isTime(input.end)) return 'Choose a start and end time.';
  if (input.start >= input.end) return 'The class must end after it starts.';
  return null;
}

export function compareClasses(a: WeeklyClass, b: WeeklyClass): number {
  return a.day - b.day || a.start.localeCompare(b.start) || a.end.localeCompare(b.end) || a.title.localeCompare(b.title);
}

export interface TimeSlot {
  start: string;
  end: string;
}

/** The distinct start and end times used by a set of classes, earliest first: the choices in the Add class card. */
export function timeSlots(classes: Pick<WeeklyClass, 'start' | 'end'>[]): TimeSlot[] {
  const found = new Map<string, TimeSlot>();
  for (const c of classes) found.set(`${c.start}|${c.end}`, { start: c.start, end: c.end });
  return [...found.values()].sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));
}

export interface SubjectOption {
  /** What is saved as the class name. */
  value: string;
  /** What the dropdown shows. */
  label: string;
}

/**
 * The subjects to choose from when adding a class: every listed course, plus any other name the
 * timetable already uses (a lab batch such as "PH1101/CH1101 (1)", or "Library").
 */
export function subjectOptions(courses: Course[], classes: Pick<WeeklyClass, 'title'>[]): SubjectOption[] {
  const found = new Map<string, SubjectOption>();
  for (const c of courses) {
    found.set(normalizeCode(c.code), { value: c.code, label: c.name ? `${c.code} · ${c.name}` : c.code });
  }
  for (const c of classes) {
    const key = normalizeCode(c.title);
    if (key && !found.has(key)) found.set(key, { value: c.title, label: c.title });
  }
  return [...found.values()].sort((a, b) => a.value.localeCompare(b.value));
}

/** "CH 1101" and "ch1101" are the same course. */
export function normalizeCode(code: string): string {
  return code.replace(/\s+/g, '').toUpperCase();
}

/** Course codes mentioned in a label: "PH1101/CH1101 (1)" gives PH1101 and CH1101. */
export function codesIn(text: string): string[] {
  const found = text.match(/[A-Za-z]{2,4}\s?\d{3,4}[A-Za-z]?/g) ?? [];
  return [...new Set(found.map(normalizeCode))];
}

/**
 * The enrolled subjects a timetable label stands for. None means it is a break ("Library") or
 * a subject the student isn't enrolled in, and there is nothing to attend.
 */
export function enrolledIn(title: string, courses: Course[]): string[] {
  const enrolled = new Set(courses.map((c) => normalizeCode(c.code)));
  // The whole label is checked too, for a subject whose code isn't letters and digits.
  return unique([...codesIn(title), normalizeCode(title)]).filter((code) => enrolled.has(code));
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

/** The classes happening on one date, in time order, ready for the dashboard. */
export function sessionsForDate(
  classes: WeeklyClass[],
  courses: Course[],
  date: Date,
  attendance: Record<string, boolean>,
  notHeld: Record<string, boolean> = {}
): ScheduleSession[] {
  const key = dateKey(date);
  if (!isTeachingDay(key)) return [];
  const day = weekdayIndex(date);
  const byCode = new Map(courses.map((c) => [normalizeCode(c.code), c]));
  return classes
    .filter((c) => c.day === day)
    .sort(compareClasses)
    .map((c) => {
      const codes = enrolledIn(c.title, courses);
      const matched = codes
        .map((code) => byCode.get(code))
        .filter((course): course is Course => Boolean(course));
      const id = `${key}|${c.id}`;
      return {
        id,
        time: c.start,
        end: c.end,
        timeRange: formatTimeRange(c.start, c.end),
        subjectCode: c.title,
        title: unique(matched.map((m) => m.name)).join(' / ') || c.title,
        location: c.location,
        instructor: unique(matched.map((m) => m.faculty)).join(', '),
        attended: attendance[id] === true,
        notHeld: notHeld[id] === true,
        isBreak: codes.length === 0,
      };
    });
}

function text(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

/** Saved data is read back defensively: anything malformed is dropped. */
export function sanitizeClasses(value: unknown): WeeklyClass[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: WeeklyClass[] = [];
  for (const raw of value.slice(0, MAX_CLASSES)) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as Record<string, unknown>;
    const id = text(r['id'], 40);
    const day = r['day'];
    const title = text(r['title'], MAX_TITLE);
    if (!id || seen.has(id) || !title) continue;
    if (typeof day !== 'number' || !Number.isInteger(day) || day < 0 || day > 6) continue;
    if (!isTime(r['start']) || !isTime(r['end']) || r['start'] >= r['end']) continue;
    seen.add(id);
    out.push({ id, day, start: r['start'], end: r['end'], title, location: text(r['location'], MAX_LOCATION) });
  }
  return out;
}

export function sanitizeCourses(value: unknown): Course[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: Course[] = [];
  for (const raw of value.slice(0, MAX_COURSES)) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as Record<string, unknown>;
    const code = text(r['code'], 20);
    const key = normalizeCode(code);
    if (!code || seen.has(key)) continue;
    seen.add(key);
    out.push({ code, name: text(r['name'], MAX_COURSE_NAME), faculty: text(r['faculty'], MAX_COURSE_NAME) });
  }
  return out;
}

/** Keeps recent "attended" ticks, keyed `YYYY-MM-DD|classId`. */
export function sanitizeAttendance(value: unknown, now: Date): Record<string, boolean> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
  const oldest = now.getTime() - ATTENDANCE_KEEP_DAYS * 24 * 60 * 60 * 1000;
  const out: Record<string, boolean> = {};
  for (const [key, ticked] of Object.entries(value)) {
    const match = /^(\d{4}-\d{2}-\d{2})\|.{1,40}$/.exec(key);
    if (!match || ticked !== true) continue;
    if (parseKey(match[1]!).getTime() < oldest) continue;
    out[key] = true;
  }
  return out;
}

export interface CourseAttendance {
  code: string;
  name: string;
  /** Classes of this course the student marked as attended. */
  attended: number;
  /** Classes of this course held so far: every one that has started since tracking began. */
  total: number;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * Attendance per course, worked out from the timetable and the student's ticks. A class counts
 * as held once its start time has passed, from `startKey` until now; a tick on a class that
 * hasn't started yet counts too. Only enrolled subjects are counted. A label naming two of
 * them ("PH1101/CH1101 (1)") counts for both; "Library" counts for none.
 */
export function attendanceByCourse(
  classes: WeeklyClass[],
  courses: Course[],
  attendance: Record<string, boolean>,
  startKey: string,
  now: Date,
  notHeld: Record<string, boolean> = {}
): CourseAttendance[] {
  const today = dateKey(now);
  const nowTime = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  const byCode = new Map(courses.map((c) => [normalizeCode(c.code), c]));
  const ordered = [...classes].sort(compareClasses);

  // Every enrolled subject is listed, even before its first class: timetabled ones first.
  const stats = new Map<string, CourseAttendance>();
  const codes = unique([...ordered.flatMap((c) => enrolledIn(c.title, courses)), ...byCode.keys()]);
  for (const code of codes) {
    stats.set(code, { code, name: byCode.get(code)?.name || code, attended: 0, total: 0 });
  }

  const end = parseKey(today);
  const cursor = parseKey(startKey);
  for (let guard = 0; cursor <= end && guard < 400; guard++, cursor.setDate(cursor.getDate() + 1)) {
    const key = dateKey(cursor);
    const day = weekdayIndex(cursor);
    for (const c of ordered) {
      if (c.day !== day) continue;
      // A class that didn't happen counts neither as held nor as attended.
      if (notHeld[`${key}|${c.id}`] === true) continue;
      const ticked = attendance[`${key}|${c.id}`] === true;
      const held = isTeachingDay(key) && (key < today || c.start <= nowTime);
      if (!held && !ticked) continue;
      for (const code of enrolledIn(c.title, courses)) {
        const stat = stats.get(code)!;
        stat.total += 1;
        if (ticked) stat.attended += 1;
      }
    }
  }
  return [...stats.values()];
}

export function isDateKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parseKey(value).getTime());
}
  
const SUBJECT_ICONS: Record<string, SubjectIconName> = {
  MA: 'functions',
  PH: 'bolt',
  EE: 'bolt',
  EC: 'cell_tower',
  CS: 'terminal',
  CH: 'eco',
  ES: 'eco',
  ME: 'memory',
};

/** The student's subjects: the ones they are enrolled in, in code order. */
export function subjectsFrom(
  courses: Course[],
  tracker: CourseAttendance[] | null = null
): Subject[] {
  const names = new Map(courses.map((c) => [normalizeCode(c.code), c]));
  const marks = new Map((tracker ?? []).map((row) => [row.code, row]));
  return [...names.keys()]
    .sort()
    .map((code, index) => {
      const course = names.get(code);
      const name = course?.name || code;
      return {
        code,
        name,
        shortName: name,
        sidebarLabel: name === code ? code : `${code} · ${name}`,
        professor: course?.faculty ?? '',
        icon: SUBJECT_ICONS[code.slice(0, 2)] ?? 'computer',
        attended: marks.get(code)?.attended ?? 0,
        total: marks.get(code)?.total ?? 0,
        baseFileCount: 0,
        pinned: true,
        tone: index % 2 === 0 ? 'pale-sky' : 'icy-blue',
        barColor: 'secondary',
      };
    });
}

/** How many classes of a course are timetabled from Monday to Sunday of the week holding `date`. */
export function classesInWeek(classes: WeeklyClass[], courses: Course[], date: Date): number {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - weekdayIndex(date));
  let count = 0;
  for (let day = 0; day < 7; day++) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + day);
    // Holidays and breaks have no classes; "Library" isn't an enrolled subject, so isn't one.
    if (!isTeachingDay(dateKey(d))) continue;
    count += classes.filter((c) => c.day === day && enrolledIn(c.title, courses).length > 0).length;
  }
  return count;
}

/** The attendance, in percent, a student must keep. */
export const MIN_ATTENDANCE = 75;

/** Whether a class can be skipped, or how many must be attended, to stay at `minimum` percent. */
export function attendanceHint(attended: number, total: number, minimum = MIN_ATTENDANCE): string {
  if (total === 0) return 'No classes held yet';
  const spare = attended * 100 - minimum * total;
  if (spare >= 0) {
    const skip = Math.floor(spare / minimum);
    return skip === 0 ? "Can't skip the next class" : `Can skip ${skip} ${skip === 1 ? 'class' : 'classes'}`;
  }
  const need = Math.ceil(-spare / (100 - minimum));
  return `Attend the next ${need === 1 ? 'class' : `${need} classes`} to reach ${minimum}%`;
}
