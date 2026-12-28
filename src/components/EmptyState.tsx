import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  body: string;
  /** The one thing to do next. */
  action?: { label: string; icon?: LucideIcon; onClick: () => void };
}

/** What a list shows when there is nothing in it. */
export function EmptyState({ icon: Icon, title, body, action }: EmptyStateProps) {
  const ActionIcon = action?.icon;
  return (
    <div className="rounded border border-dashed border-light-outline-variant bg-light-surface-container-lowest px-6 py-12 sm:py-16 flex flex-col items-center gap-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="font-headline text-title-lg text-light-on-surface">{title}</p>
        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">{body}</p>
      </div>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-90"
        >
          {ActionIcon && <ActionIcon className="w-[18px] h-[18px]" aria-hidden="true" />}
          {action.label}
        </button>
      )}
    </div>
  );
}
