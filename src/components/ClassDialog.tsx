import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, X } from 'lucide-react';
import type { Course, WeeklyClass } from '@/lib/scholar-data';
import {
  DAY_NAMES,
  MAX_LOCATION,
  MAX_TITLE,
  classProblem,
  subjectOptions,
  timeSlots,
  type TimeSlot,
} from '@/lib/weekly-schedule';
import { formatTimeRange } from '@/lib/dates';

const fieldClass =
  'w-full min-w-0 rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none';

const OTHER = '__other__';
const CUSTOM = '__custom__';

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
  /** The whole timetable, so the choices include the subjects and times already in use. */
  classes: WeeklyClass[];
  /** Times worth offering even before the timetable uses them. */
  commonSlots: TimeSlot[];
  /** Saves the class. Returns a message when it can't be saved, or null once it is. */
  onSave: (fields: ClassFields) => string | null;
  onClose: () => void;
}

const slotValue = (slot: TimeSlot) => `${slot.start}|${slot.end}`;
const slotLabel = (slot: TimeSlot) => formatTimeRange(slot.start, slot.end);

/** The card that opens from a day's Add class button: choose a subject and a time, then add it. */
export function ClassDialog({ day, editing, courses, classes, commonSlots, onSave, onClose }: ClassDialogProps) {
  const subjects = useMemo(() => subjectOptions(courses, classes), [courses, classes]);
  const slots = useMemo(() => timeSlots([...commonSlots, ...classes]), [commonSlots, classes]);

  const knownSubject = editing ? subjects.some((s) => s.value === editing.title) : false;
  const knownSlot = editing ? slots.some((s) => slotValue(s) === `${editing.start}|${editing.end}`) : false;

  const [subject, setSubject] = useState(
    editing ? (knownSubject ? editing.title : OTHER) : subjects.length === 0 ? OTHER : ''
  );
  const [customTitle, setCustomTitle] = useState(editing && !knownSubject ? editing.title : '');
  const [time, setTime] = useState(editing ? (knownSlot ? `${editing.start}|${editing.end}` : CUSTOM) : '');
  const [customStart, setCustomStart] = useState(editing?.start ?? '09:00');
  const [customEnd, setCustomEnd] = useState(editing?.end ?? '10:00');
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
    const title = subject === OTHER ? customTitle.trim() : subject;
    if (!title) return setProblem('Choose a subject.');
    if (!time) return setProblem('Choose a time.');
    const [start, end] = time === CUSTOM ? [customStart, customEnd] : time.split('|');
    const invalid = classProblem({ start: start ?? '', end: end ?? '', title });
    if (invalid) return setProblem(invalid);
    const refused = onSave({ start: start!, end: end!, title, location: location.trim() });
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

        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface">Subject</span>
          {subjects.length > 0 && (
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
              <option value={OTHER}>Other…</option>
            </select>
          )}
        </div>
        {subject === OTHER && (
          <input
            type="text"
            value={customTitle}
            autoFocus={subjects.length === 0}
            onChange={(event) => {
              setCustomTitle(event.target.value);
              setProblem(null);
            }}
            maxLength={MAX_TITLE}
            placeholder="e.g. Library or PH1101/CH1101 (1)"
            aria-label="Subject name"
            className={fieldClass}
          />
        )}

        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface">Time</span>
          <select
            value={time}
            onChange={(event) => {
              setTime(event.target.value);
              setProblem(null);
            }}
            className={`${fieldClass} tabular-nums`}
          >
            <option value="" disabled>
              Choose a time
            </option>
            {slots.map((slot) => (
              <option key={slotValue(slot)} value={slotValue(slot)}>
                {slotLabel(slot)}
              </option>
            ))}
            <option value={CUSTOM}>Custom time…</option>
          </select>
        </label>
        {time === CUSTOM && (
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Starts</span>
              <input
                type="time"
                value={customStart}
                onChange={(event) => {
                  setCustomStart(event.target.value);
                  setProblem(null);
                }}
                className={fieldClass}
                required
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">Ends</span>
              <input
                type="time"
                value={customEnd}
                onChange={(event) => {
                  setCustomEnd(event.target.value);
                  setProblem(null);
                }}
                className={fieldClass}
                required
              />
            </label>
          </div>
        )}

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
