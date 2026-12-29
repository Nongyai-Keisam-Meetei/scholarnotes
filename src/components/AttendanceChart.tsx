import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Info } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import type { SubjectCode } from '@/lib/scholar-data';
import { attendanceHint, MIN_ATTENDANCE } from '@/lib/weekly-schedule';

export interface AttendanceBar {
  code: string;
  name: string;
  attended: number;
  total: number;
  /** The subject-notes page for this course, when there is one. */
  link: SubjectCode | null;
}

const MINIMUM = MIN_ATTENDANCE;
const percent = (row: AttendanceBar) => (row.total ? Math.round((row.attended / row.total) * 100) : 0);

const needsClasses = (row: AttendanceBar) => row.total > 0 && percent(row) < MINIMUM;

/** One column per course, against the minimum line. Tap a column for its details. */
export function AttendanceChart({ rows }: { rows: AttendanceBar[] }) {
  const [picked, setPicked] = useState<string | null>(null);
  const row = rows.find((r) => r.code === picked);
  const [help, setHelp] = useState(false);
  const still = useReducedMotion();
  const plotRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const helpRef = useRef<HTMLButtonElement>(null);

  // A tap anywhere else clears the chosen course and closes the hint.
  useEffect(() => {
    if (!picked && !help) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!plotRef.current?.contains(target) && !detailRef.current?.contains(target)) setPicked(null);
      if (!helpRef.current?.contains(target)) setHelp(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [picked, help]);

  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded px-2 py-3 sm:p-5 flex flex-col gap-3">
      <div className="sm:hidden relative flex justify-end -mb-2">
        <button
          ref={helpRef}
          type="button"
          onClick={() => setHelp((open) => !open)}
          aria-label="About this chart"
          aria-expanded={help}
          className="p-1 rounded-full text-light-on-surface-variant hover:text-light-on-surface"
        >
          <Info className="w-4 h-4" aria-hidden="true" />
        </button>
        {help && (
          <p
            role="tooltip"
            className="absolute right-0 top-full z-20 mt-1 whitespace-nowrap rounded-md bg-light-inverse-surface px-2.5 py-1.5 font-body text-body-sm text-light-inverse-on-surface shadow-lg"
          >
            Tap a bar for details. Red is below {MINIMUM}%.
          </p>
        )}
      </div>

      <div ref={plotRef} className="flex gap-1">
        {/* Scale */}
        <div className="relative w-7 sm:w-8 h-40 mt-5 shrink-0 font-mono text-[10px] text-light-on-surface-variant" aria-hidden="true">
          {[0, 25, 50, 75, 100].map((tick) => (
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
              {[25, 50].map((line) => (
                <div key={line} className="absolute inset-x-0 border-t border-light-outline-variant/50" style={{ bottom: `${line}%` }} />
              ))}
              <div className="absolute inset-x-0 border-t border-dashed border-light-outline" style={{ bottom: `${MINIMUM}%` }} />
              <div className="absolute inset-x-0 bottom-0 border-t border-light-outline-variant" />
            </div>
            {rows.map((r, index) => {
              const pct = percent(r);
              const below = r.total > 0 && pct < MINIMUM;
              const rise = { duration: still ? 0 : 0.45, delay: still ? 0 : index * 0.04, ease: [0.22, 1, 0.36, 1] as const };
              return (
                <button
                  key={r.code}
                  type="button"
                  onClick={(e) =>
                    // A second tap lets go. A mouse has already chosen the bar by hovering it.
                    setPicked((now) =>
                      now === r.code && (e.nativeEvent as PointerEvent).pointerType !== 'mouse' ? null : r.code
                    )
                  }
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setPicked(r.code)}
                  aria-pressed={picked === r.code}
                  aria-label={`${r.code} ${r.name}: ${r.total ? `${pct}%, ${r.attended} of ${r.total} classes${below ? `, below ${MINIMUM}%` : ''}` : 'no classes yet'}`}
                  className={`relative flex-1 min-w-[1.9rem] sm:min-w-[2.6rem] flex flex-col items-center rounded-sm transition-[background-color,opacity] duration-150 ${
                    picked === r.code ? 'bg-light-surface-container' : picked ? 'opacity-50' : ''
                  }`}
                >
                  <span className="relative block w-full h-40 mt-5">
                    {/* Centred by margins, so the scale animation doesn't fight a translate. */}
                    <motion.span
                      className={`absolute bottom-0 inset-x-0 mx-auto w-2/3 sm:w-3/5 max-w-10 rounded-t origin-bottom ${below ? 'bg-light-error' : 'bg-light-secondary'}`}
                      initial={still ? false : { height: '0%' }}
                      animate={{ height: `${pct}%`, scaleX: picked === r.code ? 1.2 : 1 }}
                      transition={{ height: rise, scaleX: { duration: still ? 0 : 0.15 } }}
                    />
                    <motion.span
                      className={`absolute inset-x-0 font-mono text-[10px] tabular-nums leading-none ${below ? 'text-light-error' : 'text-light-on-surface'}`}
                      initial={still ? false : { bottom: 'calc(0% + 4px)' }}
                      animate={{ bottom: `calc(${pct}% + 4px)` }}
                      transition={rise}
                    >
                      {r.total ? `${pct}%` : '–'}
                    </motion.span>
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

      {/* Details of the chosen course. The wrapper stays put so taps inside it keep the choice. */}
      <div ref={detailRef} className="sm:hidden empty:hidden" aria-live="polite">
        <AnimatePresence initial={false}>
          {row && (
            <motion.div
              initial={{ opacity: 0, height: still ? 'auto' : 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: still ? 'auto' : 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              <div className="flex items-center justify-between gap-3 border-t border-light-outline-variant pt-3">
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
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Larger screens have room to show every course's details at once. */}
      <ul className="hidden sm:grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-3 border-t border-light-outline-variant pt-4">
        {rows.map((r) => (
          <li key={r.code} className="min-w-0 flex flex-col gap-3 rounded border border-light-outline-variant p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-label-sm text-light-on-surface-variant">{r.code}</p>
                <p className="font-title text-title-md text-light-on-surface truncate" title={r.name}>
                  {r.link ? (
                    <Link to="/subject-notes" search={{ subject: r.link }} className="hover:underline">
                      {r.name}
                    </Link>
                  ) : (
                    r.name
                  )}
                </p>
              </div>
              <span
                className={`shrink-0 font-headline text-title-lg tabular-nums ${needsClasses(r) ? 'text-light-error' : 'text-light-on-surface'}`}
              >
                {r.total ? `${percent(r)}%` : '–'}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-light-surface-container overflow-hidden" aria-hidden="true">
              <div
                className={`h-full rounded-full ${needsClasses(r) ? 'bg-light-error' : 'bg-light-secondary'}`}
                style={{ width: `${percent(r)}%` }}
              />
            </div>
            <div className="mt-auto flex flex-col gap-0.5">
              <p className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                {r.attended} of {r.total} classes attended
              </p>
              <p className={`font-body text-body-sm ${needsClasses(r) ? 'text-light-error' : 'text-light-secondary'}`}>
                {attendanceHint(r.attended, r.total)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
