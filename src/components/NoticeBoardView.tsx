import { AnimatePresence } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearch } from '@tanstack/react-router';
import { BellPlus, Check, Megaphone, Pencil, Search, Trash2, X } from 'lucide-react';
import { AppShell } from './AppShell';
import { useOpenItem } from '@/lib/use-open-item';
import { ReportButton } from './ReportButton';
import { useLongPress } from '@/lib/use-long-press';
import { EmptyState } from './EmptyState';
import { ConfirmDialog } from './ConfirmDialog';
import { useScholar } from './ScholarProvider';
import {
  NoticeCategory,
  NoticeItem,
  SubjectCode,
} from '@/lib/scholar-data';
import { dateKey } from '@/lib/dates';
import { radarItems } from '@/lib/radar';

type NoticeFilter = 'all' | NoticeCategory;

const DEFAULT_BODY = 'Shared bulletin posted to the Fall ’26 cohort notice board.';

export function NoticeBoardView() {
  const {
    subjects,
    notices,
    addNotice,
    canEditNotice,
    isAdmin,
    reportContent,
    updateNotice,
    deleteNotice,
    pinNoticeToCalendar,
    toggleNoticeRsvp,
    openSearch,
    semester,
  } = useScholar();

  const [pendingDelete, setPendingDelete] = useState<NoticeItem | null>(null);
  const [reporting, setReporting] = useState<NoticeItem | null>(null);
  const longPress = useLongPress();
  const [filter, setFilter] = useState<NoticeFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  // Set while an existing notice is being edited, instead of a new one posted.
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Modal form state
  const [newCategory, setNewCategory] = useState<NoticeCategory>('exam');
  const [pickedSubject, setNewSubject] = useState<SubjectCode>('');
  // An edited notice keeps its subject, even one that has since left the timetable.
  const subjectChoices = [...subjects.map((s) => s.code), ...(subjects.length ? [] : ['General'])];
  const newSubject = pickedSubject || subjectChoices[0]!;
  if (!subjectChoices.includes(newSubject)) subjectChoices.push(newSubject);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newDate, setNewDate] = useState('');

  const { item: openId } = useSearch({ from: '/_authenticated/notice-board' });
  // The notice opened from search stays outlined for a moment.
  const [highlightId, setHighlightId] = useState<string | null>(null);
  useEffect(() => {
    if (!highlightId) return;
    const id = setTimeout(() => setHighlightId(null), 2400);
    return () => clearTimeout(id);
  }, [highlightId]);
  const showFromSearch = useCallback((notice: { id: string }) => {
    setFilter('all');
    setHighlightId(notice.id);
  }, []);
  useOpenItem(openId, notices, showFromSearch);

  const visibleNotices = useMemo(() => {
    if (filter === 'all') return notices;
    return notices.filter((n) => n.category === filter);
  }, [notices, filter]);

  const radar = radarItems(notices, dateKey(new Date()));

  const tabs: { key: NoticeFilter; label: string }[] = [
    { key: 'all', label: 'All Notices' },
    { key: 'exam', label: 'Exams' },
    { key: 'deadline', label: 'Deadlines' },
    { key: 'dept', label: 'Departmental' },
  ];

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
  };

  const openNewNotice = () => {
    setEditingId(null);
    setNewTitle('');
    setNewBody('');
    setNewDate('');
    setModalOpen(true);
  };

  const openEditNotice = (notice: NoticeItem) => {
    setEditingId(notice.id);
    setNewCategory(notice.category);
    setNewSubject(notice.subject);
    setNewTitle(notice.title);
    // Posts that carry the stock filler text show an empty box to edit.
    setNewBody(notice.body === DEFAULT_BODY ? '' : notice.body);
    setNewDate(notice.calendarDate ?? '');
    setModalOpen(true);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || saving) return;
    const fields = {
      category: newCategory,
      subject: newSubject,
      title: newTitle.trim(),
      date: newDate || undefined,
      body: newBody.trim() || DEFAULT_BODY,
    };
    if (editingId) {
      setSaving(true);
      const ok = await updateNotice(editingId, fields);
      setSaving(false);
      if (!ok) return;
    } else {
      addNotice(fields);
    }
    setNewTitle('');
    setNewBody('');
    setNewDate('');
    closeModal();
  };

  return (
    <AppShell activeNav="notice-board">
      {/* Page Header & Unified Search */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-light-outline-variant pb-6">
        <div className="flex flex-col gap-1 shrink-0">
          <p className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">
            Academic Bulletins
          </p>
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Notice Board</h1>
          <button
            type="button"
            onClick={openNewNotice}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 transition-opacity duration-100 whitespace-nowrap shrink-0"
          >
            <BellPlus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="font-label text-label-lg">Post notice</span>
          </button>
          </div>
        </div>

        {/* Unified Search Bar (Ctrl + K) */}
        <button
          type="button"
          onClick={openSearch}
          aria-label="Search everything (Ctrl + K)"
          className="hidden lg:flex flex-1 max-w-md w-full items-center justify-between gap-3 px-3.5 py-2.5 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-secondary text-left transition-[color,border-color,box-shadow,transform] duration-150 group hover:shadow-sm focus-visible:border-light-secondary focus-visible:shadow-sm active:scale-[0.985] motion-reduce:transition-none motion-reduce:transform-none"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Search
              className="w-[18px] h-[18px] text-light-secondary shrink-0 transition-transform duration-150 group-hover:scale-110 group-active:scale-90 motion-reduce:transform-none"
              aria-hidden="true"
            />
            <span className="font-body text-body-md text-light-on-surface-variant truncate">
              Search notes, subjects, notices, calendar...
            </span>
          </div>
          <kbd className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant group-hover:text-light-secondary whitespace-nowrap">
            Ctrl + K
          </kbd>
        </button>
      </header>

      {/* Filter Tabs */}
      {notices.length > 0 && (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-outline-variant pb-3">
        <div
          role="tablist"
          aria-label="Notice categories"
          className="flex items-center gap-5 overflow-x-auto"
        >
          {tabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`pb-2 border-b-2 whitespace-nowrap shrink-0 transition-colors duration-100 ${
                  active
                    ? 'border-light-secondary text-light-secondary'
                    : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span className="font-label text-label-md">{tab.label}</span>
              </button>
            );
          })}
        </div>
        <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
          {visibleNotices.length} active{' '}
          {visibleNotices.length === 1 ? 'bulletin' : 'bulletins'}
        </span>
      </div>

      )}

      {/* Main 2-Column Notice Feed + Exam Countdown Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Notice Cards */}
        <section
          aria-label="Posted notices"
          className={`${notices.length ? 'lg:col-span-8' : 'lg:col-span-12'} flex flex-col gap-4`}
        >
          {notices.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="No notices yet"
              body="Exam dates, deadlines and department updates posted by you or your classmates will appear here."
              action={{ label: 'Post notice', icon: BellPlus, onClick: openNewNotice }}
            />
          ) : visibleNotices.length === 0 ? (
            <EmptyState
              icon={Megaphone}
              title="Nothing in this category"
              body="There are notices under other categories."
              action={{ label: 'Show all notices', onClick: () => setFilter('all') }}
            />
          ) : null}
          {visibleNotices.map((notice) => {
            const catBadgeClass =
              notice.category === 'exam'
                ? 'bg-light-error-container text-light-on-error-container'
                : notice.category === 'dept'
                  ? 'bg-icy-blue text-light-on-tertiary-container'
                  : 'bg-pale-sky text-light-on-secondary-container';
            const subjBadgeClass =
              notice.category === 'exam'
                ? 'bg-pale-sky text-light-on-secondary-container'
                : 'bg-light-surface-container text-light-on-surface-variant';

            return (
              <article
                key={notice.id}
                data-item-id={notice.id}
                {...longPress(
                  notice.authorId && !isAdmin && !canEditNotice(notice)
                    ? () => setReporting(notice)
                    : null
                )}
                className={`pointer-coarse:select-none [-webkit-touch-callout:none] bg-light-surface-container-lowest border rounded p-6 flex flex-col gap-4 ${
                  highlightId === notice.id
                    ? 'border-light-secondary ring-2 ring-light-secondary/50'
                    : 'border-light-outline-variant'
                }`}
              >
                <header className="flex items-start justify-between gap-4">
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-mono text-label-sm px-2 py-0.5 rounded-sm ${catBadgeClass}`}
                      >
                        {notice.categoryLabel}
                      </span>
                      <span
                        className={`font-mono text-label-sm px-2 py-0.5 rounded-sm ${subjBadgeClass}`}
                      >
                        {notice.subject}
                      </span>
                    </div>
                    <h2 className="font-headline text-title-lg text-light-on-surface mt-1">
                      {notice.title}
                    </h2>
                  </div>
                  <span
                    className={`font-mono text-label-sm shrink-0 tabular-nums whitespace-nowrap ${
                      notice.isUrgent
                        ? 'text-light-error'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {notice.dateLabel}
                  </span>
                </header>

                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {notice.body}
                </p>

                <footer className="flex items-center justify-between gap-4 pt-3 border-t border-light-outline-variant flex-wrap">
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    {notice.postedBy}
                  </span>
                  <div className="flex items-center gap-2 flex-wrap">
                    {canEditNotice(notice) && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEditNotice(notice)}
                          aria-label={`Edit ${notice.title}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-label-md font-label text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(notice)}
                          aria-label={`Delete ${notice.title}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-label-md font-label text-light-error hover:bg-light-error-container whitespace-nowrap transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      </>
                    )}
                    {notice.authorId && !canEditNotice(notice) && (
                      isAdmin ? (
                        <button
                          type="button"
                          onClick={() => setPendingDelete(notice)}
                          aria-label={`Delete ${notice.title}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant text-label-md font-label text-light-error hover:bg-light-error-container whitespace-nowrap"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Delete
                        </button>
                      ) : (
                        <ReportButton onClick={() => setReporting(notice)} />
                      )
                    )}
                    {notice.actionType === 'exam' && (
                      <>
                        <Link
                          to="/subject-notes" search={{ subject: notice.subject }}
                          className="px-3 py-1.5 rounded border border-light-outline-variant text-label-md font-label text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
                        >
                          Study notes
                        </Link>
                        <button
                          type="button"
                          onClick={() => pinNoticeToCalendar(notice.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-secondary text-light-on-secondary text-label-md font-label hover:opacity-90 whitespace-nowrap"
                        >
                          {notice.pinnedToCalendar && (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {notice.pinnedToCalendar
                              ? 'Pinned'
                              : 'Pin to calendar'}
                          </span>
                        </button>
                      </>
                    )}

                    {notice.actionType === 'pin' && notice.calendarDate && (
                      <button
                        type="button"
                        onClick={() => pinNoticeToCalendar(notice.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-label-md font-label whitespace-nowrap transition-colors ${
                          notice.pinnedToCalendar
                            ? 'bg-pale-sky text-light-on-secondary-container border border-light-outline-variant'
                            : 'border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                        }`}
                      >
                        {notice.pinnedToCalendar && (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {notice.pinnedToCalendar
                            ? 'Pinned to calendar'
                            : 'Pin to calendar'}
                        </span>
                      </button>
                    )}

                    {notice.actionType === 'rsvp' && (
                      <button
                        type="button"
                        onClick={() => toggleNoticeRsvp(notice.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-label-md font-label whitespace-nowrap transition-colors ${
                          notice.rsvpSaved
                            ? 'bg-icy-blue text-light-on-tertiary-container border border-light-outline-variant'
                            : 'border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                        }`}
                      >
                        {notice.rsvpSaved && (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {notice.rsvpSaved ? 'Seat saved' : 'Save seat'}
                        </span>
                      </button>
                    )}

                    {notice.actionType === 'upload' && (
                      <Link
                        to="/subject-notes" search={{ subject: notice.subject }}
                        className="px-3 py-1.5 rounded border border-light-outline-variant text-label-md font-label text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
                      >
                        Upload draft
                      </Link>
                    )}
                  </div>
                </footer>
              </article>
            );
          })}
        </section>

        {/* Right: Exam & Deadline Countdown Rail */}
        {notices.length > 0 && (
        <aside
          aria-label="Upcoming exam and deadline countdown"
          className="lg:col-span-4 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-5"
        >
          <div className="border-b border-light-outline-variant pb-4">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Exam &amp; deadline radar
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Sorted chronologically from today.
            </p>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {radar.length === 0 && (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No upcoming exams or deadlines. Add a date to an exam or deadline notice to see it here.
              </p>
            )}
            {radar.map((item) => {
              const chipClass =
                item.tone === 'error'
                  ? 'bg-light-error-container text-light-on-error-container'
                  : item.tone === 'icy-blue'
                    ? 'bg-icy-blue text-light-on-tertiary-container'
                    : item.tone === 'pale-sky'
                      ? 'bg-pale-sky text-light-on-secondary-container'
                      : 'bg-light-surface-container text-light-on-surface-variant';
              return (
                <div
                  key={item.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-title text-title-md text-light-on-surface truncate">
                      {item.title}
                    </div>
                    <div className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                      {item.meta}
                    </div>
                  </div>
                  <span
                    className={`font-mono text-label-sm px-2 py-0.5 rounded-sm shrink-0 tabular-nums whitespace-nowrap ${chipClass}`}
                  >
                    {item.countdown}
                  </span>
                </div>
              );
            })}
          </div>
        </aside>
        )}
      </div>

      {/* Post Notice Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-light-inverse-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notice-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) closeModal();
          }}
        >
          <form
            onSubmit={handlePublish}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded w-full max-w-md p-6 flex flex-col gap-5 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <h2
                id="notice-modal-title"
                className="font-headline text-title-lg text-light-on-surface"
              >
                {editingId ? 'Edit notice' : 'Post notice or deadline'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    Category
                  </span>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as NoticeCategory)
                    }
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none"
                  >
                    <option value="exam">Exam Details</option>
                    <option value="deadline">Assignment Deadline</option>
                    <option value="dept">Departmental</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-on-surface">
                    Subject
                  </span>
                  <select
                    value={newSubject}
                    onChange={(e) =>
                      setNewSubject(e.target.value as SubjectCode)
                    }
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none"
                  >
                    {subjectChoices.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Title
                </span>
                <input
                  type="text"
                  required
                  value={newTitle}
                  maxLength={200}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., CS1101 Office Hours Extended"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Date (optional, lets people pin it to their calendar)
                </span>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  Details
                </span>
                <textarea
                  rows={3}
                  maxLength={2000}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Location, due time, or exam instructions..."
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none"
                />
              </label>
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-lg font-label text-light-on-surface hover:bg-light-surface-container-low"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary text-label-lg font-label hover:opacity-90 disabled:opacity-50"
              >
                {editingId ? (saving ? 'Saving…' : 'Save changes') : 'Publish notice'}
              </button>
            </div>
          </form>
        </div>
      )}
      <AnimatePresence>
        {pendingDelete && (
          <ConfirmDialog
            title="Delete notice?"
            message={`${pendingDelete.title} will be removed for everyone.`}
            confirmLabel="Delete notice"
            onConfirm={() => {
              if (pendingDelete) void deleteNotice(pendingDelete.id);
              setPendingDelete(null);
            }}
            onCancel={() => setPendingDelete(null)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {reporting && (
          <ConfirmDialog
            title="Report to admin?"
            message={`${reporting.title} will be sent to the admin to review.`}
            confirmLabel="Report"
            onConfirm={() => {
              if (reporting) void reportContent('notice', reporting.id);
              setReporting(null);
            }}
            onCancel={() => setReporting(null)}
          />
        )}
      </AnimatePresence>
    </AppShell>
  );
}
