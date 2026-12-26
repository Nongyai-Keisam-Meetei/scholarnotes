import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import {
  Download,
  ExternalLink,
  FileUp,
  FolderOpen,
  Search,
  X,
} from 'lucide-react';
import { AppShell } from './AppShell';
import { AttendanceButton } from './AttendanceButton';
import { ImageViewerModal } from './ImageViewerModal';
import { useScholar } from './ScholarProvider';
import { SubjectIcon } from './SubjectIcon';
import { UploadMaterialModal } from './UploadMaterialModal';
import {
  RecentFile,
  ResourceItem,
  SubjectCode,
  SubjectIconName,
  triggerFileDownload,
} from '@/lib/scholar-data';
import { normalizeCode } from '@/lib/weekly-schedule';
import { downloadSharedZip, getSharedFile, isImageSet, openInDrive } from '@/lib/drive-client';
import { isImageFile, isPdfFile } from '@/lib/drive-files';
import { openedLabel, resolveRecent } from '@/lib/recent-files';

interface TrackerRow {
  code: string;
  name: string;
  attended: number;
  total: number;
  icon: SubjectIconName | null;
  /** The subject-notes page for this row, when there is one. */
  link: SubjectCode | null;
  tone: 'pale-sky' | 'icy-blue';
  bar: string;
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

  // Each recent entry next to the library note it opens. Entries whose note was deleted are left out.
  const recentRows = useMemo(
    () =>
      recentFiles.flatMap((file) => {
        const item = resolveRecent(file, resources);
        return item ? [{ file, item }] : [];
      }),
    [recentFiles, resources]
  );

  // The attendance tracker follows the weekly timetable once the student has one; before that it
  // shows the starter subjects.
  const TRACKER_BARS = ['bg-light-secondary', 'bg-accent', 'bg-icy-blue'];
  const trackerRows: TrackerRow[] = attendanceTracker
    ? attendanceTracker.map((course, index) => ({
        code: course.code,
        name: course.name,
        attended: course.attended,
        total: course.total,
        icon: null,
        link: subjects.find((s) => normalizeCode(s.code) === course.code)?.code ?? null,
        tone: index % 2 === 0 ? 'pale-sky' : 'icy-blue',
        bar: TRACKER_BARS[index % TRACKER_BARS.length]!,
      }))
    : subjects.map((sub) => ({
        code: sub.code,
        name: sub.name,
        attended: sub.attended,
        total: sub.total,
        icon: sub.icon,
        link: sub.code,
        tone: sub.tone === 'icy-blue' ? 'icy-blue' : 'pale-sky',
        bar:
          sub.barColor === 'accent'
            ? 'bg-accent'
            : sub.barColor === 'wisteria'
              ? 'bg-wisteria-blue'
              : 'bg-light-secondary',
      }));
  const breakdownRows = attendanceTracker
    ? trackerRows
    : trackerRows.filter((row) => ['MA1102', 'EE1101', 'EC1102', 'ES1101'].includes(row.code));

