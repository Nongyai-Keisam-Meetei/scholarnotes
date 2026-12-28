import { describe, expect, it } from 'vitest';

import { ACADEMIC_EVENTS, isTeachingDay } from './academic-calendar';
import { attendanceByCourse, sessionsForDate } from './weekly-schedule';
import { HOLIDAY_EVENTS, RESTRICTED_EVENTS } from './holidays';
import { daysOf, parseKey } from './dates';

const monday = { id: 'm', day: 0, start: '09:00', end: '10:00', title: 'MA1101', location: '' };

describe('academic calendar', () => {
  it('has well-formed, ordered dates', () => {
    for (const ev of ACADEMIC_EVENTS) {
      expect(ev.date).toMatch(/^2027-\d\d-\d\d$/);
      if (ev.endDate) expect(ev.endDate > ev.date!).toBe(true);
    }
  });

  it('expands a range to every day', () => {
    expect(daysOf({ date: '2027-03-15', endDate: '2027-03-19' })).toHaveLength(5);
    expect(daysOf({ date: '2027-03-15' })).toEqual(['2027-03-15']);
  });

  it('knows the terms', () => {
    expect(isTeachingDay('2026-12-25')).toBe(true);
    expect(isTeachingDay('2027-01-04')).toBe(true);
    expect(isTeachingDay('2027-05-05')).toBe(false);
    expect(isTeachingDay('2027-07-21')).toBe(true);
  });

  it('matches the holiday list', () => {
    expect(HOLIDAY_EVENTS).toHaveLength(17);
    expect(RESTRICTED_EVENTS).toHaveLength(35);
    // Weekdays as printed in the circular.
    expect(parseKey('2027-01-26').getDay()).toBe(2);
    expect(parseKey('2027-10-29').getDay()).toBe(5);
  });

  it('cancels classes on a full holiday but not a restricted one', () => {
    expect(isTeachingDay('2027-01-26')).toBe(false);
    expect(isTeachingDay('2027-01-19')).toBe(true);
  });

  it('shows and counts no classes in the vacation', () => {
    expect(sessionsForDate([monday], [], parseKey('2027-06-07'), {})).toEqual([]);
    const [course] = attendanceByCourse([monday], [{ code: monday.title, name: '', faculty: '' }], {}, '2027-05-03', new Date(2027, 6, 1));
    expect(course?.total).toBe(1);
  });
});
            