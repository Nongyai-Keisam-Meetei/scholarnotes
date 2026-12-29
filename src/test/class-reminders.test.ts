import { describe, expect, it } from 'vitest';

import { parseReminder, upcomingReminders } from '@/lib/class-reminders';

const classes = [{ id: 'a', day: 0, start: '09:00', end: '10:00', title: 'CS2301', location: '' }];
const courses = [{ code: 'CS2301', name: 'Data Structures', faculty: '' }];
// A Monday in term, before the class.
const now = new Date(2027, 0, 11, 8, 0);
const setting = { on: true, minutes: 10, when: 'after' as const };

describe('class reminders', () => {
  it('is timed from the end or the start of the class', () => {
    const [after] = upcomingReminders(setting, classes, courses, {}, {}, now);
    expect(new Date(after!.send_at)).toEqual(new Date(2027, 0, 11, 10, 10));
    const [before] = upcomingReminders({ ...setting, when: 'before' }, classes, courses, {}, {}, now);
    expect(new Date(before!.send_at)).toEqual(new Date(2027, 0, 11, 8, 50));
  });

  it('skips marked classes and sends nothing when off', () => {
    const [first] = upcomingReminders(setting, classes, courses, { '2027-01-11|a': true }, {}, now);
    expect(first!.session_id).toBe('2027-01-18|a');
    expect(upcomingReminders({ ...setting, on: false }, classes, courses, {}, {}, now)).toEqual([]);
  });

  it('reads a damaged setting as off', () => {
    expect(parseReminder('yes').on).toBe(false);
  });
});
