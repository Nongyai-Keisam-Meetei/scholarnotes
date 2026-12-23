import { useState } from 'react';
import { Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { DEFAULT_COURSES, DEFAULT_WEEKLY_CLASSES } from '@/lib/default-timetable';
import type { WeeklyClass } from '@/lib/scholar-data';
import {
  DAY_NAMES,
  DAY_SHORT,
  MAX_CLASSES,
  MAX_COURSES,
  MAX_COURSE_NAME,
  MAX_LOCATION,
  MAX_TITLE,
  classProblem,
  compareClasses,
  newId,
  normalizeCode,
} from '@/lib/weekly-schedule';

const inputClass =
  'w-full min-w-0 rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none';

const iconButton =
  'inline-flex items-center justify-center w-6 h-6 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors';

/** Profile section: the student's weekly timetable and course list. Today's classes appear on the dashboard. */
export function WeeklyScheduleEditor() {
  const {
    weeklyClasses,
    courses,
    setWeeklyClasses,
    setCourses,
    attendanceStart,
    setAttendanceStart,
    showToast,
  } = useScholar();

  // The class form: adds new classes, or changes one when `editingId` is set.
  const [editingId, setEditingId] = useState<string | null>(null);
  const [days, setDays] = useState<number[]>([]);
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('10:00');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');

  // The course form.
  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [courseFaculty, setCourseFaculty] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setDays([]);
    setTitle('');
    setLocation('');
  };

  const toggleDay = (day: number) => {
    // A class being changed stays on one day; a new one can be added to several at once.
    if (editingId) setDays([day]);
    else setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const problem = classProblem({ start, end, title });
    if (problem) return showToast(problem);
    if (days.length === 0) return showToast('Choose at least one day.');
    const fields = { start, end, title: title.trim(), location: location.trim() };

    if (editingId) {
      setWeeklyClasses(
        weeklyClasses.map((c) => (c.id === editingId ? { ...c, ...fields, day: days[0]! } : c))
      );
      showToast('Class updated');
    } else {
      if (weeklyClasses.length + days.length > MAX_CLASSES) {
        return showToast(`A timetable can hold up to ${MAX_CLASSES} classes.`);
      }
      const added: WeeklyClass[] = [...days]
        .sort((a, b) => a - b)
        .map((day) => ({ id: newId(), day, ...fields }));
      setWeeklyClasses([...weeklyClasses, ...added]);
      showToast(added.length === 1 ? 'Class added' : `Class added on ${added.length} days`);
    }
    // Keep the times and day, so a run of similar classes is quick to enter.
    setEditingId(null);
    setTitle('');
    setLocation('');
  };

  const startEditing = (c: WeeklyClass) => {
    setEditingId(c.id);
    setDays([c.day]);
    setStart(c.start);
    setEnd(c.end);
    setTitle(c.title);
    setLocation(c.location);
  };

  const removeClass = (id: string) => {
    setWeeklyClasses(weeklyClasses.filter((c) => c.id !== id));
    if (editingId === id) resetForm();
  };

  const clearAll = () => {
    if (!window.confirm('Remove every class from your weekly schedule?')) return;
    setWeeklyClasses([]);
    resetForm();
  };

  const resetToDefault = () => {
    if (!window.confirm('Replace your weekly schedule and course list with the default Group III timetable?')) return;
    setWeeklyClasses(DEFAULT_WEEKLY_CLASSES);
    setCourses(DEFAULT_COURSES);
    resetForm();
    showToast('Default timetable restored');
  };

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const code = courseCode.trim();
    if (!code) return showToast('Enter the course code, for example CH1101.');
    const key = normalizeCode(code);
    const existing = courses.some((c) => normalizeCode(c.code) === key);
    if (!existing && courses.length >= MAX_COURSES) {
      return showToast(`You can list up to ${MAX_COURSES} courses.`);
    }
    const entry = { code, name: courseName.trim(), faculty: courseFaculty.trim() };
    // Adding a code that is already listed updates it.
    setCourses(existing ? courses.map((c) => (normalizeCode(c.code) === key ? entry : c)) : [...courses, entry]);
    setCourseCode('');
    setCourseName('');
    setCourseFaculty('');
  };

  const sorted = [...weeklyClasses].sort(compareClasses);
  // Monday to Friday always show; the weekend only when it has classes.
  const visibleDays = DAY_NAMES.map((_, day) => day).filter(
    (day) => day < 5 || sorted.some((c) => c.day === day)
  );

  return (
    <div className="flex flex-col gap-4 pt-4 border-t border-light-outline-variant">
      <div className="flex flex-col gap-1">
        <h3 className="font-headline text-title-md text-light-on-surface">Weekly schedule</h3>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Your Group III timetable is filled in to start with. Change anything that differs for you, and each day&apos;s classes then show up under Today&apos;s schedule on the dashboard.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        aria-label={editingId ? 'Edit class' : 'Add a class'}
        className="flex flex-col gap-3 p-3.5 rounded border border-light-outline-variant bg-light-surface-container-low"
      >
        <fieldset className="flex flex-col gap-1.5">
          <legend className="font-label text-label-md text-light-on-surface mb-1.5">
            {editingId ? 'Day' : 'Days'}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {DAY_SHORT.map((label, day) => {
              const on = days.includes(day);
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={on}
                  aria-label={DAY_NAMES[day]}
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1 rounded font-label text-label-md border transition-colors ${
                    on
                      ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                      : 'bg-light-surface text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 sm:grid-cols-[8rem_8rem_minmax(0,1fr)_minmax(0,1fr)] gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Starts</span>
            <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} required />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Ends</span>
            <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} required />
          </label>
          <label className="flex flex-col gap-1 col-span-2 sm:col-span-1">
            <span className="font-label text-label-md text-light-on-surface">Class</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={MAX_TITLE}
              placeholder="e.g. CH1101 or PH1101/CH1101 (1)"
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1 col-span-2 sm:col-span-1">
            <span className="font-label text-label-md text-light-on-surface">Room (optional)</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              maxLength={MAX_LOCATION}
              placeholder="e.g. Lecture Hall 16"
              className={inputClass}
            />
          </label>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded border border-light-outline-variant text-label-lg font-label text-light-on-surface hover:bg-light-surface-container transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-secondary text-light-on-secondary text-label-lg font-label hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {editingId ? 'Save class' : 'Add class'}
          </button>
        </div>
      </form>

      <label className="flex flex-wrap items-center gap-x-3 gap-y-1.5 p-3 rounded border border-light-outline-variant bg-light-surface-container-low">
        <span className="flex flex-col flex-1 min-w-48">
          <span className="font-label text-label-md text-light-on-surface">Count attendance from</span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Every class since this day counts as held. Classes you didn&apos;t mark attended count as missed.
          </span>
        </span>
        <input
          type="date"
          value={attendanceStart}
          max={new Date().toLocaleDateString('en-CA')}
          onChange={(e) => e.target.value && setAttendanceStart(e.target.value)}
          className={`${inputClass} w-auto`}
        />
      </label>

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
                  {items.map((c) => (
                    <li
                      key={c.id}
                      className={`flex items-center gap-1.5 pl-2.5 pr-1 py-1 rounded border bg-light-surface ${
                        editingId === c.id ? 'border-light-secondary ring-1 ring-light-secondary' : 'border-light-outline-variant'
                      }`}
                    >
                      <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {c.start}–{c.end}
                      </span>
                      <span className="font-label text-label-md text-light-on-surface">{c.title}</span>
                      {c.location && (
                        <span className="font-body text-body-sm text-light-on-surface-variant">· {c.location}</span>
                      )}
                      <button
                        type="button"
                        aria-label={`Edit ${c.title} on ${DAY_NAMES[c.day]}`}
                        onClick={() => startEditing(c)}
                        className={iconButton}
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${c.title} on ${DAY_NAMES[c.day]}`}
                        onClick={() => removeClass(c.id)}
                        className={iconButton}
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Courses: lets the dashboard show a course's name and teacher next to its code */}
      <div className="flex flex-col gap-2 pt-2">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-label-md text-light-on-surface">Courses (optional)</span>
          <span className="font-body text-body-sm text-light-on-surface-variant">
            List each course&apos;s name and faculty, and the dashboard shows them beside its code.
          </span>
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
                        onClick={() => setCourses(courses.filter((x) => x !== c))}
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
        <form onSubmit={handleAddCourse} className="grid grid-cols-1 sm:grid-cols-[7rem_minmax(0,1fr)_minmax(0,1fr)_auto] gap-2">
          <input
            type="text"
            value={courseCode}
            onChange={(e) => setCourseCode(e.target.value)}
            maxLength={20}
            placeholder="Code"
            aria-label="Course code"
            className={inputClass}
          />
          <input
            type="text"
            value={courseName}
            onChange={(e) => setCourseName(e.target.value)}
            maxLength={MAX_COURSE_NAME}
            placeholder="Course name"
            aria-label="Course name"
            className={inputClass}
          />
          <input
            type="text"
            value={courseFaculty}
            onChange={(e) => setCourseFaculty(e.target.value)}
            maxLength={MAX_COURSE_NAME}
            placeholder="Faculty"
            aria-label="Faculty"
            className={inputClass}
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface text-label-lg font-label text-light-on-surface hover:bg-light-surface-container transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add
          </button>
        </form>
      </div>
    </div>
  );
}
