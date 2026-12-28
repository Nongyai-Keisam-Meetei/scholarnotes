import { formatShortDate, parseKey } from './dates';
import type { NoticeItem, RadarItem } from './scholar-data';

/** Exam and deadline notices dated today or later, soonest first. */
export function radarItems(notices: NoticeItem[], today: string): RadarItem[] {
  return notices
    .flatMap((n) =>
      (n.category === 'exam' || n.category === 'deadline') && n.calendarDate && n.calendarDate >= today
        ? [{ notice: n, date: n.calendarDate }]
        : []
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(({ notice, date }) => {
      // Rounded, so a clock change between the two dates can't leave a part of a day.
      const days = Math.round((parseKey(date).getTime() - parseKey(today).getTime()) / 86_400_000);
      return {
        id: notice.id,
        title: notice.title,
        meta: `${notice.subject} · ${formatShortDate(date)}`,
        countdown: days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`,
        tone: notice.category === 'exam' ? 'error' : 'pale-sky',
      };
    });
}
