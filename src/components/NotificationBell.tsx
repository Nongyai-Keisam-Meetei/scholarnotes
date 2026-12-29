import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from '@tanstack/react-router';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'motion/react';
import { Bell, BellRing, CalendarClock, FilePlus2, X } from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { buildNotifications, type AppNotification } from '@/lib/notifications';
import { useNotificationState } from '@/lib/notification-state';

const ICONS = { notice: BellRing, upload: FilePlus2, class: CalendarClock };
const SWIPE_AWAY_PX = 90;

const when = (at: string) =>
  new Date(at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** One notification. Swiping it either way removes it, as on Android. */
function Row({ item, onOpen, onClear }: { item: AppNotification; onOpen: () => void; onClear: () => void }) {
  const still = useReducedMotion();
  const [leaving, setLeaving] = useState(1);
  const dragged = useRef(false);
  const Icon = ICONS[item.kind];
  const onDragEnd = (_: unknown, info: PanInfo) => {
    const flung = Math.abs(info.velocity.x) > 500 && Math.abs(info.offset.x) > 30;
    if (Math.abs(info.offset.x) > SWIPE_AWAY_PX || flung) {
      setLeaving(info.offset.x < 0 ? -1 : 1);
      // One frame later, so the exit below knows which way to go.
      requestAnimationFrame(onClear);
    }
  };

  return (
    <motion.li
      layout={!still}
      exit={still ? { opacity: 0 } : { opacity: 0, x: leaving * 360, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.18 }}
      className="mb-2"
    >
      <motion.div
        drag="x"
        dragSnapToOrigin
        onPointerDown={() => (dragged.current = false)}
        onDragStart={() => (dragged.current = true)}
        onDragEnd={onDragEnd}
        className="group flex items-start gap-3 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-3 touch-pan-y select-none"
      >
        <Icon className="mt-0.5 w-4 h-4 shrink-0 text-light-secondary" aria-hidden="true" />
        <button type="button" onClick={() => !dragged.current && onOpen()} className="min-w-0 flex-1 text-left">
          <span className="block font-label text-label-lg text-light-on-surface">{item.title}</span>
          <span className="block font-body text-body-sm text-light-on-surface line-clamp-2">{item.body}</span>
          <span className="block font-body text-label-sm text-light-on-surface-variant">{when(item.at)}</span>
        </button>
        {/* Phones swipe instead; the button stays there for screen readers. */}
        <button
          type="button"
          onClick={onClear}
          aria-label={`Remove: ${item.title}`}
          className="pointer-coarse:sr-only shrink-0 rounded p-1 text-light-on-surface-variant hover:text-light-on-surface"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </motion.div>
    </motion.li>
  );
}

/** The bell, its unread count, and the history it opens. */
export function NotificationBell({ className = '' }: { className?: string }) {
  const { notices, resources, userId, preferences, pastReminders } = useScholar();
  const { cleared, seenAt, clear, markSeen } = useNotificationState(userId);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const hidden = new Set(cleared);
  const items = buildNotifications({
    notices,
    resources,
    reminders: pastReminders,
    userId,
    includeUploads: preferences.uploadNotifications,
    now: new Date(),
  }).filter((item) => !hidden.has(item.id));
  const unread = items.filter((item) => !seenAt || Date.parse(item.at) > Date.parse(seenAt)).length;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const toggle = () => {
    markSeen();
    setOpen((was) => !was);
  };
  const close = () => {
    markSeen();
    setOpen(false);
  };
  const openItem = (item: AppNotification) => {
    close();
    if (item.kind === 'notice') void router.navigate({ to: '/notice-board' });
    else if (item.kind === 'upload') {
      void router.navigate({ to: '/subject-notes', search: { subject: item.subject, item: item.itemId } });
    } else void router.navigate({ to: '/' });
  };

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'}
        aria-expanded={open}
        title="Notifications"
        className={`relative inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-secondary shrink-0 ${className}`}
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-light-error text-light-on-error font-mono text-[10px] leading-4 text-center tabular-nums"
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
              className="fixed inset-0 z-50 flex justify-center lg:justify-end bg-light-inverse-surface/50"
              onClick={(event) => event.target === event.currentTarget && close()}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="notifications-title"
                className="flex h-full w-full max-w-md flex-col gap-3 bg-light-surface-container-low p-4 overflow-x-hidden"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 id="notifications-title" className="font-headline text-title-lg text-light-on-surface">
                    Notifications
                  </h2>
                  <button
                    type="button"
                    autoFocus
                    onClick={close}
                    className="font-label text-label-lg text-light-secondary"
                  >
                    Done
                  </button>
                </div>
                <ul className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <Row key={item.id} item={item} onOpen={() => openItem(item)} onClear={() => clear([item.id])} />
                    ))}
                  </AnimatePresence>
                  {items.length === 0 && (
                    <li className="py-10 text-center font-body text-body-md text-light-on-surface-variant">
                      No notifications
                    </li>
                  )}
                </ul>
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={() => clear(items.map((item) => item.id))}
                    aria-label="Clear all notifications"
                    title="Clear all"
                    className="self-center mb-[env(safe-area-inset-bottom)] inline-flex items-center justify-center w-12 h-12 shrink-0 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface shadow-lg"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
