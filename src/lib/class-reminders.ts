import { dateKey, parseKey } from './dates';
import type { Course, WeeklyClass } from './scholar-data';
import { sessionsForDate } from './weekly-schedule';

export interface ReminderSetting {
  on: boolean;
  minutes: number;
  /** Before the class starts, or after it ends. */
  when: 'before' | 'after';
}

export const REMINDER_MINUTES = [5, 10, 15, 30, 60];
export const DEFAULT_REMINDER: ReminderSetting = { on: false, minutes: 5, when: 'after' };
const DAYS_AHEAD = 30;

export function parseReminder(value: unknown): ReminderSetting {
  if (typeof value !== 'object' || value === null) return DEFAULT_REMINDER;
  const { on, minutes, when } = value as Record<string, unknown>;
  return {
    on: on === true,
    minutes: typeof minutes === 'number' && REMINDER_MINUTES.includes(minutes) ? minutes : DEFAULT_REMINDER.minutes,
    when: when === 'before' ? 'before' : 'after',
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
  if (!setting.on) return [];
  const reminders: Reminder[] = [];
  for (let offset = 0; offset < DAYS_AHEAD; offset++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    for (const session of sessionsForDate(classes, courses, day, attendance, notHeld)) {
      if (session.isBreak || session.attended || session.notHeld) continue;
      const before = setting.when === 'before';
      const [hour = 0, minute = 0] = (before ? session.time : (session.end ?? session.time)).split(':').map(Number);
      const at = parseKey(dateKey(day));
      at.setHours(hour, minute + (before ? -setting.minutes : setting.minutes), 0, 0);
      if (at <= now) continue;
      reminders.push({
        session_id: session.id,
        send_at: at.toISOString(),
        title: before
          ? `${session.subjectCode} starts in ${setting.minutes} min`
          : `Did you attend ${session.subjectCode}?`,
        body: `${session.title} · ${session.timeRange}`,
      });
    }
  }
  return reminders;
}
