import { growFromTap } from '@/lib/grow-from-tap';
import { ACADEMIC_PREFIX } from '@/lib/academic-calendar';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CalendarClock,
  CalendarPlus,
  Info,
  ChevronLeft,
  ChevronRight,
  FileWarning,
  FlaskConical,
  GraduationCap,
  Trash2,
  X,
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { AppShell } from './AppShell';
import { ConfirmDialog } from './ConfirmDialog';
import { classesInWeek } from '@/lib/weekly-schedule';
import { useScholar } from './ScholarProvider';
import { Dropdown } from './Dropdown';
import { dateKey, daysOf, eventEnd, formatDayTitle, monthGrid, parseKey } from '@/lib/dates';
import type { CalendarEvent } from '@/lib/scholar-data';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const ACTIVITY_TYPE_GROUPS = [
  {
    options: [
      { value: 'deadline', label: 'Assignment Deadline' },
      { value: 'activity', label: 'Campus Activity / Study Group' },
      { value: 'exam', label: 'Exam Reminder' },
    ],
  },
];

/** One scheduled item of a day, with a delete button for events the person added themselves. */
function EventRow({ ev, onDelete }: { ev: CalendarEvent; onDelete: (ev: CalendarEvent) => void }) {
  return (
    <div className="p-3 rounded border border-light-outline-variant bg-light-surface-container-low flex items-start justify-between gap-2">
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className="font-mono text-label-sm text-light-secondary uppercase">{ev.type}</span>
        <span className="font-label text-label-md text-light-on-surface break-words">{ev.detail}</span>
      </div>
      {!ev.id.startsWith(ACADEMIC_PREFIX) && (
        <button
          type="button"
          aria-label={`Delete ${ev.detail}`}
          onClick={() => onDelete(ev)}
          className="shrink-0 inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error transition-colors"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function CalendarView() {
  const {
    subjects,
    calendarEvents,
    checklist,
    addCalendarActivity,
    deleteCalendarEvent,
    toggleChecklistItem,
    displayName,
    weeklyClasses, courses,
  } = useScholar();

  const today = dateKey(new Date());
  const [selectedDay, setSelectedDay] = useState(today);
  const [view, setView] = useState(() => {
    const now = new Date();
    // `dir` is the way the month last moved, so the grid slides the matching way.
    return { year: now.getFullYear(), month: now.getMonth(), dir: 1 };
  });
  const reduceMotion = useReducedMotion();
  const monthKey = `${view.year}-${view.month}`;
  const shiftMonth = (delta: number) =>
    setView(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth(), dir: delta };
    });
  const showDay = (key: string) => {
    const d = parseKey(key);
    setSelectedDay(key);
    setView((prev) => ({
      year: d.getFullYear(),
      month: d.getMonth(),
      dir: (d.getFullYear() - prev.year) * 12 + d.getMonth() - prev.month < 0 ? -1 : 1,
    }));
  };
  const [modalOpen, setModalOpen] = useState(false);
  // On phones the day's details open in a pop-up card instead of a panel at the bottom of the page.
  const [dayPopupOpen, setDayPopupOpen] = useState(false);
  useEffect(() => {
    if (!dayPopupOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDayPopupOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dayPopupOpen]);

  // Add Activity form state
  const [activityType, setActivityType] = useState<
    'deadline' | 'activity' | 'exam'
  >('deadline');
  const [activityTitle, setActivityTitle] = useState('');
  const [activityDate, setActivityDate] = useState(today);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, typeof calendarEvents>();
    for (const ev of calendarEvents) {
      for (const key of daysOf(ev)) {
        const list = map.get(key) || [];
        list.push(ev);
        map.set(key, list);
      }
    }
    return map;
  }, [calendarEvents]);

  const selectedEvents = eventsByDay.get(selectedDay) || [];
  const selectedDayTitle = formatDayTitle(selectedDay);
  const selectedDaySummary =
    selectedEvents.length > 0
      ? selectedEvents.map((e) => e.detail).join(' · ')
      : 'No scheduled exams or deadlines. Open for self-study.';

  const upcoming = calendarEvents.filter((e) => eventEnd(e) >= today);
  const deadlineCount = upcoming.filter((e) => e.type === 'deadline').length;
  const examCount = upcoming.filter((e) => e.type === 'exam').length;
  const activityCount = upcoming.filter((e) => e.type === 'activity').length;

  const [pendingDelete, setPendingDelete] = useState<CalendarEvent | null>(null);
  const handleDeleteEvent = (ev: CalendarEvent) => setPendingDelete(ev);
  const weekClasses = classesInWeek(weeklyClasses, courses, new Date());

  // Small square tiles for phones; the full cards below show from the sm breakpoint up.
  const compactTiles = [
    { label: 'Classes this week', value: weekClasses, Icon: GraduationCap, tone: 'text-light-secondary' },
    { label: 'Deadlines ahead', value: deadlineCount, Icon: CalendarClock, tone: 'text-light-secondary' },
    { label: 'Exams', value: examCount, Icon: FileWarning, tone: 'text-light-error' },
    { label: 'Activities & labs', value: activityCount, Icon: FlaskConical, tone: 'text-light-tertiary' },
  ];

  const handleSaveActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityTitle.trim() || !activityDate) return;
    addCalendarActivity({
      type: activityType,
      title: activityTitle.trim(),
      date: activityDate,
    });
    showDay(activityDate);
    setActivityTitle('');
    setModalOpen(false);
  };

  // The desktop form in the day breakdown always adds to the selected day.
  const handleAddToSelectedDay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityTitle.trim()) return;
    addCalendarActivity({ type: activityType, title: activityTitle.trim(), date: selectedDay });
    setActivityTitle('');
  };

  // Which summary tile is showing its name; it hides again on its own.
  const [tip, setTip] = useState<string | null>(null);
  useEffect(() => {
    if (!tip) return;
    const id = setTimeout(() => setTip(null), 2000);
    return () => clearTimeout(id);
  }, [tip]);

  return (
    <AppShell activeNav="calendar">
      {/* `contents` keeps the page layout; the class sets everything here in regular weight. */}
      <div className="calendar-regular contents">
      <h1 className="sr-only max-lg:hidden">Calendar</h1>
      {/* Page header for phones and tablets; desktop starts with the summary cards */}
      <header className="lg:hidden flex flex-col gap-4 border-b border-light-outline-variant pb-6">
        <div className="flex flex-col gap-1 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Calendar</h1>
          <button
            type="button"
            onClick={() => {
              setActivityDate(selectedDay);
              setModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 transition-opacity duration-100 whitespace-nowrap shrink-0"
          >
            <CalendarPlus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="font-label text-label-lg">Add activity</span>
          </button>
          </div>
        </div>

      </header>

      {/* Per-User Summary Strip: small squares on phones */}
      <section aria-label="User calendar summary" className="flex gap-3 sm:hidden">
        {compactTiles.map(({ label, value, Icon, tone }, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setTip((open) => (open === label ? null : label))}
            aria-label={`${label}: ${value}`}
            className="relative flex-1 h-16 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest flex flex-col items-center justify-center gap-1"
          >
            <Icon className={`w-5 h-5 ${tone}`} aria-hidden="true" />
            <span className={`font-mono text-title-md leading-none tabular-nums ${tone}`}>{value}</span>
            {tip === label && (
              <span
                role="tooltip"
                className={`absolute top-full mt-1.5 z-20 whitespace-nowrap rounded-md bg-light-inverse-surface px-2.5 py-1 font-label text-label-md text-light-inverse-on-surface shadow-lg ${
                  i === 0 ? 'left-0' : i === compactTiles.length - 1 ? 'right-0' : 'left-1/2 -translate-x-1/2'
                }`}
              >
                {label}
              </span>
            )}
          </button>
        ))}
      </section>

      {/* Per-User Summary Strip */}
      <section
        aria-label="User calendar summary"
        className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch"
      >
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2 h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Classes this week
            </span>
            <span className="font-mono text-headline-md text-light-secondary tabular-nums">
              {weekClasses}
            </span>
          </div>
          <p className="font-mono text-label-sm text-light-on-surface-variant">
            {subjects.length} subjects in your timetable
          </p>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2 h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Deadlines ahead
            </span>
            <span className="font-mono text-headline-md text-light-secondary tabular-nums">
              {deadlineCount}
            </span>
          </div>
          <p className="font-mono text-label-sm text-light-on-surface-variant">
            From your calendar
          </p>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2 h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Exams
            </span>
            <span className="font-mono text-headline-md text-light-error tabular-nums">
              {examCount}
            </span>
          </div>
          <p className="font-mono text-label-sm text-light-on-surface-variant">
            From your calendar
          </p>
        </article>
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-2 h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Activities &amp; labs
            </span>
            <span className="font-mono text-headline-md text-light-tertiary tabular-nums">
              {activityCount}
            </span>
          </div>
          <p className="font-mono text-label-sm text-light-on-surface-variant">
            From your calendar
          </p>
        </article>
      </section>

      {/* Main Calendar Grid + Day Summary Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Monthly Calendar */}
        <section
          aria-label="Monthly calendar"
          className="lg:col-span-8 bg-light-surface-container-lowest border border-light-outline-variant rounded p-3 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="relative min-w-0 flex-1 overflow-hidden py-1 font-headline text-title-lg sm:text-headline-md text-light-on-surface">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={monthKey}
                    className="block w-full truncate"
                    initial={{ opacity: 0, y: reduceMotion ? 0 : -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                  >
                    {new Date(view.year, view.month, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                  </motion.span>
                </AnimatePresence>
              </h2>
              <Popover>
                <PopoverTrigger
                  aria-label="What the colours mean"
                  className="inline-flex h-10 w-8 shrink-0 items-center justify-center rounded text-light-on-surface-variant opacity-70 transition-opacity hover:opacity-100 data-[state=open]:opacity-100 sm:h-8"
                >
                  <Info className="h-4 w-4" aria-hidden="true" />
                </PopoverTrigger>
                <PopoverContent align="end" className="flex w-40 flex-col gap-2 border-light-outline-variant bg-light-surface-container-lowest p-3">
                  {[['bg-dot-deadline', 'Deadline'], ['bg-dot-exam', 'Exam'], ['bg-dot-activity', 'Activity'], ['bg-dot-holiday', 'Holiday']].map(([dot, name]) => (
                    <span key={name} className="inline-flex items-center gap-2 font-mono text-label-sm text-light-on-surface-variant">
                      <span className={`h-2 w-2 rounded-full ${dot}`} /> {name}
                    </span>
                  ))}
                </PopoverContent>
              </Popover>
              <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                {[
                  { label: <ChevronLeft className="w-[18px] h-[18px]" aria-hidden="true" />, aria: 'Previous month', onClick: () => shiftMonth(-1) },
                  { label: 'Today', aria: 'Go to today', onClick: () => showDay(today) },
                  { label: <ChevronRight className="w-[18px] h-[18px]" aria-hidden="true" />, aria: 'Next month', onClick: () => shiftMonth(1) },
                ].map((b) => (
                  <motion.button
                    key={b.aria}
                    type="button"
                    data-haptic
                    whileTap={{ scale: reduceMotion ? 1 : 0.86 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    aria-label={b.aria}
                    onClick={b.onClick}
                    className="inline-flex items-center justify-center min-w-10 h-10 sm:min-w-8 sm:h-8 px-2 rounded border border-light-outline-variant font-label text-label-md text-light-on-surface select-none touch-manipulation [@media(hover:hover)]:hover:bg-light-surface-container-low active:bg-light-secondary-container active:border-light-secondary transition-colors duration-300 active:duration-0"
                  >
                    {b.label}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>


          {/* 7-Day Grid */}
          <div className="border-t border-l border-light-outline-variant rounded-sm">
            <div>
              <div className="grid grid-cols-7 bg-light-surface-container-low border-b border-light-outline-variant">
                {WEEKDAYS.map((day) => (
                  <div
                    key={day}
                    className="py-2 text-center font-mono text-label-sm text-light-on-surface-variant border-r border-light-outline-variant"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="relative overflow-hidden">
                <AnimatePresence initial={false} mode="popLayout" custom={view.dir}>
                  <motion.div
                    key={monthKey}
                    custom={view.dir}
                    variants={{
                      enter: (dir: number) => ({ opacity: 0, x: reduceMotion ? 0 : `${Math.sign(dir) * 15}%` }),
                      center: { opacity: 1, x: 0 },
                      exit: (dir: number) => ({ opacity: 0, x: reduceMotion ? 0 : `${Math.sign(dir) * -15}%` }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="grid w-full grid-cols-7 auto-rows-[3.75rem] sm:auto-rows-[7rem]"
                  >
                {monthGrid(view.year, view.month).map(({ key, day, inMonth }) => {
                  if (!inMonth)
                    return (
                      <div
                        key={key}
                        className="min-w-0 overflow-hidden p-1 sm:p-2 border-r border-b border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant font-display text-title-md text-center tabular-nums"
                      >
                        {day}
                      </div>
                    );
                  const isToday = key === today;
                  const isSelected = key === selectedDay;
                  const dayEvents = eventsByDay.get(key) || [];

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSelectedDay(key);
                        setDayPopupOpen(true);
                      }}
                      className={`min-w-0 overflow-hidden p-1 sm:p-2 border-r border-b border-light-outline-variant text-left flex flex-col gap-1 transition-colors duration-100 ${
                        isToday
                          ? 'bg-pale-sky'
                          : isSelected
                            ? 'bg-light-surface-container'
                            : 'hover:bg-light-surface-container-low'
                      }`}
                    >
                      <span
                        className={`font-display text-title-md text-center tabular-nums ${
                          isToday
                            ? 'text-light-secondary'
                            : isSelected
                              ? 'text-light-secondary'
                              : 'text-light-on-surface'
                        }`}
                      >
                        {day}
                        {isToday && <span className="hidden sm:inline font-mono text-label-sm"> · Today</span>}
                      </span>
                      <span className="flex w-full items-center justify-center gap-1 sm:flex-col sm:items-stretch sm:justify-start">
                      {dayEvents.slice(0, 2).map((ev) => {
                        const chipClass =
                          ev.type === 'holiday'
                            ? ev.optional
                              ? 'border border-light-outline-variant sm:text-light-on-surface-variant'
                              : 'bg-dot-holiday sm:bg-success sm:text-white'
                            : ev.type === 'session'
                            ? 'bg-light-secondary sm:text-light-on-secondary'
                            : ev.type === 'exam'
                              ? 'bg-dot-exam sm:bg-light-error-container sm:text-light-on-error-container'
                              : ev.type === 'activity'
                                ? 'bg-dot-activity sm:bg-icy-blue sm:text-light-on-tertiary-container'
                                : 'bg-dot-deadline sm:bg-pale-sky sm:text-light-on-secondary-container';
                        return (
                          <span
                            key={ev.id}
                            title={ev.chipLabel}
                            className={`h-1.5 w-1.5 shrink-0 rounded-full overflow-hidden text-transparent sm:h-auto sm:w-full sm:rounded-sm sm:px-1.5 sm:py-0.5 sm:truncate sm:font-mono sm:text-label-sm ${chipClass}`}
                          >
                            {ev.chipLabel}
                          </span>
                        );
                      })}
                      </span>
                      {dayEvents.length > 2 && (
                        <span className="text-center font-mono text-[10px] text-light-on-surface-variant">
                          +{dayEvents.length - 2}<span className="hidden sm:inline"> more</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Selected Day & Activity Manager */}
        <aside
          aria-label="Selected day summary"
          className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-5"
        >
          <div className="hidden lg:flex border-b border-light-outline-variant pb-4 flex-col gap-1">
            <span className="font-mono text-label-sm text-light-secondary">
              Day Breakdown
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              {selectedDayTitle}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {selectedDaySummary}
            </p>
          </div>

          {selectedEvents.length > 0 && (
            <div className="hidden lg:flex flex-col gap-2">
              <h3 className="font-label text-label-md text-light-on-surface">
                Scheduled items
              </h3>
              {selectedEvents.map((ev) => (
                <EventRow key={ev.id} ev={ev} onDelete={handleDeleteEvent} />
              ))}
            </div>
          )}

          <form
            onSubmit={handleAddToSelectedDay}
            aria-label={`Add activity on ${selectedDayTitle}`}
            className="hidden lg:flex flex-col gap-3 p-3 rounded border border-light-outline-variant bg-light-surface"
          >
            <h3 className="font-label text-label-md text-light-on-surface">Add activity</h3>
            <Dropdown
              label="Type"
              value={activityType}
              onChange={(next) => setActivityType(next as 'deadline' | 'activity' | 'exam')}
              groups={ACTIVITY_TYPE_GROUPS}
            />
            <input
              type="text"
              required
              aria-label="Title"
              value={activityTitle}
              onChange={(e) => setActivityTitle(e.target.value)}
              placeholder="e.g., MA1101 Problem Set 6"
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90"
            >
              <CalendarPlus className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="font-label text-label-lg">Save to calendar</span>
            </button>
          </form>

          <div className="flex flex-col gap-3">
            <h3 className="font-label text-label-md text-light-on-surface">
              Activities &amp; deadlines checklist
            </h3>
            {checklist.map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-3 p-3 rounded border border-light-outline-variant bg-light-surface cursor-pointer hover:bg-light-surface-container-low transition-colors"
              >
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => toggleChecklistItem(item.id)}
                  className="mt-0.5 rounded-sm border-light-outline text-light-primary focus:ring-0"
                />
                <div className="min-w-0">
                  <div
                    className={`font-label text-label-md ${
                      item.completed
                        ? 'line-through text-light-on-surface-variant'
                        : 'text-light-on-surface'
                    }`}
                  >
                    {item.title}
                  </div>
                  <div className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                    {item.meta}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </aside>
      </div>

      {/* Day details pop-up (phones and tablets) */}
      {dayPopupOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-light-inverse-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="day-popup-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDayPopupOpen(false);
          }}
        >
          <motion.div ref={growFromTap}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-sm max-h-[80dvh] overflow-y-auto overscroll-contain bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4 shadow-lg"
          >
            <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-3">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="font-mono text-label-sm text-light-secondary">Day Breakdown</span>
                <h2 id="day-popup-title" className="font-headline text-title-lg text-light-on-surface">
                  {selectedDayTitle}
                </h2>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setDayPopupOpen(false)}
                aria-label="Close day details"
                className="shrink-0 w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low transition-colors"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            {selectedEvents.length > 0 ? (
              <div className="flex flex-col gap-2">
                {selectedEvents.map((ev) => (
                  <EventRow key={ev.id} ev={ev} onDelete={handleDeleteEvent} />
                ))}
              </div>
            ) : (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {selectedDaySummary}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                setDayPopupOpen(false);
                setActivityDate(selectedDay);
                setModalOpen(true);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 active:scale-[0.98] transition-[opacity,transform] duration-100"
            >
              <CalendarPlus className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="font-label text-label-lg">Add activity on this day</span>
            </button>
          </motion.div>
        </div>
      )}

      {/* Add Activity Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-inverse-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="activity-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <form ref={growFromTap}
            onSubmit={handleSaveActivity}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded w-full max-w-md p-6 flex flex-col gap-5 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <h2
                id="activity-modal-title"
                className="font-headline text-title-lg text-light-on-surface"
              >
                Add activity or deadline
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Type
                </span>
                <Dropdown
                  label="Type"
                  value={activityType}
                  onChange={(next) => setActivityType(next as 'deadline' | 'activity' | 'exam')}
                  groups={ACTIVITY_TYPE_GROUPS}
                />
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Title
                </span>
                <input
                  type="text"
                  required
                  value={activityTitle}
                  onChange={(e) => setActivityTitle(e.target.value)}
                  placeholder="e.g., MA1101 Problem Set 6"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Date
                </span>
                <input
                  type="date"
                  required
                  value={activityDate}
                  onChange={(e) => setActivityDate(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none"
                />
              </label>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg font-label text-light-on-surface hover:bg-light-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary text-label-lg font-label hover:opacity-90"
              >
                Save to calendar
              </button>
            </div>
          </form>
        </div>
      )}
      <AnimatePresence>
        {pendingDelete && (
          <ConfirmDialog
            title="Remove this event?"
            message={`"${pendingDelete.detail}" will be removed from your calendar.`}
            confirmLabel="Remove"
            onConfirm={() => {
              deleteCalendarEvent(pendingDelete.id);
              setPendingDelete(null);
            }}
            onCancel={() => setPendingDelete(null)}
          />
        )}
      </AnimatePresence>
      </div>
    </AppShell>
  );
}
