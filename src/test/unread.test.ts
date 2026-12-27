import { describe, expect, it } from 'vitest';
import { countUnread } from '@/lib/unread';

describe('unread counts', () => {
  it('counts only unseen items, and nothing on the first visit', () => {
    expect(countUnread(['a', 'b', 'c'], ['a'])).toBe(2);
    expect(countUnread(['a'], null)).toBe(0);
  });
});
