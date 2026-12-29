import { describe, expect, it } from 'vitest';

import { hasStarted } from '@/lib/next-class';

describe('marking attendance', () => {
  const now = new Date(2027, 0, 11, 9, 0);
  it('opens when the class starts', () => {
    expect(hasStarted('2027-01-11|a', '09:00', now)).toBe(true);
    expect(hasStarted('2027-01-11|a', '09:01', now)).toBe(false);
    expect(hasStarted('2027-01-12|a', '08:00', now)).toBe(false);
  });
});
