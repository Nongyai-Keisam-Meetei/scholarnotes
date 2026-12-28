import { describe, expect, it } from 'vitest';

import { radarItems } from '@/lib/radar';
import type { NoticeItem } from '@/lib/scholar-data';

const notice = (id: string, category: NoticeItem['category'], calendarDate?: string) =>
  ({ id, category, calendarDate, title: id, subject: 'CH1101' }) as NoticeItem;

describe('exam and deadline radar', () => {
  it('lists upcoming exams and deadlines, soonest first', () => {
    const items = radarItems(
      [
        notice('later', 'exam', '2027-01-02'),
        notice('past', 'exam', '2026-12-27'),
        notice('today', 'deadline', '2026-12-28'),
        notice('dept', 'dept', '2026-12-29'),
        notice('undated', 'exam'),
      ],
      '2026-12-28'
    );
    expect(items.map((i) => [i.id, i.countdown])).toEqual([
      ['today', 'Today'],
      ['later', 'In 5 days'],
    ]);
  });
});
