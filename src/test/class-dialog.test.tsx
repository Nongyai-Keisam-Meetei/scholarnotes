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

// jsdom lacks these, and the dropdown calls them.
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;

/** Types into a field the way a person would, so React sees the change. */
function setValue(el: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  act(() => {
    setter.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

const press = (el: Element, key: string) =>
  act(() => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
/** Opens the dropdown and returns its options. The menu is drawn outside the card. */
function openMenu(trigger: Element) {
  press(trigger, 'Enter');
  return Array.from(document.querySelectorAll('[role="option"]'));
}
function choose(trigger: Element, label: string) {
  press(openMenu(trigger).find((o) => o.textContent?.startsWith(label))!, 'Enter');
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
        onSave={onSave}
        onClose={onClose}
      />
    )
  );
  const subject = host.querySelector('[role="combobox"]')!;
  const [starts, ends] = Array.from(host.querySelectorAll('input[type="time"]')) as HTMLInputElement[];
  return { onSave, onClose, subject, starts: starts!, ends: ends! };
}

describe('Add class card', () => {
  it('offers the enrolled subjects with the times open to set, and adds the class', () => {
    const { onSave, subject, starts, ends } = open();
    expect(host.querySelector('h2')?.textContent).toBe('Add class');
    expect(openMenu(subject).map((o) => o.textContent)).toEqual([
      'CH1101 · Engineering Chemistry',
      'MA1101 · Engineering Mathematics-I',
      'Library (break)',
    ]);
    press(document.querySelector('[role="listbox"]')!, 'Escape');
    expect([starts.value, ends.value]).toEqual(['09:00', '10:00']);

    choose(subject, 'MA1101');
    setValue(starts, '10:15');
    setValue(ends, '11:45');
    click(button('Add class'));
    expect(onSave).toHaveBeenCalledWith({ start: '10:15', end: '11:45', title: 'MA1101', location: '' });
  });

  it('asks for a subject before adding', () => {
    const { onSave } = open();
    click(button('Add class'));
    expect(alertText()).toBe('Choose a subject.');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('rejects a class that ends before it starts', () => {
    const { onSave, subject, starts, ends } = open();
    choose(subject, 'CH1101');
    setValue(starts, '15:00');
    setValue(ends, '14:00');
    click(button('Add class'));
    expect(alertText()).toBe('The class must end after it starts.');
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows the reason when the class can not be saved, and keeps the card open', () => {
    const { subject, onClose } = open({ onSave: () => 'CH1101 at 09:00 – 10:00 is already on Monday.' });
    choose(subject, 'CH1101');
    click(button('Add class'));
    expect(alertText()).toContain('already on Monday');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('opens a class being edited with its details filled in', () => {
    const { subject, starts, ends } = open({ editing: existing });
    expect(host.querySelector('h2')?.textContent).toBe('Edit class');
    // A class being edited keeps its name.
    expect(subject.textContent).toBe('PH1101/CH1101 (2)');
    expect([starts.value, ends.value]).toEqual(['15:00', '17:00']);
    expect(field('input[placeholder="e.g. Lecture Hall 16"]').value).toBe('Lab 2');
  });

  it('keeps the card open when Escape closes the subject menu', () => {
    const { onClose, subject } = open();
    openMenu(subject);
    press(document.querySelector('[role="option"]')!, 'Escape');
    expect(document.querySelector('[role="listbox"]')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();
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
