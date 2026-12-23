import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Link } from '@tanstack/react-router';
import { BellRing, FilePlus2, X } from 'lucide-react';
import type { SubjectCode } from '@/lib/scholar-data';

/** An alert about something a classmate just posted. */
export interface LiveAlert {
  id: string;
  kind: 'notice' | 'note';
  heading: string;
  detail: string;
  /** Where "View" goes. */
  to: 'notice-board' | 'subject-notes';
  subject?: SubjectCode;
}

interface LiveAlertsProps {
  alerts: LiveAlert[];
  onDismiss: (id: string) => void;
}

/** Alerts that drop in at the top of the screen when a classmate posts a notice or note. */
export function LiveAlerts({ alerts, onDismiss }: LiveAlertsProps) {
  const reduceMotion = useReducedMotion();
  return (
    <div
      role="region"
      aria-label="New activity"
      className="fixed top-3 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-md z-[60] flex flex-col gap-2 pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {alerts.map((alert) => (
          <motion.div
            key={alert.id}
            role="alert"
            layout={!reduceMotion}
            initial={reduceMotion ? false : { opacity: 0, y: -24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="pointer-events-auto flex items-start gap-3 rounded border border-light-outline-variant border-l-4 border-l-light-secondary bg-light-surface-container-lowest px-3.5 py-3 shadow-lg"
          >
            <span className="mt-0.5 shrink-0 text-light-secondary">
              {alert.kind === 'notice' ? (
                <BellRing className="w-5 h-5" aria-hidden="true" />
              ) : (
                <FilePlus2 className="w-5 h-5" aria-hidden="true" />
              )}
            </span>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="font-label text-label-md text-light-on-surface">{alert.heading}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant truncate">{alert.detail}</span>
            </div>
            {alert.to === 'notice-board' ? (
              <Link
                to="/notice-board"
                onClick={() => onDismiss(alert.id)}
                className="shrink-0 font-label text-label-md text-light-secondary hover:underline"
              >
                View
              </Link>
            ) : (
              <Link
                to="/subject-notes"
                search={alert.subject ? { subject: alert.subject } : {}}
                onClick={() => onDismiss(alert.id)}
                className="shrink-0 font-label text-label-md text-light-secondary hover:underline"
              >
                View
              </Link>
            )}
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => onDismiss(alert.id)}
              className="shrink-0 inline-flex items-center justify-center w-6 h-6 rounded-sm text-light-on-surface-variant hover:bg-light-surface-container transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
