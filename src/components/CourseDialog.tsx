import { growFromTap } from '@/lib/grow-from-tap';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Plus, X } from 'lucide-react';
import type { Course } from '@/lib/scholar-data';
import { MAX_COURSE_NAME } from '@/lib/weekly-schedule';

const fieldClass =
  'w-full min-w-0 rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none';

interface CourseDialogProps {
  /** Saves the course. Returns a message when it can't be saved, or null once it is. */
  onSave: (course: Course) => string | null;
  onClose: () => void;
  /** The subject being changed; absent when adding one. */
  editing?: Course | undefined;
}

/** The card for adding or changing an enrolled subject. */
export function CourseDialog({ onSave, onClose, editing }: CourseDialogProps) {
  const [code, setCode] = useState(editing?.code ?? '');
  const [name, setName] = useState(editing?.name ?? '');
  const [faculty, setFaculty] = useState(editing?.faculty ?? '');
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
    if (!code.trim()) return setProblem('Enter the subject code, for example CH1101.');
    const refused = onSave({ code: code.trim(), name: name.trim(), faculty: faculty.trim() });
    if (refused) setProblem(refused);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-inverse-surface/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-dialog-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.form ref={growFromTap}
        onSubmit={handleSubmit}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.18 }}
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 sm:p-6 flex flex-col gap-4 shadow-lg"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="course-dialog-title" className="font-headline text-title-lg text-light-on-surface">
            {editing ? 'Edit subject' : 'Add subject'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface">Subject code</span>
          <input autoFocus={!editing} readOnly={Boolean(editing)} value={code} maxLength={20} placeholder="e.g. CH1101" className={fieldClass}
            onChange={(e) => { setCode(e.target.value); setProblem(null); }} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface">Subject name (optional)</span>
          <input value={name} maxLength={MAX_COURSE_NAME} className={fieldClass} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface">Faculty (optional)</span>
          <input value={faculty} maxLength={MAX_COURSE_NAME} className={fieldClass} onChange={(e) => setFaculty(e.target.value)} />
        </label>
        {problem && (
          <p role="alert" className="font-body text-body-sm text-light-error">{problem}</p>
        )}
        <div className="flex justify-end gap-3 pt-1">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low">
            Cancel
          </button>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-90">
            {!editing && <Plus className="w-4 h-4" aria-hidden="true" />}
            {editing ? 'Save' : 'Add subject'}
          </button>
        </div>
      </motion.form>
    </div>
  );
}
