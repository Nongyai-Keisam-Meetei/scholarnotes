import { describe, expect, it } from 'vitest';

import { mergeBreaks } from '@/lib/merge-breaks';

const rest = (time: string, end: string, subjectCode: string) => ({
  id: time, time, end, timeRange: '', subjectCode, title: subjectCode, location: '',
  instructor: '', attended: false, isBreak: true,
});

describe('merging breaks', () => {
  it('joins lunch and library into one', () => {
    const [only, ...others] = mergeBreaks([rest('12:00', '13:00', 'Lunch break'), rest('13:00', '14:00', 'Library')]);
    expect(others).toEqual([]);
    expect([only!.time, only!.end, only!.subjectCode]).toEqual(['12:00', '14:00', 'Lunch & Library']);
  });

  it('counts the lunch gap after a library hour', () => {
    const [only] = mergeBreaks([rest('12:00', '13:00', 'Library')]);
    expect([only!.end, only!.subjectCode]).toEqual(['14:00', 'Lunch & Library']);
  });
});
