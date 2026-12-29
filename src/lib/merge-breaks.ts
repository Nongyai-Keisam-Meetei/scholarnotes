import { formatTimeRange } from './dates';
import type { ScheduleSession } from './scholar-data';
import { codesIn } from './weekly-schedule';

// A subject the student isn't enrolled in is also marked as a break, but stays its own entry.
const isRest = (s: ScheduleSession) => Boolean(s.isBreak) && codesIn(s.subjectCode).length === 0;

/**
 * Joins back-to-back breaks into one. A library hour ending at 1 PM, with nothing until 2 PM,
 * also takes in the lunch hour, which the timetable leaves as a gap.
 */
export function mergeBreaks(sessions: ScheduleSession[]): ScheduleSession[] {
  const out: ScheduleSession[] = [];
  for (const session of sessions) {
    const last = out[out.length - 1];
    if (last && isRest(last) && isRest(session) && session.time <= (last.end ?? last.time)) {
      const names = new Set([...last.subjectCode.split(' & '), session.subjectCode]);
      out[out.length - 1] = { ...last, end: session.end ?? session.time, subjectCode: [...names].join(' & ') };
    } else {
      out.push({ ...session });
    }
  }
  return out.map((s, i) => {
    if (!isRest(s)) return s;
    const next = out[i + 1];
    const lunchGap = s.end === '13:00' && /library/i.test(s.subjectCode) && (!next || next.time >= '14:00');
    const end = lunchGap ? '14:00' : (s.end ?? s.time);
    const names = s.subjectCode.split(' & ').map((n) => n.replace(/ break$/i, ''));
    if (lunchGap && !names.some((n) => /lunch/i.test(n))) names.unshift('Lunch');
    return { ...s, end, timeRange: formatTimeRange(s.time, end), subjectCode: names.join(' & ') };
  });
}
