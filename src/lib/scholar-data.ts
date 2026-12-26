import type { ThemeName } from './theme';
export type SubjectCode =
  | 'MA1102'
  | 'EE1101'
  | 'EC1102'
  | 'CS1101'
  | 'ES1101'
  | 'CS LAB'
  | 'EE LAB';

export type SubjectIconName =
  | 'functions'
  | 'bolt'
  | 'cell_tower'
  | 'terminal'
  | 'eco'
  | 'computer'
  | 'memory';

export interface Subject {
  code: SubjectCode;
  name: string;
  shortName: string;
  sidebarLabel: string;
  professor: string;
  icon: SubjectIconName;
  attended: number;
  total: number;
  baseFileCount: number;
  pinned?: boolean;
  tone: 'pale-sky' | 'icy-blue' | 'error';
  barColor: 'secondary' | 'accent' | 'wisteria' | 'icy-blue' | 'error';
}

export interface ScheduleSession {
  id: string;
  time: string;
  timeRange: string;
  /** The subject's code, or for a weekly-timetable class the label the student typed. */
  subjectCode: string;
  title: string;
  location: string;
  instructor: string;
  attended: boolean;
  /** The student marked this day's class as not having happened. */
  notHeld?: boolean;
}

/** One class in a student's weekly timetable. It repeats every week on `day`. */
export interface WeeklyClass {
  id: string;
  /** 0 = Monday … 6 = Sunday. */
  day: number;
  /** 24-hour HH:MM. */
  start: string;
  end: string;
  /** What the student calls it, usually a course code such as "CH1101". */
  title: string;
  /** Room or hall; may be empty. */
  location: string;
}

/** A course in the student's course list: the code, its name and who teaches it. */
export interface Course {
  code: string;
  name: string;
  faculty: string;
}

export type ResourceCategory = 'notes' | 'slides' | 'books' | 'misc';

/** One image of an image set shared as a single note. */
export interface SharedImage {
  driveFileId: string;
  fileName: string;
  size?: number | undefined;
}

export interface ResourceItem {
  id: string;
  subject: SubjectCode;
  category: ResourceCategory;
  badgeLabel: string;
  badgeTone: 'secondary' | 'slides' | 'neutral' | 'youtube' | 'website';
  title: string;
  meta: string;
  updatedLabel: string;
  /** ISO time of the last update; set on shared notes, missing on starter notes. */
  updatedAt?: string;
  previewMeta: string;
  previewBody: string;
  formula?: string | undefined;
  pageLabel?: string;
  fileName: string;
  /** Google Drive file ID, set on notes uploaded with a file. */
  driveFileId?: string;
  /** Set when several images were uploaded together: every image, in order. The first one is also `driveFileId`. */
  images?: SharedImage[];
  hasFullPdf?: boolean;
  externalUrl?: string;
  codeSnippet?: string | undefined;
  codeLanguage?: string | undefined;
  /** Set on notes students uploaded to the shared library: the uploader's account id. */
  ownerId?: string;
}

export interface RecentFile {
  id: string;
  /** The library note this entry opens. Entries saved before this was stored don't have it. */
  resourceId?: string | undefined;
  /** ISO time the file was last opened. */
  openedAt?: string | undefined;
  title: string;
  subject: SubjectCode;
  categoryLabel: string;
  categoryTone: 'secondary' | 'neutral' | 'slides';
  opened: string;
  previewMeta: string;
  previewBody: string;
  fileName: string;
  hasFullPdf?: boolean;
}

export type NoticeCategory = 'exam' | 'deadline' | 'dept';

export interface NoticeItem {
  id: string;
  category: NoticeCategory;
  categoryLabel: string;
  subject: SubjectCode;
  title: string;
  dateLabel: string;
  isUrgent?: boolean;
  body: string;
  postedBy: string;
  /** The student who posted it; only they can edit or delete it. Missing on starter notices. */
  authorId?: string;
  actionType: 'exam' | 'pin' | 'rsvp' | 'upload';
  /** YYYY-MM-DD; notices without a date can't be pinned. */
  calendarDate?: string;
  calendarChip?: string;
  pinnedToCalendar?: boolean;
  rsvpSaved?: boolean;
}

export interface RadarItem {
  id: string;
  title: string;
  meta: string;
  countdown: string;
  tone: 'error' | 'icy-blue' | 'pale-sky' | 'neutral';
}

