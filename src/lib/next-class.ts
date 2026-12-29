import { dateKey } from './dates';
import type { ScheduleSession } from './scholar-data';

/**
 * The class to point the student to: the earliest one not yet over that they haven't marked,
 * and whether it is on right now. Null when nothing is left today.
 */
export function nextSession(sessions: ScheduleSession[], now: Date) {
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const today = dateKey(now);
  const session = sessions
    // Timetable ids start with their date, so yesterday's list is ignored just after midnight.
    .filter((s) => !s.id.includes('|') || s.id.startsWith(today))
    .filter((s) => !s.isBreak && !s.attended && !s.notHeld && (s.end ?? s.time) > time)
    .sort((a, b) => a.time.localeCompare(b.time))[0];
  return session ? { session, ongoing: session.time <= time } : null;
}

/** Whether a class has begun, so attendance can be marked. Timetable ids start with their date. */
export function hasStarted(sessionId: string, start: string, now: Date): boolean {
  const today = dateKey(now);
  const day = sessionId.includes('|') ? sessionId.slice(0, 10) : today;
  if (day !== today) return day < today;
  return start <= `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}
