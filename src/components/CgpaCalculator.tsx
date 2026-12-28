import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { GRADED, gradeAverage } from '@/lib/cgpa';
import { SEMESTERS } from '@/lib/semester';

const selectClass =
  'rounded border border-light-outline-variant bg-light-surface px-2 py-1.5 text-body-md text-light-on-surface';

/** Profile section: SGPA and CGPA from the grade point of each subject. */
export function CgpaCalculator() {
  const { study, setGrade, semester } = useScholar();
  const [picked, setPicked] = useState<number | null>(null);
  const shown = picked ?? semester ?? 1;
  const subjects = GRADED[shown] ?? [];
  const sgpa = gradeAverage(subjects, study.grades);
  const cgpa = gradeAverage(Object.values(GRADED).flat(), study.grades);
  const all = subjects.reduce((sum, s) => sum + s.credits, 0);

  return (
    <details className="group">
      <summary className="flex items-center justify-between gap-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <h3 className="font-headline text-title-md text-light-on-surface">CGPA calculator</h3>
        <span className="flex items-center gap-2 font-mono text-label-sm text-light-on-surface-variant tabular-nums">
          {cgpa ? `CGPA ${cgpa.value.toFixed(2)}` : ''}
          <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" aria-hidden="true" />
        </span>
      </summary>
      <div className="flex flex-col gap-3 pt-3">
        <label className="flex items-center justify-between gap-3">
          <span className="font-label text-label-md text-light-on-surface">Semester</span>
          <select value={shown} onChange={(e) => setPicked(Number(e.target.value))} className={selectClass}>
            {SEMESTERS.map((n) => (
              <option key={n} value={n}>
                Semester {n}
              </option>
            ))}
          </select>
        </label>
        <ul className="flex flex-col divide-y divide-light-outline-variant">
          {subjects.map((s) => (
            <li key={s.key} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="block truncate font-body text-body-md text-light-on-surface">{s.label}</span>
                <span className="block font-mono text-label-sm text-light-on-surface-variant">
                  {s.credits} credits
                </span>
              </span>
              <select
                aria-label={`Grade point for ${s.label}`}
                value={study.grades[s.key] ?? ''}
                onChange={(e) => setGrade(s.key, e.target.value === '' ? null : Number(e.target.value))}
                className={`${selectClass} shrink-0`}
              >
                <option value="">–</option>
                {[10, 9, 8, 7, 6, 5, 4, 0].map((point) => (
                  <option key={point} value={point}>
                    {point}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-3" aria-live="polite">
          {[
            { label: `SGPA, semester ${shown}`, result: sgpa, note: sgpa ? `${sgpa.credits} of ${all} credits` : 'No grades yet' },
            { label: 'CGPA', result: cgpa, note: cgpa ? `${cgpa.credits} credits graded` : 'No grades yet' },
          ].map((box) => (
            <div key={box.label} className="rounded bg-light-surface-container-low p-3">
              <p className="font-label text-label-md text-light-on-surface-variant">{box.label}</p>
              <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {box.result ? box.result.value.toFixed(2) : '–'}
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">{box.note}</p>
            </div>
          ))}
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Choose the grade point you received. This is an estimate: your official grade card is what counts.
        </p>
      </div>
    </details>
  );
}
