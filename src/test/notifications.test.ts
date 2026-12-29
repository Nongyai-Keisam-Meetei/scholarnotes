import { describe, expect, it } from 'vitest';

import { buildNotifications } from '@/lib/notifications';
import type { NoticeItem } from '@/lib/scholar-data';

const notice = (id: string, authorId: string, createdAt: string) =>
  ({ id, authorId, createdAt, title: id }) as NoticeItem;

describe('notification history', () => {
  it('lists what others posted, newest first', () => {
    const list = buildNotifications({
      notices: [
        notice('old', 'ravi', '2026-10-01T00:00:00Z'),
        notice('mine', 'asha', '2027-01-10T00:00:00Z'),
        notice('first', 'ravi', '2027-01-08T00:00:00Z'),
        notice('second', 'ravi', '2027-01-09T00:00:00Z'),
      ],
      resources: [],
      reminders: [],
      userId: 'asha',
      includeUploads: true,
      now: new Date('2027-01-11T00:00:00Z'),
    });
    expect(list.map((n) => n.body)).toEqual(['second', 'first']);
  });
});
