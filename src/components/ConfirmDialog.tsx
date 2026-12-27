import { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** A small "are you sure?" card for actions that can't be taken back with one tap. */
export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const still = useReducedMotion();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <motion.div
      initial={still ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: still ? 0 : 0.15 } }}
      className="fixed inset-0 z-50 bg-light-inverse-surface/50 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-message"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <motion.div
        initial={still ? false : { scale: 0.85, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={still ? {} : { scale: 0.92, y: 12 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4 shadow-lg">
        <div className="flex flex-col gap-1">
          <h2 id="confirm-title" className="font-headline text-title-lg text-light-on-surface">
            {title}
          </h2>
          <p id="confirm-message" className="font-body text-body-sm text-light-on-surface-variant">
            {message}
          </p>
        </div>
        <div className="flex justify-end gap-3">
          {/* Cancel has the focus, so pressing Enter by habit does no harm. */}
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            className="px-4 py-2 rounded border border-light-outline-variant font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded bg-light-error text-light-on-error font-label text-label-lg hover:opacity-90"
          >
            {confirmLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
