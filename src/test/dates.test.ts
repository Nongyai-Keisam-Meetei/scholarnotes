import { describe, expect, it } from 'vitest';
import { dateKey, eventDate, monthGrid, formatTime, formatTimeRange } from '@/lib/dates';

describe('calendar dates', () => {
  it('uses the local date', () => {
    expect(dateKey(new Date(2027, 0, 5, 0, 30))).toBe('2027-01-05');
  });
  it('builds December 2026 starting on a Tuesday', () => {
    const grid = monthGrid(2026, 11);
    expect(grid[2]).toEqual({ key: '2026-12-01', day: 1, inMonth: true });
    expect(grid).toHaveLength(35);
  });
  it('handles leap years', () => {
    expect(monthGrid(2028, 1).filter((c) => c.inMonth)).toHaveLength(29);
  });
  it('reads events saved by the old version', () => {
    expect(eventDate({ day: 9 })).toBe('2026-12-09');
    expect(eventDate({ date: '2027-01-09' })).toBe('2027-01-09');
  });
});

describe('12-hour times', () => {
  it('handles midnight, noon and afternoons', () => {
    expect(formatTimeRange('00:05', '12:00')).toBe('12:05 AM – 12:00 PM');
    expect(formatTime('17:30')).toBe('5:30 PM');
  });
});
