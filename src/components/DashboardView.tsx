import { growFromTap } from '@/lib/grow-from-tap';
import { resourceKind } from '@/lib/library-filters';
import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Link } from '@tanstack/react-router';
import {
  Download,
  FileUp,
  FolderOpen,
  Search,
  X,
} from 'lucide-react';
import { NotificationBell } from './NotificationBell';
import { AppShell } from './AppShell';
import { AttendanceButton } from './AttendanceButton';
import { AttendanceChart } from './AttendanceChart';
import { ConfirmDialog } from './ConfirmDialog';
import { ImageViewerModal } from './ImageViewerModal';
import { useScholar } from './ScholarProvider';
import { LazyUploadModal } from './LazyUploadModal';
import {
  RecentFile,
  ResourceItem,
  triggerFileDownload,
  ScheduleSession,
} from '@/lib/scholar-data';
import { hasStarted, nextSession } from '@/lib/next-class';
import { formatTime } from '@/lib/dates';
import { mergeBreaks } from '@/lib/merge-breaks';
import { playFeedbackSound } from '@/lib/feedback-sound';
import { useLongPress } from '@/lib/use-long-press';
import { codesIn, normalizeCode, MIN_ATTENDANCE } from '@/lib/weekly-schedule';
import { openSavedPdf, savePdf, useSavedPdfs } from '@/lib/saved-pdfs';
import { downloadSharedZip, getSharedFile, isImageSet, openInDrive } from '@/lib/drive-client';
import { isImageFile, isPdfFile } from '@/lib/drive-files';
import { openedLabel, resolveRecent } from '@/lib/recent-files';

/** A phone card's start and end time, without AM or PM: the class day is unambiguous. */
function PhoneTime({ range, className = '' }: { range: string; className?: string }) {
  const [start, end] = range.replace(/ [AP]M/g, '').split(' – ');
  return (
    <span className={`sm:hidden flex flex-col font-body text-body-sm tabular-nums whitespace-nowrap ${className}`}>
      <span className="text-light-on-surface">{start}</span>
      <span className="text-light-on-surface-variant opacity-60">{end}</span>
    </span>
  );
}

