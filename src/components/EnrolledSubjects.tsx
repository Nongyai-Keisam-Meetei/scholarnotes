import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';
import { CourseDialog } from './CourseDialog';
import { useScholar } from './ScholarProvider';
import type { Course } from '@/lib/scholar-data';
import { SEMESTER_ELECTIVES, coursesForSemester, hasSemesterSubjects } from '@/lib/curriculum';
import { MAX_COURSES, codesIn, normalizeCode } from '@/lib/weekly-schedule';

const iconButton =
  'inline-flex items-center justify-center w-9 h-9 shrink-0 rounded text-light-on-surface-variant hover:bg-light-surface-container';

/** Profile section: the subjects the student takes. Attendance is counted for these only. */
export function EnrolledSubjects() {
  const { courses, setCourses, weeklyClasses, subjects, semester } = useScholar();
  // The card: adding a subject, or changing `editing`.
  const [dialog, setDialog] = useState<{ editing?: Course } | null>(null);
  const [removing, setRemoving] = useState<Course | null>(null);
  const [loading, setLoading] = useState(false);

  const enrolled = new Set(courses.map((c) => normalizeCode(c.code)));
  const sorted = [...courses].sort((a, b) => normalizeCode(a.code).localeCompare(normalizeCode(b.code)));
  // Codes the timetable mentions that aren't enrolled, offered as one tap to add.
  const missing = [...new Set(weeklyClasses.flatMap((c) => codesIn(c.title)))].filter((code) => !enrolled.has(code));

  const electives = (semester ? (SEMESTER_ELECTIVES[semester] ?? []) : []).filter((e) => !enrolled.has(e.code));

  const add = (course: Course): string | null => {
    if (courses.length >= MAX_COURSES) return `You can enroll in up to ${MAX_COURSES} subjects.`;
    setCourses([...courses, course]);
    setDialog(null);
    return null;
  };

  const save = (entry: Course): string | null => {
    const key = normalizeCode(entry.code);
    // Adding a code that is already listed updates it.
    if (!enrolled.has(key)) return add(entry);
    setCourses(courses.map((c) => (normalizeCode(c.code) === key ? entry : c)));
    setDialog(null);
    return null;
  };

  return (
    <>
      {/* Folded away until asked for. */}
      <details className="group">
        <summary className="flex items-center justify-between gap-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          <h3 className="font-headline text-title-md text-light-on-surface">Enrolled subjects</h3>
          <span className="flex items-center gap-2 font-mono text-label-sm text-light-on-surface-variant">
            {sorted.length}
            <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </span>
        </summary>
        <div className="flex flex-col gap-3 pt-3">
          {sorted.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              No subjects yet. Add the ones you take to track attendance.
            </p>
          ) : (
            <ul className="flex flex-col divide-y divide-light-outline-variant">
              {sorted.map((course) => {
                const code = normalizeCode(course.code);
                const marks = subjects.find((s) => s.code === code);
                const pct = marks?.total ? Math.round((marks.attended / marks.total) * 100) : null;
                return (
                  <li key={code} className="flex items-center gap-1 py-2">
                    <Link to="/subject-notes" search={{ subject: code }} className="min-w-0 flex-1 hover:opacity-80">
                      <span className="block font-title text-title-md text-light-on-surface truncate">
                        {course.name || course.code}
                      </span>
                      <span className="block font-body text-body-sm text-light-on-surface-variant truncate">
                        {[course.code, course.faculty].filter(Boolean).join(' · ')}
                        {pct !== null && (
                          <span className={pct < 80 ? 'text-light-error' : ''}> · {pct}%</span>
                        )}
                      </span>
                    </Link>
                    <button type="button" aria-label={`Edit ${course.code}`} onClick={() => setDialog({ editing: course })} className={iconButton}>
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button type="button" aria-label={`Remove ${course.code}`} onClick={() => setRemoving(course)} className={`${iconButton} text-light-error`}>
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {missing.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-light-outline-variant pt-3">
              <span className="font-body text-body-sm text-light-on-surface-variant">In your timetable:</span>
              {missing.map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-label={`Enroll in ${code}`}
                  onClick={() => add({ code, name: '', faculty: '' })}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-dashed border-light-outline font-mono text-label-sm text-light-secondary"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" />
                  {code}
                </button>
              ))}
            </div>
          )}

          {electives.length > 0 && (
            <select
              aria-label="Add an elective"
              value=""
              onChange={(event) => {
                const picked = electives.find((e) => e.code === event.target.value);
                if (picked) add({ ...picked, faculty: '' });
              }}
              className="w-full min-w-0 rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
            >
              <option value="">Add a Semester {semester} elective…</option>
              {electives.map((e) => (
                <option key={e.code} value={e.code}>
                  {e.code} · {e.name}
                </option>
              ))}
            </select>
          )}

          {semester && !hasSemesterSubjects(semester, courses) && (
            <button
              type="button"
              onClick={() => setLoading(true)}
              className="self-start font-label text-label-md text-light-secondary hover:underline"
            >
              Load Semester {semester} subjects
            </button>
          )}

          <button
            type="button"
            onClick={() => setDialog({})}
            className="self-start inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-dashed border-light-outline font-label text-label-md text-light-secondary hover:border-light-secondary hover:bg-light-secondary-container"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Add subject
          </button>
        </div>
      </details>

      {/* The cards sit outside the fold, so closing it can't hide one. */}
      {dialog && <CourseDialog editing={dialog.editing} onSave={save} onClose={() => setDialog(null)} />}

      <AnimatePresence>
        {loading && semester && (
          <ConfirmDialog
            title={`Load Semester ${semester} subjects?`}
            message="They replace your enrolled list, including any electives. Attendance marks you already made are kept."
            confirmLabel="Load"
            onConfirm={() => {
              setCourses(coursesForSemester(semester, courses));
              setLoading(false);
            }}
            onCancel={() => setLoading(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {removing && (
          <ConfirmDialog
            title="Remove this subject?"
            message={`${removing.code} will leave your subjects and attendance. Marks you already made come back if you add it again.`}
            confirmLabel="Remove"
            onConfirm={() => {
              setCourses(courses.filter((c) => c !== removing));
              setRemoving(null);
            }}
            onCancel={() => setRemoving(null)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
