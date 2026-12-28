import { describe, expect, it } from 'vitest';

import { GRADED, gradeAverage } from '@/lib/cgpa';

describe('CGPA calculator', () => {
  it('has the credits of every semester in the curriculum', () => {
    const totals = Object.values(GRADED).map((list) => list.reduce((sum, s) => sum + s.credits, 0));
    expect(totals).toEqual([21, 22, 22, 20, 21, 20, 21, 13]);
  });

  it('weights each grade point by its credits', () => {
    expect(gradeAverage(GRADED[1]!, { CH1101: 10, ME1102: 8 })).toEqual({ value: 64 / 7, credits: 7 });
    expect(gradeAverage(GRADED[1]!, {})).toBeNull();
  });
});