export interface CalendarEvent {
  id: string;
  /** YYYY-MM-DD */
  date?: string;
  /** YYYY-MM-DD, set when the event runs over several days. */
  endDate?: string;
  /** Only on events saved by the old version: day of December 2026. */
  day?: number;
  title: string;
  chipLabel: string;
  type: 'session' | 'deadline' | 'exam' | 'activity' | 'holiday';
  /** A restricted holiday: leave a person may choose, not a day off for all. */
  optional?: boolean;
  detail: string;
}

export interface ChecklistItem {
  id: string;
  date?: string;
  day?: number;
  title: string;
  meta: string;
  completed: boolean;
}

export interface UserPreferences {
  attendanceAlerts: boolean;
  uploadNotifications: boolean;
  theme: ThemeName;
}

export const INITIAL_SUBJECTS: Subject[] = [
  {
    code: 'MA1102',
    name: 'Engineering Mathematics II',
    shortName: 'Eng. Mathematics II',
    sidebarLabel: 'MA1102 · Math II',
    professor: '',
    icon: 'functions',
    attended: 0,
    total: 0,
    baseFileCount: 0,
    pinned: true,
    tone: 'pale-sky',
    barColor: 'secondary',
  },
  {
    code: 'EE1101',
    name: 'Electrical Engineering',
    shortName: 'Electrical Engineering',
    sidebarLabel: 'EE1101 · Electrical',
    professor: '',
    icon: 'bolt',
    attended: 0,
    total: 0,
    baseFileCount: 0,
    pinned: true,
    tone: 'icy-blue',
    barColor: 'accent',
  },
  {
    code: 'EC1102',
    name: 'Electrical Eng. & Comm.',
    shortName: 'Electrical Eng. & Comm.',
    sidebarLabel: 'EC1102 · EE & Comm',
    professor: '',
    icon: 'cell_tower',
    attended: 0,
    total: 0,
    baseFileCount: 0,
    pinned: true,
    tone: 'pale-sky',
    barColor: 'wisteria',
  },
  {
    code: 'CS1101',
    name: 'Introduction to Computing',
    shortName: 'Introduction to Computing',
    sidebarLabel: 'CS1101 · Computing',
    professor: '',
    icon: 'terminal',
    attended: 0,
    total: 0,
    baseFileCount: 0,
    pinned: true,
    tone: 'icy-blue',
    barColor: 'secondary',
  },
  {
    code: 'ES1101',
    name: 'Environmental Sustainability',
    shortName: 'Env. Sustainability',
    sidebarLabel: 'ES1101 · Sustainability',
    professor: '',
    icon: 'eco',
    attended: 0,
    total: 0,
    baseFileCount: 0,
    tone: 'error',
    barColor: 'error',
  },
  {
    code: 'CS LAB',
    name: 'CS Lab',
    shortName: 'CS Lab',
    sidebarLabel: 'CS LAB · Practical',
    professor: '',
    icon: 'computer',
    attended: 0,
    total: 0,
    baseFileCount: 0,
    tone: 'pale-sky',
    barColor: 'secondary',
  },
  {
    code: 'EE LAB',
    name: 'EE Lab',
    shortName: 'EE Lab',
    sidebarLabel: 'EE LAB · Circuits',
    professor: '',
    icon: 'memory',
    attended: 0,
    total: 0,
    baseFileCount: 0,
    tone: 'icy-blue',
    barColor: 'accent',
  },
];

export const INITIAL_SCHEDULE: ScheduleSession[] = [];

export const WEEKLY_STUDY_HOURS = [
  { day: 'M', label: 'Monday', hours: 0, percent: 0, tone: 'container' as const },
  { day: 'T', label: 'Tuesday', hours: 0, percent: 0, tone: 'container' as const },
  { day: 'W', label: 'Wednesday', hours: 0, percent: 0, tone: 'secondary' as const },
  { day: 'T', label: 'Thursday', hours: 0, percent: 0, tone: 'container' as const },
  { day: 'F', label: 'Friday', hours: 0, percent: 0, tone: 'icy' as const },
  { day: 'S', label: 'Saturday', hours: 0, percent: 0, tone: 'accent' as const },
  { day: 'S', label: 'Sunday', hours: 0, percent: 0, tone: 'secondary' as const },
];

export const INITIAL_RESOURCES: ResourceItem[] = [];

export const INITIAL_RECENT_FILES: RecentFile[] = [];

export const INITIAL_NOTICES: NoticeItem[] = [];

export const RADAR_ITEMS: RadarItem[] = [];

export const INITIAL_CALENDAR_EVENTS: CalendarEvent[] = [];

export const INITIAL_CHECKLIST: ChecklistItem[] = [];

export function triggerFileDownload(fileName: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