export function DashboardView() {
  const {
    subjects,
    schedule,
    weeklyClasses,
    attendanceTracker,
    recentFiles,
    resources,
    recordRecentFile,
    toggleAttendance,
    toggleClassNotHeld,
    openSearch,
    showToast,
    firstName,
  } = useScholar();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<RecentFile | null>(null);
  const [viewingImage, setViewingImage] = useState<ResourceItem | null>(null);

  // The clock, checked twice a minute so the highlight moves on as classes end.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const upcoming = nextSession(schedule, now);
  const daySchedule = mergeBreaks(schedule);
  const longPress = useLongPress();
  // The change waiting for a yes.
  const [asking, setAsking] = useState<{ session: ScheduleSession; change: 'unmark' | 'noClass' | 'undo' } | null>(
    null
  );

  const confirmChange = () => {
    if (!asking) return;
    if (asking.change === 'unmark') {
      playFeedbackSound('off');
      toggleAttendance(asking.session.id);
    } else {
      toggleClassNotHeld(asking.session.id);
    }
    setAsking(null);
  };

  // Each recent entry next to the library note it opens. Entries whose note was deleted are left out.
  const recentRows = useMemo(
    () =>
      recentFiles.flatMap((file) => {
        const item = resolveRecent(file, resources);
        return item ? [{ file, item }] : [];
      }),
    [recentFiles, resources]
  );

  // One row per course in the weekly timetable.
  const trackerRows = (attendanceTracker ?? []).map((course) => ({
    code: course.code,
    name: course.name,
    attended: course.attended,
    total: course.total,
    link: subjects.some((s) => s.code === course.code) ? course.code : null,
  }));

  const handleOpen = (file: RecentFile, item: ResourceItem) => {
    recordRecentFile(item);
    if (item.externalUrl) {
      window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
    } else if (item.driveFileId && isImageFile(item.fileName)) {
      setViewingImage(item);
    } else if (item.driveFileId && isPdfFile(item.fileName)) {
      showToast(`Opening ${item.fileName}...`);
      openInDrive(item).catch((error) => {
        console.error(error);
        showToast("Couldn't open that file in Google Drive.");
      });
    } else {
      setPreviewFile(file);
    }
  };

  const savedPdfs = useSavedPdfs();

  const handleDownload = (file: RecentFile) => {
    const item = resolveRecent(file, resources);
    if (item) recordRecentFile(item);
    if (item && isImageSet(item)) {
      downloadSharedZip(item).catch((error) => {
        console.error(error);
        showToast("Couldn't build the zip. Some images may have been deleted.");
      });
    } else if (item?.driveFileId && isPdfFile(item.fileName)) {
      const done = savedPdfs.has(item.driveFileId)
        ? openSavedPdf(item.driveFileId, showToast)
        : savePdf(item, showToast);
      done.catch((error) => {
        console.error(error);
        showToast("Couldn't get that file. Please try again.");
      });
    } else if (item?.driveFileId) {
      getSharedFile(item, 'download').catch((error) => {
        console.error(error);
        showToast("Couldn't get that file. It may have been deleted.");
      });
    } else {
      triggerFileDownload(
        file.fileName,
        `${file.title}\n${file.previewMeta}\n\n${file.previewBody}\n\nExported from Scholar Notes (Fall '26)`
      );
      showToast(`Downloading ${file.fileName}...`);
    }
  };

  return (
    <AppShell activeNav="dashboard">
      {/* Page Header & Unified Search */}
      <header className="flex flex-row items-end lg:flex-col lg:items-stretch xl:flex-row xl:items-center justify-between gap-3 lg:gap-4 border-b border-light-outline-variant pb-6">
        <div className="flex flex-col gap-1 min-w-0 lg:shrink-0">
          <p className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider truncate">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
          <h1 className="font-headline text-headline-lg text-light-on-surface truncate">
            Hi, {firstName}
          </h1>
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

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Phones have the bell in the top bar. */}
          <NotificationBell className="max-lg:hidden w-10 h-10" />
          <Link
            to="/subject-notes"
            aria-label="Browse library"
            className="inline-flex items-center justify-center gap-2 px-2.5 min-[480px]:px-4 py-2 rounded bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-100 whitespace-nowrap shrink-0"
          >
            {/* Very narrow phones show the icon only so the buttons fit beside the greeting. */}
            <FolderOpen className="w-[18px] h-[18px] min-[480px]:hidden" aria-hidden="true" />
            <span className="font-label text-label-lg hidden min-[480px]:inline">Browse library</span>
          </Link>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            aria-label="Upload notes"
            className="inline-flex items-center justify-center gap-2 px-2.5 min-[480px]:px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 transition-opacity duration-100 whitespace-nowrap shrink-0"
          >
            <FileUp className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="font-label text-label-lg hidden min-[480px]:inline">Upload notes</span>
          </button>
        </div>
      </header>

      {/* Top: Today's Schedule (Left) + Recently Opened Files (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Today's Schedule */}
        <section
          aria-label="Today's class schedule"
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 sm:p-6 flex flex-col gap-4 sm:gap-5 h-full"
        >
          <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant pb-3 sm:pb-4">
            <div className="min-w-0">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Today&apos;s schedule
              </h2>
              <p className="hidden sm:block font-body text-body-sm text-light-on-surface-variant">
                Log attendance directly as you arrive in class.
              </p>
            </div>
            <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
              <span className="hidden sm:inline">{schedule.filter((s) => !s.isBreak).length} sessions</span>
              <span className="sm:hidden">
                {schedule.filter((s) => !s.isBreak && s.attended).length}/{schedule.filter((s) => !s.isBreak && !s.notHeld).length} attended
              </span>
            </span>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {schedule.length === 0 && (
              <p className="py-2 font-body text-body-md text-light-on-surface-variant">
                {weeklyClasses.length > 0 ? (
                  'No classes today. Enjoy the free time!'
                ) : (
                  <>
                    You haven&apos;t added a weekly schedule yet.{' '}
                    <Link to="/profile" className="text-light-secondary hover:underline">
                      Add it in your profile
                    </Link>{' '}
                    and today&apos;s classes will show up here.
                  </>
                )}
              </p>
            )}
            {daySchedule.map((session) => {
              // A break keeps its place in the day, quietly, with nothing to mark.
              if (session.isBreak) {
                return (
                  <div
                    key={session.id}
                    className="py-2.5 px-2 -mx-2 grid grid-cols-[3rem_minmax(0,1fr)] sm:grid-cols-1 items-center gap-x-3 font-body text-body-sm text-light-on-surface-variant opacity-60"
                  >
                    <PhoneTime range={session.timeRange} />
                    <span className="min-w-0 truncate">
                      <span className="hidden sm:inline font-mono text-label-sm tabular-nums">{session.timeRange} · </span>
                      {session.subjectCode} · {codesIn(session.subjectCode).length ? 'Not enrolled' : 'Break'}
                    </span>
                  </div>
                );
              }
              // Only timetable classes can be marked as not held.
              const fromTimetable = session.id.includes('|');
              const isNext = upcoming?.session.id === session.id;
              const done = session.attended || session.notHeld;
              return (
              <div
                key={session.id}
                aria-current={isNext ? 'true' : undefined}
                {...longPress(
                  fromTimetable
                    ? () => setAsking({ session, change: session.notHeld ? 'undo' : 'noClass' })
                    : null
                )}
                className={`py-3 px-2 -mx-2 grid grid-cols-[3rem_minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 pointer-coarse:select-none [-webkit-touch-callout:none] ${
                  isNext ? 'rounded bg-light-secondary-container/40 ring-1 ring-inset ring-light-secondary' : ''
                }`}
              >
                {/* Phones: the times get their own column, so they line up down the list. */}
                <PhoneTime range={session.timeRange} className={done ? 'opacity-50' : ''} />

                <div className={`flex flex-col gap-0.5 min-w-0 ${done ? 'opacity-50' : ''}`}>
                  <div className="hidden sm:flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                    <span
                      className={`font-mono text-label-sm px-1.5 py-0.5 rounded-sm shrink-0 ${
                        session.attended
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {session.subjectCode}
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {session.timeRange}
                    </span>
                    {isNext && (
                      <span className="font-mono text-label-sm px-1.5 py-0.5 rounded-sm bg-light-secondary text-light-on-secondary whitespace-nowrap">
                        {upcoming.ongoing ? 'Now' : 'Next'}
                      </span>
                    )}
                  </div>
                  {/* On phones the name leads, with the code and room on one quiet line below. */}
                  <h3
                    className={`font-title text-title-md text-light-on-surface line-clamp-2 ${
                      session.title === session.subjectCode ? 'sm:hidden' : ''
                    }`}
                  >
                    {session.title}
                  </h3>
                  <p className="sm:hidden flex items-center gap-1.5 min-w-0 font-body text-body-sm text-light-on-surface-variant">
                    {isNext && (
                      <span className="shrink-0 font-mono text-label-sm px-1.5 rounded-sm bg-light-secondary text-light-on-secondary">
                        {upcoming.ongoing ? 'Now' : 'Next'}
                      </span>
                    )}
                    <span className="truncate">
                      {[session.title === session.subjectCode ? '' : session.subjectCode, session.location]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </p>
                  {(session.location || session.instructor) && (
                    <p className="hidden sm:block font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                      {[session.location, session.instructor].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-center gap-1">
                  {session.notHeld ? (
                    <span className="inline-flex items-center justify-center w-11 sm:w-[8.5rem] sm:px-2 sm:py-1.5 text-center sm:rounded-sm sm:border sm:border-dashed border-light-outline-variant font-label text-label-sm sm:text-label-md text-light-on-surface-variant whitespace-nowrap">
                      No class
                    </span>
                  ) : (
                    <AttendanceButton
                      attended={session.attended}
                      opensAt={hasStarted(session.id, session.time, now) ? undefined : formatTime(session.time)}
                      onToggle={() => toggleAttendance(session.id)}
                      onUnmarkRequest={() => setAsking({ session, change: 'unmark' })}
                    />
                  )}
                  {/* Phones hold the card instead; the button stays there for screen readers. */}
                  {fromTimetable && (
                    <button
                      type="button"
                      onClick={() =>
                        // Removing a mark that was made is worth a second look.
                        session.attended
                          ? setAsking({ session, change: 'noClass' })
                          : toggleClassNotHeld(session.id)
                      }
                      aria-label={
                        session.notHeld
                          ? `Undo: ${session.subjectCode} did happen today`
                          : `${session.subjectCode} class did not happen today`
                      }
                      className="max-sm:sr-only px-1 py-0.5 font-body text-[0.6875rem] leading-tight text-light-on-surface-variant opacity-75 hover:opacity-100 underline underline-offset-2 whitespace-nowrap"
                    >
                      {session.notHeld ? 'Undo' : "Class didn't happen"}
                    </button>
                  )}
                </div>
              </div>
              );
            })}
          </div>
          {schedule.some((s) => !s.isBreak && s.id.includes('|')) && (
            <p className="sm:hidden font-body text-body-sm text-light-on-surface-variant text-center">
              Touch and hold a class if it didn&apos;t happen.
            </p>
          )}
        </section>

        {/* Right: Recently Opened Files (Compact List) */}
        <section
          aria-label="Recently opened files"
          className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-5 h-full"
        >
          <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
            <div className="min-w-0">
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Recently opened files
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Quick access to your latest study documents.
              </p>
            </div>
            <Link
              to="/subject-notes"
              className="font-label text-label-md text-light-secondary hover:underline whitespace-nowrap shrink-0 pt-0.5"
            >
              View all
            </Link>
          </div>

          <div className="flex flex-col divide-y divide-light-outline-variant flex-1">
            {recentRows.length === 0 && (
              <p className="font-body text-body-sm text-light-on-surface-variant py-2">
                Nothing opened yet. Files you view or download in the library show up here.
              </p>
            )}
            {recentRows.map(({ file, item }) => (
              <div
                key={file.id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="flex flex-col gap-1 min-w-0">
                  <h3 className="font-title text-title-md text-light-on-surface truncate">
                    {item.title}
                  </h3>
                  <p className="font-mono text-label-sm text-light-on-surface-variant tabular-nums truncate">
                    {item.subject} · {item.badgeLabel} · {openedLabel(file)}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpen(file, item)}
                    className="px-2.5 py-1 rounded border border-light-outline-variant text-label-md font-label text-light-on-surface hover:bg-light-surface-container transition-colors whitespace-nowrap"
                  >
                    {!item.externalUrl ? 'View' : resourceKind(item) === 'youtube' ? 'Watch video' : 'Learn'}
                  </button>
                  {!item.externalUrl && <button
                    type="button"
                    onClick={() => handleDownload(file)}
                    aria-label={`${savedPdfs.has(item.driveFileId ?? '') ? 'Open saved copy of' : 'Download'} ${item.title}`}
                    title={savedPdfs.has(item.driveFileId ?? '') ? 'Open saved PDF' : 'Download'}
                    className={`${isPdfFile(item.fileName) ? 'max-lg:hidden' : ''} inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors`}
                  >
                    {savedPdfs.has(item.driveFileId ?? '') ? (
                      <FolderOpen className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Download className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Class-wise attendance chart */}
      <section aria-label="Class-wise attendance" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-md text-light-on-surface">
            Class-wise attendance
          </h2>
          <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
            {trackerRows.length} courses · {MIN_ATTENDANCE}% min
          </span>
        </div>
        {trackerRows.length > 0 && <AttendanceChart rows={trackerRows} />}
      </section>

      <AnimatePresence>
        {asking && (
          <ConfirmDialog
            title={
              asking.change === 'unmark'
                ? 'Unmark attendance?'
                : asking.change === 'noClass'
                  ? "Class didn't happen?"
                  : 'Class did happen?'
            }
            message={
              asking.change === 'unmark'
                ? `${asking.session.subjectCode} (${asking.session.timeRange}) will no longer count as attended.`
                : asking.change === 'noClass'
                  ? `${asking.session.subjectCode} (${asking.session.timeRange}) won't count towards your attendance today.${asking.session.attended ? ' Your attended mark will be removed.' : ''}`
                  : `${asking.session.subjectCode} (${asking.session.timeRange}) will count towards your attendance again.`
            }
            confirmLabel={
              asking.change === 'unmark' ? 'Unmark' : asking.change === 'noClass' ? 'No class' : 'Undo'
            }
            onConfirm={confirmChange}
            onCancel={() => setAsking(null)}
          />
        )}
      </AnimatePresence>

      {/* Upload Modal */}
      <LazyUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        heading="Upload class material"
      />

      {/* Quick Preview Modal */}
      <ImageViewerModal item={viewingImage} onClose={() => setViewingImage(null)} />

      {previewFile && (
        <div
          className="fixed inset-0 z-50 bg-light-inverse-surface/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewFile(null);
          }}
        >
          <div ref={growFromTap} className="bg-light-surface-container-lowest border border-light-outline-variant rounded w-full max-w-xl p-6 flex flex-col gap-4 shadow-lg">
            <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-3">
              <div>
                <h2
                  id="preview-modal-title"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  {previewFile.title}
                </h2>
                <p className="font-mono text-label-sm text-light-on-surface-variant mt-0.5">
                  {previewFile.previewMeta}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                aria-label="Close preview"
                className="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface shrink-0"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-5 font-body text-body-md text-light-on-surface leading-relaxed">
              <p className="mb-2 font-semibold">Summary Excerpt</p>
              <p className="text-light-on-surface-variant">
                {previewFile.previewBody}
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <Link
                to="/subject-notes" search={{ subject: previewFile.subject }}
                onClick={() => setPreviewFile(null)}
                className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:underline"
              >
                <span>Open in {previewFile.subject} library</span>
              </Link>              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-label-lg font-label text-light-on-surface hover:bg-light-surface-container-low"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleDownload(previewFile);
                    setPreviewFile(null);
                  }}
                  className={`px-4 py-2 rounded bg-light-secondary text-light-on-secondary text-label-lg font-label hover:opacity-90 ${
                    isPdfFile(previewFile.fileName) ? 'max-lg:hidden' : ''
                  }`}
                >
                  {savedPdfs.has(resolveRecent(previewFile, resources)?.driveFileId ?? '')
                    ? 'Open saved PDF'
                    : 'Download PDF'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
