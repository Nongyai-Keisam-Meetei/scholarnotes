import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from '@tanstack/react-router';
import {
  BookOpen,
  Calendar,
  FileText,
  Megaphone,
  Search,
} from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { SubjectIcon } from './SubjectIcon';

type Scope = 'all' | 'notes' | 'subjects' | 'notices' | 'calendar';

interface SearchEntry {
  id: string;
  scope: Exclude<Scope, 'all'>;
  title: string;
  subtitle: string;
  badge: string;
  badgeClass: string;
  to: '/pdf-viewer' | '/subject-notes' | '/notice-board' | '/calendar';
  subject?: string;
  icon: React.ReactNode;
}

export function UnifiedSearchModal() {
  const {
    searchOpen,
    closeSearch,
    resources,
    subjects,
    notices,
    calendarEvents,
    getSubjectFileCount,
  } = useScholar();

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<Scope>('all');
  const inputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [searchOpen]);

  const handleClose = () => {
    setQuery('');
    setScope('all');
    closeSearch();
  };

  const entries = useMemo<SearchEntry[]>(() => {
    const noteEntries: SearchEntry[] = resources.map((r) => ({
      id: `s-${r.id}`,
      scope: 'notes',
      title: r.title,
      subtitle: r.hasFullPdf
        ? `${r.subject} · Class Notes · Demo PDF Viewer`
        : r.meta,
      badge: r.category === 'books' ? 'Book' : r.category === 'misc' ? r.badgeLabel : 'PDF',
      badgeClass:
        r.category === 'books'
          ? 'bg-icy-blue text-light-on-tertiary-container'
          : r.category === 'misc'
            ? 'bg-light-surface-container text-light-on-surface-variant'
            : 'bg-pale-sky text-light-on-secondary-container',
      ...(r.hasFullPdf
        ? { to: '/pdf-viewer' as const }
        : { to: '/subject-notes' as const, subject: r.subject }),
      icon:
        r.category === 'books' ? (
          <BookOpen className="w-[18px] h-[18px] text-light-secondary shrink-0" aria-hidden="true" />
        ) : (
          <FileText className="w-[18px] h-[18px] text-light-secondary shrink-0" aria-hidden="true" />
        ),
    }));

    const subjectEntries: SearchEntry[] = subjects.map((s) => {
      const pct = Math.round((s.attended / s.total) * 100);
      return {
        id: `s-sub-${s.code}`,
        scope: 'subjects',
        title: `${s.name} (${s.code})`,
        subtitle: `Subject · ${getSubjectFileCount(s.code)} files · ${pct}% attendance`,
        badge: 'Subject',
        badgeClass: 'bg-light-surface-container text-light-on-surface-variant',
        to: '/subject-notes',
        subject: s.code,
        icon: (
          <SubjectIcon
            name={s.icon}
            className="w-[18px] h-[18px] text-light-secondary shrink-0"
          />
        ),
      };
    });

    const noticeEntries: SearchEntry[] = notices.map((n) => ({
      id: `s-${n.id}`,
      scope: 'notices',
      title: n.title,
      subtitle: `Notice Board · ${n.dateLabel}`,
      badge: n.category === 'exam' ? 'Exam' : n.category === 'deadline' ? 'Due' : 'Notice',
      badgeClass:
        n.category === 'exam'
          ? 'bg-light-error-container text-light-on-error-container'
          : 'bg-pale-sky text-light-on-secondary-container',
      to: '/notice-board',
      icon: (
        <Megaphone
          className={`w-[18px] h-[18px] shrink-0 ${
            n.category === 'exam' ? 'text-light-error' : 'text-light-secondary'
          }`}
          aria-hidden="true"
        />
      ),
    }));

    const calEntries: SearchEntry[] = calendarEvents
      .filter((ev) => ev.type !== 'session')
      .map((ev) => ({
        id: `s-${ev.id}`,
        scope: 'calendar',
        title: ev.detail,
        subtitle: `Calendar · ${ev.title}`,
        badge:
          ev.type === 'holiday' ? 'Holiday' : ev.type === 'exam' ? 'Exam' : ev.type === 'deadline' ? 'Due' : 'Event',
        badgeClass:
          ev.type === 'exam'
            ? 'bg-light-error-container text-light-on-error-container'
            : ev.type === 'activity'
              ? 'bg-icy-blue text-light-on-tertiary-container'
              : 'bg-pale-sky text-light-on-secondary-container',
        to: '/calendar',
        icon: (
          <Calendar className="w-[18px] h-[18px] text-light-secondary shrink-0" aria-hidden="true" />
        ),
      }));

    return [...noteEntries, ...subjectEntries, ...noticeEntries, ...calEntries];
  }, [resources, subjects, notices, calendarEvents, getSubjectFileCount]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((item) => {
      const scopeMatch = scope === 'all' || item.scope === scope;
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q);
      return scopeMatch && textMatch;
    });
  }, [entries, query, scope]);

  if (!searchOpen) return null;

  const scopeTabs: { key: Scope; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'notes', label: 'Notes & PDFs' },
    { key: 'subjects', label: 'Subjects' },
    { key: 'notices', label: 'Notices' },
    { key: 'calendar', label: 'Calendar' },
  ];

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      className="fixed inset-0 z-50 bg-light-inverse-surface/50 flex items-start justify-center p-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unified-search-label"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: -16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded w-full max-w-2xl overflow-hidden flex flex-col shadow-lg"
      >
        <div className="relative flex items-center gap-3 px-4 py-3 border-b border-light-outline-variant">
          <motion.span
            initial={reduceMotion ? false : { scale: 0.4, opacity: 0, rotate: -25 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.08 }}
            className="inline-flex shrink-0"
          >
            <Search className="w-5 h-5 text-light-secondary" aria-hidden="true" />
          </motion.span>
          <motion.span
            aria-hidden="true"
            initial={reduceMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.35, delay: 0.1, ease: 'easeOut' }}
            style={{ originX: 0 }}
            className="absolute left-0 right-0 -bottom-px h-0.5 bg-light-secondary"
          />
          <label id="unified-search-label" htmlFor="unified-search-input" className="sr-only">
            Search everything in Scholar Notes
          </label>
          <input
            ref={inputRef}
            id="unified-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, PDFs, subjects, notices, deadlines..."
            className="flex-1 bg-transparent border-0 p-0 text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
          />
          <button
            type="button"
            onClick={handleClose}
            className="px-2 py-0.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap shrink-0"
          >
            Esc
          </button>
        </div>

        {/* Scope Filters */}
        <div className="flex items-center gap-2 px-4 py-2.5 bg-light-surface-container-low border-b border-light-outline-variant overflow-x-auto">
          {scopeTabs.map((tab) => {
            const active = scope === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setScope(tab.key)}
                className={`px-2.5 py-1 rounded-sm font-label text-label-md whitespace-nowrap shrink-0 transition-colors duration-100 ${
                  active
                    ? 'bg-light-secondary text-light-on-secondary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Results */}
        {filtered.length > 0 ? (
          <div className="divide-y divide-light-outline-variant max-h-96 overflow-y-auto">
            {filtered.slice(0, 14).map((item) => (
              <Link
                key={item.id}
                to={item.to}
                search={item.subject ? { subject: item.subject } : {}}
                onClick={closeSearch}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-light-surface-container-low transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.icon}
                  <div className="min-w-0">
                    <div className="font-title text-title-md text-light-on-surface truncate">
                      {item.title}
                    </div>
                    <div className="font-mono text-label-sm text-light-on-surface-variant truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <span
                  className={`font-mono text-label-sm px-2 py-0.5 rounded-sm shrink-0 ${item.badgeClass}`}
                >
                  {item.badge}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <div className="px-4 py-8 text-center font-body text-body-md text-light-on-surface-variant">
            No matching notes, subjects, notices, or calendar items found.
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
