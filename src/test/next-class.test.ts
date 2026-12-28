import { describe, expect, it } from 'vitest';

import { nextSession } from '@/lib/next-class';
import type { ScheduleSession } from '@/lib/scholar-data';

const session = (id: string, time: string, end: string, extra: Partial<ScheduleSession> = {}) =>
  ({ id, time, end, attended: false, ...extra }) as ScheduleSession;

const at = (hour: number, minute: number) => new Date(2026, 11, 28, hour, minute);
const day = [session('a', '09:00', '10:00'), session('b', '10:00', '11:00'), session('c', '14:00', '15:00')];

describe('next class', () => {
  it('is the one on now, then the one after', () => {
    expect(nextSession(day, at(9, 30))).toMatchObject({ session: { id: 'a' }, ongoing: true });
    expect(nextSession(day, at(12, 0))).toMatchObject({ session: { id: 'c' }, ongoing: false });
    expect(nextSession(day, at(16, 0))).toBeNull();
  });

  it('skips classes already attended or not held', () => {
    const marked = [
      { ...day[0]!, attended: true },
      { ...day[1]!, notHeld: true },
      day[2]!,
    ];
    expect(nextSession(marked, at(9, 30))?.session.id).toBe('c');
  });
});
