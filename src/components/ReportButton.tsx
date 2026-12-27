import { Flag } from 'lucide-react';

/** Shown with a mouse or trackpad. On touch screens the card is pressed and held instead. */
export function ReportButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      data-card-action
      onClick={onClick}
      className="relative z-10 inline-flex pointer-coarse:hidden items-center gap-1.5 rounded border border-light-outline-variant px-2 py-1 font-label text-label-md text-light-on-surface-variant hover:text-light-error"
    >
      <Flag className="w-4 h-4" aria-hidden="true" />
      Report
    </button>
  );
}
