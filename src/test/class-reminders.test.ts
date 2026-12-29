import { describe, expect, it } from 'vitest';

import { parseReminder, upcomingReminders } from '@/lib/class-reminders';

const classes = [{ id: 'a', day: 0, start: '09:00', end: '10:00', title: 'CS2301', location: '' }];
const courses = [{ code: 'CS2301', name: 'Data Structures', faculty: '' }];
// A Monday in term, before the class.
const now = new Date(2027, 0, 11, 8, 0);
const setting = { on: true, before: false, minutes: 10 };

describe('class reminders', () => {
  it('asks about attendance 20 minutes after class, and reminds before it', () => {
    const [after] = upcomingReminders(setting, classes, courses, {}, {}, now);
    expect(after!.title).toBe('Forgot to mark attendance?');
    expect(new Date(after!.send_at)).toEqual(new Date(2027, 0, 11, 10, 20));
    const [before] = upcomingReminders({ ...setting, on: false, before: true }, classes, courses, {}, {}, now);
    expect(before!.session_id).toBe('2027-01-11|a|before');
    expect(new Date(before!.send_at)).toEqual(new Date(2027, 0, 11, 8, 50));
  });

  it('skips marked classes and sends nothing when both are off', () => {
    const [first] = upcomingReminders(setting, classes, courses, { '2027-01-11|a': true }, {}, now);
    expect(first!.session_id).toBe('2027-01-18|a');
    expect(upcomingReminders({ ...setting, on: false }, classes, courses, {}, {}, now)).toEqual([]);
  });

  it('keeps an earlier "before" choice, and reads a damaged setting as off', () => {
    expect(parseReminder({ on: true, minutes: 15, when: 'before' })).toEqual({ on: false, before: true, minutes: 15 });
    expect(parseReminder('yes').on).toBe(false);
  });
});