  const scrollToAnalytics = () => {
    const el = document.getElementById('analytics-section');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpen = (file: RecentFile, item: ResourceItem) => {
    recordRecentFile(item);
    if (item.driveFileId && isImageFile(item.fileName)) {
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

  const handleDownload = (file: RecentFile) => {
    const item = resolveRecent(file, resources);
    if (item) recordRecentFile(item);
    if (item && isImageSet(item)) {
      showToast(`Preparing ${item.images?.length ?? 0} images as a zip...`);
      downloadSharedZip(item).catch((error) => {
        console.error(error);
        showToast("Couldn't build the zip. Some images may have been deleted.");
      });
    } else if (item?.driveFileId) {
      showToast(`Downloading ${item.fileName}...`);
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
    <AppShell activeNav="dashboard" onAttendanceClick={scrollToAnalytics}>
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
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Log attendance directly as you arrive in class.
              </p>
            </div>
            <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {schedule.length} sessions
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
            {schedule.map((session) => (
              <div
                key={session.id}
                className="py-3 first:pt-0 last:pb-0 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3"
              >
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`font-mono text-label-sm px-1.5 py-0.5 rounded-sm shrink-0 ${
                        session.attended
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                      }`}
                    >
                      {session.subjectCode}
                    </span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums truncate">
                      {session.timeRange}
                    </span>
                  </div>
                  {session.title !== session.subjectCode && (
                    <h3 className="font-title text-title-md text-light-on-surface truncate">
                      {session.title}
                    </h3>
                  )}
                  {(session.location || session.instructor) && (
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {[session.location, session.instructor].filter(Boolean).join(' · ')}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-center gap-1">
                  {session.notHeld ? (
                    <span className="inline-flex items-center justify-center w-[8.5rem] px-2 py-1.5 rounded-sm border border-dashed border-light-outline-variant font-label text-label-md text-light-on-surface-variant whitespace-nowrap">
                      No class
                    </span>
                  ) : (
                    <AttendanceButton
                      attended={session.attended}
                      onToggle={() => toggleAttendance(session.id)}
                    />
                  )}
                  {/* Only timetable classes can be marked, and it is rarely needed: a small text link. */}
                  {session.id.includes('|') && (
                    <button
                      type="button"
                      onClick={() => toggleClassNotHeld(session.id)}
                      aria-label={
                        session.notHeld
                          ? `Undo: ${session.subjectCode} did happen today`
                          : `${session.subjectCode} class did not happen today`
                      }
                      className="px-1 py-0.5 font-body text-[0.6875rem] leading-tight text-light-on-surface-variant opacity-75 hover:opacity-100 underline underline-offset-2 whitespace-nowrap"
                    >
                      {session.notHeld ? 'Undo' : "Class didn't happen"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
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
                    View
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(file)}
                    aria-label={`Download ${item.title}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Compact Class-Wise Attendance Cards */}
      <section aria-label="Class-wise attendance" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-md text-light-on-surface">
            Class-wise attendance
          </h2>
          <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
            {trackerRows.length} courses · 80% min
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
          {trackerRows.map((row) => {
            const pct = row.total ? Math.round((row.attended / row.total) * 100) : 0;
            const below = row.total > 0 && pct < 80;
            const chipClass = below
              ? 'bg-light-error-container text-light-on-error-container'
              : row.tone === 'icy-blue'
                ? 'bg-icy-blue text-light-on-tertiary-container'
                : 'bg-pale-sky text-light-on-secondary-container';
            const barClass = below ? 'bg-light-error' : row.bar;
            const cardClass =
              'bg-light-surface-container-lowest border border-light-outline-variant rounded p-3 flex flex-col justify-between gap-2 h-full transition-colors duration-100';
            const body = (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-label-sm px-1.5 py-0.5 rounded-sm ${chipClass}`}
                  >
                    {row.icon && <SubjectIcon name={row.icon} className="w-3.5 h-3.5" />}
                    {row.code}
                  </span>
                  <span
                    className={`font-mono text-title-md tabular-nums ${
                      below ? 'text-light-error' : 'text-light-secondary'
                    }`}
                  >
                    {pct}%
                  </span>
                </div>
                <h3 className="font-title text-label-md text-light-on-surface truncate">
                  {row.name}
                </h3>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1 rounded-sm bg-light-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-sm transition-all duration-200 ${barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums shrink-0">
                    {row.attended}/{row.total}
                  </span>
                </div>
              </>
            );
            return row.link ? (
              <Link
                key={row.code}
                to="/subject-notes"
                search={{ subject: row.link }}
                className={`${cardClass} hover:border-light-secondary`}
              >
                {body}
              </Link>
            ) : (
              <div key={row.code} className={cardClass}>
                {body}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom: Full-Width Attendance Breakdown */}
      <section
        id="analytics-section"
        aria-label="Attendance breakdown"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-light-outline-variant pb-4">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Attendance breakdown
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Minimum 80% required per subject.
            </p>
          </div>
          <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
            This term
          </span>
        </div>

        {breakdownRows.length === 0 ? (
          <p className="font-body text-body-md text-light-on-surface-variant">
            Add your weekly schedule in your{' '}
            <Link to="/profile" className="text-light-secondary hover:underline">
              profile
            </Link>{' '}
            and your attendance will be tracked here.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
            {breakdownRows.map((row) => {
              const pct = row.total ? Math.round((row.attended / row.total) * 100) : 0;
              const below = row.total > 0 && pct < 80;
              return (
                <div key={row.code} className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex items-center justify-between text-body-sm gap-2">
                    <span className="font-label text-label-md text-light-on-surface truncate">
                      {row.code} · {row.name}
                    </span>
                    <span
                      className={`font-mono text-label-sm tabular-nums shrink-0 ${
                        below ? 'text-light-error' : 'text-light-secondary'
                      }`}
                    >
                      {pct}% ({row.attended}/{row.total})
                      {below ? ' · Below 80%' : ''}
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-sm bg-light-surface-container overflow-hidden">
                    <div
                      className={`h-full rounded-sm transition-all duration-200 ${below ? 'bg-light-error' : row.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Upload Modal */}
      <UploadMaterialModal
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
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded w-full max-w-xl p-6 flex flex-col gap-4 shadow-lg">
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
              {previewFile.hasFullPdf ? (
                <Link
                  to="/pdf-viewer"
                  onClick={() => setPreviewFile(null)}
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:underline"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>Open full PDF viewer</span>
                </Link>
              ) : (
                <Link
                  to="/subject-notes" search={{ subject: previewFile.subject }}
                  onClick={() => setPreviewFile(null)}
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-light-secondary hover:underline"
                >
                  <span>Open in {previewFile.subject} library</span>
                </Link>
              )}
              <div className="flex items-center gap-3">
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
                  className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary text-label-lg font-label hover:opacity-90"
                >
                  Download PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
