import { dateKey, parseKey } from './dates';
import type { Course, WeeklyClass } from './scholar-data';
import { sessionsForDate } from './weekly-schedule';

export interface ReminderSetting {
  /** Ask about attendance after a class that hasn't been marked. */
  on: boolean;
  /** Also remind before a class starts. */
  before: boolean;
  /** How long before the start. */
  minutes: number;
}

export const REMINDER_MINUTES = [5, 10, 15, 30, 60];
/** How long after a class ends the attendance question is asked. */
export const ATTENDANCE_DELAY_MINUTES = 20;
export const DEFAULT_REMINDER: ReminderSetting = { on: false, before: false, minutes: 10 };
const DAYS_AHEAD = 30;

export function parseReminder(value: unknown): ReminderSetting {
  if (typeof value !== 'object' || value === null) return DEFAULT_REMINDER;
  const { on, before, minutes, when } = value as Record<string, unknown>;
  // The earlier single setting was either "before" or "after" a class.
  const oldBefore = before === undefined && when === 'before';
  return {
    on: on === true && !oldBefore,
    before: before === true || (oldBefore && on === true),
    minutes: typeof minutes === 'number' && REMINDER_MINUTES.includes(minutes) ? minutes : DEFAULT_REMINDER.minutes,
  };
}

/** A row of the server's queue: what to send, and when. */
export interface Reminder {
  session_id: string;
  send_at: string;
  title: string;
  body: string;
}

/**
 * The reminders still to come. They are worked out here, where the timetable, holidays and marks
 * are known, so the server only has to send what is due.
 */
export function upcomingReminders(
  setting: ReminderSetting,
  classes: WeeklyClass[],
  courses: Course[],
  attendance: Record<string, boolean>,
  notHeld: Record<string, boolean>,
  now: Date
): Reminder[] {
  if (!setting.on && !setting.before) return [];
  const reminders: Reminder[] = [];
  for (let offset = 0; offset < DAYS_AHEAD; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    for (const session of sessionsForDate(classes, courses, day, attendance, notHeld)) {
      if (session.isBreak || session.attended || session.notHeld) continue;
      const add = (id: string, clock: string, shift: number, title: string) => {
        const [hour = 0, minute = 0] = clock.split(':').map(Number);
        const at = parseKey(dateKey(day));
        at.setHours(hour, minute + shift, 0, 0);
        if (at <= now) return;
        reminders.push({
          session_id: id,
          send_at: at.toISOString(),
          title,
          body: `${session.subjectCode} · ${session.title} · ${session.timeRange}`,
        });
      };
      if (setting.before) {
        // The suffix tells the service worker not to offer the attendance buttons.
        add(`${session.id}|before`, session.time, -setting.minutes, `${session.subjectCode} starts in ${setting.minutes} min`);
      }
      if (setting.on) {
        add(session.id, session.end ?? session.time, ATTENDANCE_DELAY_MINUTES, 'Forgot to mark attendance?');
      }
    }
  }
  return reminders;
}
