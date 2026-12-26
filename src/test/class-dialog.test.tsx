import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ClassDialog } from '@/components/ClassDialog';
import type { Course, WeeklyClass } from '@/lib/scholar-data';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const courses: Course[] = [
  { code: 'CH1101', name: 'Engineering Chemistry', faculty: '' },
  { code: 'MA1101', name: 'Engineering Mathematics-I', faculty: '' },
];
const commonSlots = [
  { start: '09:00', end: '10:00' },
  { start: '10:00', end: '11:00' },
];
const existing: WeeklyClass = {
  id: 'x',
  day: 1,
  start: '15:00',
  end: '17:00',
  title: 'PH1101/CH1101 (2)',
  location: 'Lab 2',
};

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

/** Types into a field or picks from a select the way a person would, so React sees the change. */
function setValue(el: HTMLInputElement | HTMLSelectElement, value: string) {
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')!.set!;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
  });
}

const click = (el: Element) => act(() => (el as HTMLElement).click());
const button = (name: string) =>
  Array.from(host.querySelectorAll('button')).find((b) => b.textContent?.trim() === name)!;
const field = (selector: string) => host.querySelector(selector) as HTMLInputElement;
const alertText = () => host.querySelector('[role="alert"]')?.textContent ?? null;

function open(over: { editing?: WeeklyClass | null; onSave?: (f: unknown) => string | null } = {}) {
  const onSave = vi.fn(over.onSave ?? (() => null));
  const onClose = vi.fn();
  act(() =>
    root.render(
      <ClassDialog
        day={0}
        editing={over.editing ?? null}
        courses={courses}
        classes={over.editing ? [over.editing] : []}
        commonSlots={commonSlots}
        onSave={onSave}
        onClose={onClose}
      />
    )
  );
  const [subject, time] = Array.from(host.querySelectorAll('select'));
  return { onSave, onClose, subject: subject!, time: time! };
}

describe('Add class card', () => {
  it('offers the listed courses and common times, and adds the chosen class', () => {
    const { onSave, subject, time } = open();
    expect(host.querySelector('h2')?.textContent).toBe('Add class');
    expect(Array.from(subject.options).map((o) => o.value)).toEqual(['', 'CH1101', 'MA1101', '__other__']);
    expect(Array.from(time.options).map((o) => o.value)).toEqual(['', '09:00|10:00', '10:00|11:00', '__custom__']);

    setValue(subject, 'MA1101');
    setValue(time, '10:00|11:00');
    click(button('Add class'));
    expect(onSave).toHaveBeenCalledWith({ start: '10:00', end: '11:00', title: 'MA1101', location: '' });
  });

  it('asks for a subject and a time before adding', () => {
    const { onSave, subject } = open();
    click(button('Add class'));
    expect(alertText()).toBe('Choose a subject.');
    setValue(subject, 'CH1101');
    click(button('Add class'));
    expect(alertText()).toBe('Choose a time.');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('lets a custom subject and custom time be typed in', () => {
    const { onSave, subject, time } = open();
    setValue(subject, '__other__');
    setValue(field('input[aria-label="Subject name"]'), 'Library');
    setValue(time, '__custom__');
    const [starts, ends] = Array.from(host.querySelectorAll('input[type="time"]')) as HTMLInputElement[];
    setValue(starts!, '12:00');
    setValue(ends!, '13:00');
    click(button('Add class'));
    expect(onSave).toHaveBeenCalledWith({ start: '12:00', end: '13:00', title: 'Library', location: '' });
  });

  it('rejects a class that ends before it starts', () => {
    const { onSave, subject, time } = open();
    setValue(subject, 'CH1101');
    setValue(time, '__custom__');
    const [starts, ends] = Array.from(host.querySelectorAll('input[type="time"]')) as HTMLInputElement[];
    setValue(starts!, '15:00');
    setValue(ends!, '14:00');
    click(button('Add class'));
    expect(alertText()).toBe('The class must end after it starts.');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows the reason when the class can not be saved, and keeps the card open', () => {
    const { subject, time, onClose } = open({ onSave: () => 'CH1101 at 09:00 – 10:00 is already on Monday.' });
    setValue(subject, 'CH1101');
    setValue(time, '09:00|10:00');
    click(button('Add class'));
    expect(alertText()).toContain('already on Monday');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('opens a class being edited with its details filled in', () => {
    const { subject, time } = open({ editing: existing });
    expect(host.querySelector('h2')?.textContent).toBe('Edit class');
    // The lab batch is not a course, but it is already in the timetable, so it can be picked.
    expect(subject.value).toBe('PH1101/CH1101 (2)');
    expect(time.value).toBe('15:00|17:00');
    expect(field('input[placeholder="e.g. Lecture Hall 16"]').value).toBe('Lab 2');
  });

  it('closes with Escape and from the Cancel button', () => {
    const { onClose } = open();
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    click(button('Cancel'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
