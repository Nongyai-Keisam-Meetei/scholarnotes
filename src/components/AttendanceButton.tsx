import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, CheckCircle2, Circle, Clock } from 'lucide-react';
import { playFeedbackSound } from '@/lib/feedback-sound';

interface AttendanceButtonProps {
  attended: boolean;
  onToggle: () => void;
  /** When given, tapping "Attended" asks through this instead of unmarking at once. */
  onUnmarkRequest?: () => void;
  /** Set while the class hasn't started: the time marking opens. */
  opensAt?: string | undefined;
}

/** "Mark attended" button with a pop, a ripple and a soft sound when tapped. */
export function AttendanceButton({ attended, onToggle, onUnmarkRequest, opensAt }: AttendanceButtonProps) {
  // Only animate after a tap, never for sessions already marked when the page opens.
  const [celebrate, setCelebrate] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    []
  );

  const handleClick = () => {
    if (attended && onUnmarkRequest) return onUnmarkRequest();
    const next = !attended;
    playFeedbackSound(next ? 'on' : 'off');
    onToggle();
    if (timerRef.current) clearTimeout(timerRef.current);
    setCelebrate(next);
    if (next) timerRef.current = setTimeout(() => setCelebrate(false), 700);
  };

  if (opensAt && !attended) {
    return (
      <button
        type="button"
        disabled
        aria-label={`Attendance opens at ${opensAt}`}
        title={`Attendance opens at ${opensAt}`}
        className="inline-flex items-center justify-center gap-1.5 w-11 h-11 sm:w-[8.5rem] sm:h-auto sm:px-2 sm:py-1.5 rounded-full sm:rounded-sm border border-dashed border-light-outline-variant font-label text-label-md text-light-on-surface-variant opacity-60 shrink-0 whitespace-nowrap cursor-not-allowed"
      >
        <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Not yet</span>
      </button>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-pressed={attended}
      // Phones show only the icon; the name is kept for screen readers.
      aria-label={attended ? 'Attended' : 'Mark attended'}
      title={attended ? 'Attended' : 'Mark attended'}
      whileTap={{ scale: 0.93 }}
      animate={celebrate ? { scale: [1, 1.08, 1] } : { scale: 1 }}
      transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }}
      className={`relative inline-flex items-center justify-center gap-1.5 w-11 h-11 sm:w-[8.5rem] sm:h-auto sm:px-2 sm:py-1.5 rounded-full sm:rounded-sm border sm:border-light-outline-variant text-label-md shrink-0 whitespace-nowrap transition-colors duration-150 ${
        attended
          ? 'border-light-secondary bg-light-secondary text-light-on-secondary sm:bg-light-secondary-container sm:text-light-secondary font-mono'
          : 'border-light-outline bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low font-label'
      }`}
    >
      {celebrate && (
        <motion.span
          aria-hidden="true"
          data-testid="attendance-ripple"
          className="absolute inset-0 rounded-full sm:rounded-sm border-2 border-light-secondary pointer-events-none"
          initial={{ opacity: 0.6, scale: 1 }}
          animate={{ opacity: 0, scale: 1.35 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      )}
      {attended ? (
        <>
          <motion.span
            key="on"
            className="inline-flex"
            initial={celebrate ? { scale: 0, rotate: -60 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
          >
            <Check className="w-5 h-5 sm:hidden" strokeWidth={3} aria-hidden="true" />
            <CheckCircle2 className="hidden sm:block w-4 h-4 shrink-0" aria-hidden="true" />
          </motion.span>
          <span className="hidden sm:inline">Attended</span>
        </>
      ) : (
        <>
          <Check className="w-5 h-5 sm:hidden opacity-30" aria-hidden="true" />
          <Circle className="hidden sm:block w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Mark attended</span>
        </>
      )}
    </motion.button>
  );
}
