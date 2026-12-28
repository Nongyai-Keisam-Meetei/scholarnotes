import { useRef, useState } from 'react';
import * as Select from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';

export interface DropdownGroup {
  label?: string;
  options: { value: string; label: string }[];
}

const scrollButton = 'flex items-center justify-center py-1 text-light-on-surface-variant';

/** A dropdown drawn by the app, used where the browser's own menu would look out of place. */
export function Dropdown({
  value,
  onChange,
  groups,
  label,
  placeholder,
  className = '',
  required,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  groups: DropdownGroup[];
  /** The accessible name of the control. */
  label: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  autoFocus?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const closedAt = useRef(0);
  // On touch screens, the tap that closes the list can also reach the trigger and open it
  // again, so an open request straight after a close is ignored.
  const changeOpen = (next: boolean) => {
    if (next && Date.now() - closedAt.current < 400) return;
    if (!next) closedAt.current = Date.now();
    setOpen(next);
  };

  return (
    <Select.Root
      open={open}
      onOpenChange={changeOpen}
      value={value}
      // Radix can report an empty value from its hidden form field; no option here is empty.
      onValueChange={(next) => next && onChange(next)}
      {...(required ? { required } : {})}
    >
      <Select.Trigger
        aria-label={label}
        autoFocus={autoFocus}
        // The guard above is for taps only; keys can reopen the list straight away.
        onKeyDown={() => (closedAt.current = 0)}
        className={`group flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-left text-body-md text-light-on-surface cursor-pointer hover:border-light-secondary focus-visible:border-light-secondary focus-visible:outline-none data-[state=open]:border-light-secondary data-[placeholder]:text-light-on-surface-variant ${className}`}
      >
        <span className="min-w-0 truncate">
          <Select.Value placeholder={placeholder} />
        </span>
        <Select.Icon asChild>
          <ChevronDown
            className="w-4 h-4 shrink-0 text-light-on-surface-variant transition-transform group-data-[state=open]:rotate-180"
            aria-hidden="true"
          />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={4}
          collisionPadding={8}
          className="z-50 min-w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-1rem)] max-h-[min(20rem,var(--radix-select-content-available-height))] overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface shadow-lg data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          <Select.ScrollUpButton className={scrollButton}>
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          </Select.ScrollUpButton>
          <Select.Viewport className="p-1">
            {groups.map((group, index) => (
              <Select.Group key={group.label ?? index}>
                {group.label && (
                  <Select.Label className="px-2.5 pt-2 pb-1 font-label text-label-md text-light-on-surface-variant">
                    {group.label}
                  </Select.Label>
                )}
                {group.options.map((option) => (
                  <Select.Item
                    key={option.value}
                    value={option.value}
                    className="flex items-center justify-between gap-3 rounded-sm px-2.5 py-2 text-body-md cursor-pointer select-none outline-none data-[highlighted]:bg-light-surface-container data-[state=checked]:bg-light-secondary-container data-[state=checked]:text-light-on-secondary-container"
                  >
                    <Select.ItemText>{option.label}</Select.ItemText>
                    <Select.ItemIndicator>
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.Group>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton className={scrollButton}>
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
