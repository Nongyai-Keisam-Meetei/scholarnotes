import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, X } from 'lucide-react';
import type { Course, WeeklyClass } from '@/lib/scholar-data';
import {
  DAY_NAMES,
  MAX_LOCATION,
  classProblem,
  enrolledIn,
  subjectOptions,
} from '@/lib/weekly-schedule';

const fieldClass =
  'w-full min-w-0 rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none';

/** The one choice that isn't a subject: it shows as a break, with nothing to mark. */
const BREAK = 'Library';

export interface ClassFields {
  start: string;
  end: string;
  title: string;
  location: string;
}

interface ClassDialogProps {
  /** The day the class is on: 0 = Monday. */
  day: number;
  /** The class being changed; null when adding a new one. */
  editing: WeeklyClass | null;
  courses: Course[];
  /** The whole timetable, so lab batches already in use can be picked again. */
  classes: WeeklyClass[];
  /** Saves the class. Returns a message when it can't be saved, or null once it is. */
  onSave: (fields: ClassFields) => string | null;
  onClose: () => void;
}

/** The card that opens from a day's Add class button: choose an enrolled subject, set the times, then add it. */
export function ClassDialog({ day, editing, courses, classes, onSave, onClose }: ClassDialogProps) {
  // Enrolled subjects, and timetable labels made of them ("PH1101/CH1101 (1)").
  const subjects = useMemo(() => {
    const options = subjectOptions(courses, classes).filter(
      (s) => s.value !== BREAK && enrolledIn(s.value, courses).length > 0
    );
    // A class being edited keeps its name, even if that isn't one of the choices.
    if (editing && editing.title !== BREAK && !options.some((s) => s.value === editing.title)) {
      options.push({ value: editing.title, label: editing.title });
    }
    return options;
  }, [courses, classes, editing]);

  const [subject, setSubject] = useState(editing?.title ?? '');
  const [start, setStart] = useState(editing?.start ?? '09:00');
  const [end, setEnd] = useState(editing?.end ?? '10:00');
  const [location, setLocation] = useState(editing?.location ?? '');
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!subject) return setProblem('Choose a subject.');
    const invalid = classProblem({ start, end, title: subject });
    if (invalid) return setProblem(invalid);
    const refused = onSave({ start, end, title: subject, location: location.trim() });
    if (refused) setProblem(refused);
  };

  const dayName = DAY_NAMES[day] ?? '';

  return (
    <div
      className="fixed inset-0 z-50 bg-light-inverse-surface/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="class-dialog-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 sm:p-6 flex flex-col gap-4 shadow-lg"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono text-label-sm text-light-secondary">{dayName}</span>
            <h2 id="class-dialog-title" className="font-headline text-title-lg text-light-on-surface">
              {editing ? 'Edit class' : 'Add class'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface">Subject</span>
          <select
            aria-label="Subject"
            value={subject}
            autoFocus
            onChange={(event) => {
              setSubject(event.target.value);
              setProblem(null);
            }}
            className={fieldClass}
          >
            <option value="" disabled>
              Choose a subject
            </option>
            {subjects.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
            <option value={BREAK}>Library (break)</option>
          </select>
          {courses.length === 0 && (
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Add your subjects under Enrolled subjects to choose them here.
            </span>
          )}
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Starts</span>
            <input
              type="time"
              value={start}
              onChange={(event) => {
                setStart(event.target.value);
                setProblem(null);
              }}
              className={`${fieldClass} tabular-nums`}
              required
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Ends</span>
            <input
              type="time"
              value={end}
              onChange={(event) => {
                setEnd(event.target.value);
                setProblem(null);
              }}
              className={`${fieldClass} tabular-nums`}
              required
            />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface">Room (optional)</span>
          <input
            type="text"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            maxLength={MAX_LOCATION}
            placeholder="e.g. Lecture Hall 16"
            className={fieldClass}
          />
        </label>

        {problem && (
          <p role="alert" className="font-body text-body-sm text-light-error">
            {problem}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-light-outline-variant text-label-lg font-label text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-secondary text-light-on-secondary text-label-lg font-label hover:opacity-90 active:scale-[0.98] transition-[opacity,transform]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            {editing ? 'Save class' : 'Add class'}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
