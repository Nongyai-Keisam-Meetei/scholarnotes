import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { ClassDialog, type ClassFields } from './ClassDialog';
import { ConfirmDialog } from './ConfirmDialog';
import { CourseDialog } from './CourseDialog';
import { useScholar } from './ScholarProvider';
import { DEFAULT_COURSES, DEFAULT_WEEKLY_CLASSES } from '@/lib/default-timetable';
import type { Course, WeeklyClass } from '@/lib/scholar-data';
import {
  DAY_NAMES,
  DAY_SHORT,
  MAX_CLASSES,
  MAX_COURSES,
  compareClasses,
  newId,
  normalizeCode,
  timeSlots,
} from '@/lib/weekly-schedule';
import { formatTimeRange } from '@/lib/dates';

const iconButton =
  'inline-flex items-center justify-center w-6 h-6 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors';

/** Profile section: the student's weekly timetable and course list. Today's classes appear on the dashboard. */
export function WeeklyScheduleEditor() {
  const {
    weeklyClasses,
    courses,
    setWeeklyClasses,
    setCourses,
    showToast,
  } = useScholar();

  // The Add class card: open for one day, adding a class or changing `editing`.
  const [dialog, setDialog] = useState<{ day: number; editing: WeeklyClass | null } | null>(null);

  const [addingCourse, setAddingCourse] = useState(false);
  // The class shown as a full card; every other class is a small one.
  const [expandedId, setExpandedId] = useState<string | null>(null);
  // What is waiting for a yes before it is deleted.
  const [pending, setPending] = useState<{ kind: 'class'; item: WeeklyClass } | { kind: 'course'; item: Course } | null>(null);

  // Saves from the card. Returns a message when the class can't be saved, so the card stays open.
  const saveClass = (fields: ClassFields): string | null => {
    if (!dialog) return null;
    const { day, editing } = dialog;
    const duplicate = weeklyClasses.some(
      (c) =>
        c.id !== editing?.id &&
        c.day === day &&
        c.start === fields.start &&
        c.end === fields.end &&
        c.title.toLowerCase() === fields.title.toLowerCase()
    );
    if (duplicate) return `${fields.title} at ${formatTimeRange(fields.start, fields.end)} is already on ${DAY_NAMES[day]}.`;

    if (editing) {
      setWeeklyClasses(weeklyClasses.map((c) => (c.id === editing.id ? { ...c, ...fields } : c)));
      showToast('Class updated');
    } else {
      if (weeklyClasses.length >= MAX_CLASSES) return `A timetable can hold up to ${MAX_CLASSES} classes.`;
      setWeeklyClasses([...weeklyClasses, { id: newId(), day, ...fields }]);
      showToast(`Class added on ${DAY_NAMES[day]}`);
    }
    setDialog(null);
    return null;
  };

  const confirmDelete = () => {
    if (!pending) return;
    if (pending.kind === 'class') {
      setWeeklyClasses(weeklyClasses.filter((c) => c.id !== pending.item.id));
    } else {
      setCourses(courses.filter((c) => c !== pending.item));
    }
    setPending(null);
  };

  const [asking, setAsking] = useState<'clear' | 'reset' | null>(null);
  const clearAll = () => setAsking('clear');

  const confirmAsked = () => {
    const action = asking;
    setAsking(null);
    if (action === 'clear') {
      setWeeklyClasses([]);
      return;
    }
    setWeeklyClasses(DEFAULT_WEEKLY_CLASSES);
    setCourses(DEFAULT_COURSES);
    showToast('Default timetable restored');
  };
  const resetToDefault = () => setAsking('reset');

  const saveCourse = (entry: Course): string | null => {
    const key = normalizeCode(entry.code);
    const existing = courses.some((c) => normalizeCode(c.code) === key);
    if (!existing && courses.length >= MAX_COURSES) return `You can list up to ${MAX_COURSES} courses.`;
    // Adding a code that is already listed updates it.
    setCourses(existing ? courses.map((c) => (normalizeCode(c.code) === key ? entry : c)) : [...courses, entry]);
    setAddingCourse(false);
    return null;
  };

  const sorted = [...weeklyClasses].sort(compareClasses);
  const visibleDays = DAY_NAMES.map((_, day) => day);
  const commonSlots = timeSlots(DEFAULT_WEEKLY_CLASSES);

  return (
    <div className="flex flex-col gap-4 pt-4 border-t border-light-outline-variant">
      <h3 className="font-headline text-title-md text-light-on-surface">Weekly schedule</h3>

      {/* The week, one row per day */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          <span className="font-label text-label-md text-light-on-surface">Your week</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={resetToDefault}
              className="inline-flex items-center gap-1 font-label text-label-md text-light-secondary hover:underline"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset to default
            </button>
            {sorted.length > 0 && (
              <button
                type="button"
                onClick={clearAll}
                className="font-label text-label-md text-light-error hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
        </div>
        <div className="border border-light-outline-variant rounded divide-y divide-light-outline-variant overflow-hidden">
          {visibleDays.map((day) => {
            const items = sorted.filter((c) => c.day === day);
            return (
              <div key={day} className="grid grid-cols-[3.5rem_minmax(0,1fr)] sm:grid-cols-[5rem_minmax(0,1fr)]">
                <div className="px-3 py-2.5 bg-light-surface-container-low font-label text-label-md text-light-on-surface border-r border-light-outline-variant">
                  <span className="sm:hidden">{DAY_SHORT[day]}</span>
                  <span className="hidden sm:inline">{DAY_NAMES[day]}</span>
                </div>
                <ul className="flex flex-wrap gap-1.5 p-2 min-h-11 items-center">
                  {items.length === 0 && (
                    <li className="font-body text-body-sm text-light-on-surface-variant px-1">No classes</li>
                  )}
                  {items.map((c) =>
                    expandedId === c.id ? (
                      <li
                        key={c.id}
                        className="w-full rounded border border-light-secondary bg-light-surface p-3 flex flex-col gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-col min-w-0">
                            <span className="font-title text-title-md text-light-on-surface">{c.title}</span>
                            <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                              {formatTimeRange(c.start, c.end)}
                            </span>
                            {c.location && (
                              <span className="font-body text-body-sm text-light-on-surface-variant">{c.location}</span>
                            )}
                          </div>
                          <button
                            type="button"
                            aria-label={`Close ${c.title}`}
                            onClick={() => setExpandedId(null)}
                            className={iconButton}
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setDialog({ day: c.day, editing: c })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            Change
                          </button>
                          <button
                            type="button"
                            onClick={() => setPending({ kind: 'class', item: c })}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant font-label text-label-md text-light-error hover:bg-light-error-container"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Delete
                          </button>
                        </div>
                      </li>
                    ) : (
                      <li key={c.id}>
                        <button
                          type="button"
                          aria-label={`Edit ${c.title} on ${DAY_NAMES[c.day]}`}
                          aria-expanded={false}
                          onClick={() => setExpandedId(c.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface hover:border-light-secondary"
                        >
                          <span className="font-label text-label-md text-light-on-surface">{c.title}</span>
                          <Pencil className="w-3 h-3 text-light-on-surface-variant" aria-hidden="true" />
                        </button>
                      </li>
                    )
                  )}
                  <li>
                    <button
                      type="button"
                      onClick={() => setDialog({ day, editing: null })}
                      aria-label={`Add class on ${DAY_NAMES[day]}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-dashed border-light-outline text-light-secondary font-label text-label-md hover:border-light-secondary hover:bg-light-secondary-container active:scale-95 transition-[color,background-color,border-color,transform] duration-150"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      Add class
                    </button>
                  </li>
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Courses: lets the dashboard show a course's name and teacher next to its code */}
      <div className="flex flex-col gap-2 pt-2">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-label-md text-light-on-surface mb-4">Courses</span>
          {/* <span className="font-body text-body-sm text-light-on-surface-variant">
            List each course&apos;s name and faculty, and the dashboard shows them beside its code.
          </span> */}
        </div>
        {courses.length > 0 && (
          <div className="border border-light-outline-variant rounded overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-light-surface-container-low">
                <tr className="font-label text-label-md text-light-on-surface">
                  <th className="px-3 py-2 font-medium">Code</th>
                  <th className="px-3 py-2 font-medium">Course name</th>
                  <th className="px-3 py-2 font-medium">Faculty</th>
                  <th className="px-3 py-2 w-10">
                    <span className="sr-only">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {courses.map((c) => (
                  <tr key={normalizeCode(c.code)} className="font-body text-body-sm text-light-on-surface">
                    <td className="px-3 py-2 font-mono text-label-sm whitespace-nowrap">{c.code}</td>
                    <td className="px-3 py-2">{c.name || '—'}</td>
                    <td className="px-3 py-2">{c.faculty || '—'}</td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        aria-label={`Remove ${c.code}`}
                        onClick={() => setPending({ kind: 'course', item: c })}
                        className={`${iconButton} text-light-error`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <button
          type="button"
          onClick={() => setAddingCourse(true)}
          className="self-start inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-dashed border-light-outline text-light-secondary font-label text-label-md hover:border-light-secondary hover:bg-light-secondary-container"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Add course
        </button>
      </div>

      {addingCourse && <CourseDialog onSave={saveCourse} onClose={() => setAddingCourse(false)} />}

      <AnimatePresence>
      {pending && (
        <ConfirmDialog
          title={pending.kind === 'class' ? 'Delete this class?' : 'Delete this course?'}
          message={
            pending.kind === 'class'
              ? `${pending.item.title}, ${DAY_NAMES[pending.item.day]} ${formatTimeRange(pending.item.start, pending.item.end)}, will be removed from your week.`
              : `${pending.item.code} will be removed from your course list.`
          }
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setPending(null)}
        />
      )}
      </AnimatePresence>

      <AnimatePresence>
        {asking && (
          <ConfirmDialog
            title={asking === 'clear' ? 'Clear all classes?' : 'Reset the timetable?'}
            message={
              asking === 'clear'
                ? 'Every class will be removed from your weekly schedule.'
                : 'Your schedule and course list will be replaced with the default Group III timetable.'
            }
            confirmLabel={asking === 'clear' ? 'Clear all' : 'Reset'}
            onConfirm={confirmAsked}
            onCancel={() => setAsking(null)}
          />
        )}
      </AnimatePresence>

      {dialog && (
        <ClassDialog
          key={dialog.editing?.id ?? `new-${dialog.day}`}
          day={dialog.day}
          editing={dialog.editing}
          courses={courses}
          classes={weeklyClasses}
          commonSlots={commonSlots}
          onSave={saveClass}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
}
