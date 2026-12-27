import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import type { SubjectCode } from '@/lib/scholar-data';
import { attendanceHint } from '@/lib/weekly-schedule';

export interface AttendanceBar {
  code: string;
  name: string;
  attended: number;
  total: number;
  /** The subject-notes page for this course, when there is one. */
  link: SubjectCode | null;
}

const MINIMUM = 80;
const percent = (row: AttendanceBar) => (row.total ? Math.round((row.attended / row.total) * 100) : 0);

const needsClasses = (row: AttendanceBar) => row.total > 0 && percent(row) < MINIMUM;

/** One column per course, against the 80% line. Tap a column for its details. */
export function AttendanceChart({ rows }: { rows: AttendanceBar[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const row = rows.find((r) => r.code === picked);

  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded px-2 py-3 sm:p-5 flex flex-col gap-3">
      <div className="flex gap-1">
        {/* Scale */}
        <div className="relative w-7 sm:w-8 h-40 mt-5 shrink-0 font-mono text-[10px] text-light-on-surface-variant" aria-hidden="true">
          {[100, MINIMUM, 40, 0].map((tick) => (
            <span key={tick} className="absolute right-0 translate-y-1/2 leading-none" style={{ bottom: `${tick}%` }}>
              {tick}%
            </span>
          ))}
        </div>
        {/* Scrolls sideways only when there are too many courses to fit. */}
        <div className="flex-1 min-w-0 overflow-x-auto">
          <div className="relative flex min-w-full w-max">
            <div className="absolute inset-x-0 top-5 h-40 pointer-events-none" aria-hidden="true">
              <div className="absolute inset-x-0 top-0 border-t border-light-outline-variant/50" />
              <div className="absolute inset-x-0 border-t border-light-outline-variant/50" style={{ bottom: '40%' }} />
              <div className="absolute inset-x-0 border-t border-dashed border-light-outline" style={{ bottom: `${MINIMUM}%` }} />
              <div className="absolute inset-x-0 bottom-0 border-t border-light-outline-variant" />
            </div>
            {rows.map((r) => {
              const pct = percent(r);
              const below = r.total > 0 && pct < MINIMUM;
              return (
                <button
                  key={r.code}
                  type="button"
                  onClick={() => setPicked(r.code)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(r.code)}
                  aria-pressed={picked === r.code}
                  aria-label={`${r.code} ${r.name}: ${r.total ? `${pct}%, ${r.attended} of ${r.total} classes${below ? ', below 80%' : ''}` : 'no classes yet'}`}
                  className={`relative flex-1 min-w-[1.9rem] sm:min-w-[2.6rem] flex flex-col items-center rounded-sm ${picked === r.code ? 'bg-light-surface-container' : ''}`}
                >
                  <span className="relative block w-full h-40 mt-5">
                    <span
                      className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-2/3 sm:w-3/5 max-w-10 rounded-t ${below ? 'bg-light-error' : 'bg-light-secondary'}`}
                      style={{ height: `${pct}%` }}
                    />
                    <span
                      className={`absolute inset-x-0 font-mono text-[10px] tabular-nums leading-none ${below ? 'text-light-error' : 'text-light-on-surface'}`}
                      style={{ bottom: `calc(${pct}% + 4px)` }}
                    >
                      {r.total ? `${pct}%` : '–'}
                    </span>
                  </span>
                  {/* Phones stack "CH" over "1101" so every course fits without scrolling. */}
                  <span className="mt-1.5 pb-1 flex flex-col sm:flex-row items-center font-mono text-[10px] leading-tight text-light-on-surface-variant whitespace-nowrap">
                    {r.code.split(/(?=\d)(?<=\D)/).map((part) => (
                      <span key={part}>{part}</span>
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="sm:hidden flex items-center justify-between gap-3 min-h-9 border-t border-light-outline-variant pt-3" aria-live="polite">
        {row ? (
          <>
            <p className="min-w-0 font-body text-body-sm text-light-on-surface">
              {row.name}
              <span className="block font-mono text-label-sm text-light-on-surface-variant">
                {row.total ? `${row.attended} of ${row.total} classes attended` : 'No classes yet'}
              </span>
              <span className={`block font-label text-label-md ${needsClasses(row) ? 'text-light-error' : 'text-light-secondary'}`}>
                {attendanceHint(row.attended, row.total)}
              </span>
            </p>
            {row.link && (
              <Link to="/subject-notes" search={{ subject: row.link }} className="shrink-0 font-label text-label-md text-light-secondary hover:underline">
                Open notes
              </Link>
            )}
          </>
        ) : (
          <p className="font-body text-body-sm text-light-on-surface-variant">Tap a bar for details. Red is below 80%.</p>
        )}
      </div>

      {/* Larger screens have room to show every course's details at once. */}
      <ul className="hidden sm:grid sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-3 border-t border-light-outline-variant pt-4">
        {rows.map((r) => (
          <li key={r.code} className="min-w-0">
            <p className="font-label text-label-md text-light-on-surface truncate">
              {r.link ? (
                <Link to="/subject-notes" search={{ subject: r.link }} className="hover:underline">
                  {r.code} · {r.name}
                </Link>
              ) : (
                `${r.code} · ${r.name}`
              )}
            </p>
            <p className="font-mono text-label-sm text-light-on-surface-variant">
              {r.attended}/{r.total} attended
            </p>
            <p className={`font-body text-body-sm ${needsClasses(r) ? 'text-light-error' : 'text-light-secondary'}`}>
              {attendanceHint(r.attended, r.total)}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
