import type { CalendarEvent } from './scholar-data';

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar date as YYYY-MM-DD. (toISOString is UTC, which is yesterday until 05:30 in India.) */
export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** A saved 24-hour "HH:MM" as people read it: "13:00" gives "1:00 PM". */
export function formatTime(time: string): string {
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  return `${hour % 12 || 12}:${pad(minute)} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function formatTimeRange(start: string, end: string): string {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

export function parseKey(key: string): Date {
  const [y = 1970, m = 1, d = 1] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDayTitle(key: string): string {
  return parseKey(key).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'short', year: 'numeric',
  });
}

export function formatShortDate(key: string): string {
  return parseKey(key).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/** Events saved by the old version only have a day number in December 2026. */
export function eventDate(ev: Pick<CalendarEvent, 'date' | 'day'>): string {
  return ev.date ?? `2026-12-${pad(ev.day ?? 1)}`;
}

/** Every day an event covers: one, unless it has a later `endDate`. */
export function daysOf(ev: Pick<CalendarEvent, 'date' | 'day' | 'endDate'>): string[] {
  const days = [eventDate(ev)];
  const next = parseKey(days[0]!);
  while (ev.endDate && days[days.length - 1]! < ev.endDate) {
    next.setDate(next.getDate() + 1);
    days.push(dateKey(next));
  }
  return days;
}

/** The last day of an event: use it to tell whether the event is over. */
export function eventEnd(ev: Pick<CalendarEvent, 'date' | 'day' | 'endDate'>): string {
  return ev.endDate ?? eventDate(ev);
}

/** Cells for a Sunday-first month grid, padded to whole weeks. `month` is 0-based. */
export function monthGrid(year: number, month: number) {
  const lead = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const cells = Math.ceil((lead + days) / 7) * 7;
  return Array.from({ length: cells }, (_, i) => {
    const d = new Date(year, month, i - lead + 1);
    return { key: dateKey(d), day: d.getDate(), inMonth: d.getMonth() === month };
  });
}
