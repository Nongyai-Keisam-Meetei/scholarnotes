import type { Course, WeeklyClass } from './scholar-data';

/**
 * B.Tech Semester I, Group III (Computer Science and Engineering), Lecture Hall 16.
 * Students start from this timetable and change whatever differs for them.
 * Day 0 is Monday. The lunch break (13:00 to 14:00) is simply a gap.
 */
const LECTURE_HALL = 'Lecture Hall 16';

const slot = (day: number, start: string, end: string, title: string, location = ''): WeeklyClass => ({
  // Fixed ids, so attendance ticks survive a reset to the default.
  id: `default-${day}-${start}`,
  day,
  start,
  end,
  title,
  location,
});

export const DEFAULT_WEEKLY_CLASSES: WeeklyClass[] = [
  // Monday
  slot(0, '09:00', '10:00', 'CH1101', LECTURE_HALL),
  slot(0, '10:00', '11:00', 'HS1101', LECTURE_HALL),
  slot(0, '11:00', '12:00', 'PH1101', LECTURE_HALL),
  slot(0, '12:00', '13:00', 'Library'),
  slot(0, '14:00', '15:00', 'MA1101', LECTURE_HALL),
  slot(0, '15:00', '17:00', 'PH1101/CH1101 (1)'),
  // Tuesday
  slot(1, '09:00', '10:00', 'ME1101', LECTURE_HALL),
  slot(1, '10:00', '11:00', 'ME1149', LECTURE_HALL),
  slot(1, '11:00', '12:00', 'HS1101', LECTURE_HALL),
  slot(1, '12:00', '13:00', 'Library'),
  slot(1, '14:00', '15:00', 'MA1101', LECTURE_HALL),
  slot(1, '15:00', '17:00', 'PH1101/CH1101 (2)'),
  // Wednesday
  slot(2, '09:00', '10:00', 'MA1101', LECTURE_HALL),
  slot(2, '10:00', '12:00', 'ME1149', LECTURE_HALL),
  slot(2, '12:00', '13:00', 'Library'),
  slot(2, '14:00', '16:00', 'PH1101/CH1101 (3)'),
  slot(2, '16:00', '17:00', 'ME1101', LECTURE_HALL),
  // Thursday
  slot(3, '09:00', '10:00', 'PH1101', LECTURE_HALL),
  slot(3, '10:00', '11:00', 'ME1101', LECTURE_HALL),
  slot(3, '11:00', '12:00', 'CH1101', LECTURE_HALL),
  slot(3, '12:00', '13:00', 'Library'),
  slot(3, '14:00', '16:00', 'PH1101/CH1101 (4)'),
  slot(3, '16:00', '17:00', 'IC1192'),
  // Friday
  slot(4, '09:00', '10:00', 'CH1101', LECTURE_HALL),
  slot(4, '10:00', '11:00', 'PH1101', LECTURE_HALL),
  slot(4, '11:00', '13:00', 'Lab - HS1101'),
  slot(4, '14:00', '15:00', 'ME1101', LECTURE_HALL),
  slot(4, '15:00', '17:00', 'ME1149', LECTURE_HALL),
];

export const DEFAULT_COURSES: Course[] = [
  { code: 'CH1101', name: 'Engineering Chemistry', faculty: 'Dr. Premananda' },
  { code: 'ME1101', name: 'Engineering Mechanics', faculty: 'Dr. Shahnawaz' },
  { code: 'MA1101', name: 'Engineering Mathematics-I', faculty: 'Prof. Barchand' },
  { code: 'PH1101', name: 'Engineering Physics', faculty: 'Dr. Bibhu P Swain' },
  { code: 'ME1149', name: 'Engineering Drawing', faculty: 'Dr. Mrinal Bhowmick' },
  { code: 'HS1101', name: 'Professional Communication Skills', faculty: 'Dr. Sangeeta Laishram' },
  { code: 'IC1191', name: 'Induction Programme', faculty: 'Dr. Khelchandra Thongam' },
  { code: 'IC1192', name: 'Extra Academic Activity-I (NCC/NSS)', faculty: 'Dr. Monarita' },
];
