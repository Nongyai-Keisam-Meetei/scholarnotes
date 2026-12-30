import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

import { Link, useSearch } from '@tanstack/react-router';
import {
  Download,
  FileArchive,
  ExternalLink,
  Eye,
  FileUp,
  SlidersHorizontal,
  Pencil,
  Search,
  Trash2,
  FolderOpen,
  BookOpen,
  SearchX,
  Pin,
} from 'lucide-react';
import { AppShell } from './AppShell';
import { useOpenItem } from '@/lib/use-open-item';
import { ReportButton } from './ReportButton';
import { useLongPress } from '@/lib/use-long-press';
import { ConfirmDialog } from './ConfirmDialog';
import { useScholar } from './ScholarProvider';
import { SubjectIcon } from './SubjectIcon';
import {
  downloadSharedZip,
  getSharedFile, openInDrive,
  imagesOf,
  isImageSet,
} from '@/lib/drive-client';
import { isImageFile, isPdfFile } from '@/lib/drive-files';
import { FileTypeLogo } from './FileTypeLogo';
import { ImagePreview, firstImageOf } from './ImagePreview';
import { ImageViewerModal } from './ImageViewerModal';
import { EmptyState } from './EmptyState';
import { RenameNoteModal } from './RenameNoteModal';
import { LazyUploadModal } from './LazyUploadModal';
import { Dropdown } from './Dropdown';
import { openSavedPdf, savePdf, useSavedPdfs } from '@/lib/saved-pdfs';
import { ResourceItem, SubjectCode, triggerFileDownload } from '@/lib/scholar-data';
import {
  DATE_FILTER_OPTIONS,
  FILE_TYPE_OPTIONS,
  filterResources,
  formatUploadedDate,
  resourceKind,
  type CategoryFilter,
  type DateFilter,
  type FileTypeFilter,
  type SubjectFilter,
} from '@/lib/library-filters';


// Card actions: they gain a shadow on hover, press down on click and show a keyboard focus ring.
const actionBase =
  'group/action relative z-10 inline-flex items-center justify-center gap-1.5 rounded border font-label text-label-md whitespace-nowrap cursor-pointer select-none transition-[color,background-color,border-color,box-shadow,transform] duration-150 hover:shadow-sm active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary/40 motion-reduce:transition-none motion-reduce:transform-none';
const actionText = `${actionBase} px-3 py-1`;
const actionIcon = `${actionBase} w-8 h-8 shrink-0`;
const actionQuiet =
  'border-light-outline-variant text-light-on-surface hover:border-light-secondary hover:bg-light-secondary-container hover:text-light-secondary';
const actionPrimary =
  'border-light-secondary bg-light-secondary text-light-on-secondary hover:opacity-90';
const iconNudge =
  'w-3.5 h-3.5 transition-transform duration-150 group-hover/action:scale-110 motion-reduce:transform-none';

export function SubjectNotesView() {
  const reduceMotion = useReducedMotion();
  const search = useSearch({ from: '/_authenticated/subject-notes' });
  const {
    subjects,
    preferences,
    updatePreferences,
    resources,
    deleteResource,
    renameResource,
    canDelete,
    isAdmin,
    reportContent,
    getSubjectFileCount,
    recordRecentFile,
    showToast,
  } = useScholar();

  const paramSubject = search.subject ?? null;
  const validParamSubject =
    paramSubject && subjects.some((s) => s.code === paramSubject)
      ? (paramSubject as SubjectCode)
      : null;

  const [prevParam, setPrevParam] = useState<string | null>(paramSubject);
  const [activeSubject, setActiveSubject] = useState<SubjectFilter>(
    validParamSubject || 'all'
  );
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('any');
  const [fileTypeFilter, setFileTypeFilter] = useState<FileTypeFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('res-ma-1');
  const [uploadOpen, setUploadOpen] = useState(false);
  // Phones only: the filters stay folded away until asked for.
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ResourceItem | null>(null);
  const [reporting, setReporting] = useState<ResourceItem | null>(null);
  const longPress = useLongPress();
  const [renaming, setRenaming] = useState<ResourceItem | null>(null);
  const [viewingImage, setViewingImage] = useState<ResourceItem | null>(null);
  // The note that was just uploaded: it animates into the list and stays highlighted briefly.
  const [freshId, setFreshId] = useState<string | null>(null);
  const previewRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!freshId) return;
    const id = setTimeout(() => setFreshId(null), 2400);
    return () => clearTimeout(id);
  }, [freshId]);

  const showFromSearch = useCallback((item: ResourceItem) => {
    // Clear anything that could be hiding it.
    setActiveSubject(item.subject);
    setActiveCategory('all');
    setDateFilter('any');
    setFileTypeFilter('all');
    setQuery('');
    setSelectedId(item.id);
    setFreshId(item.id);
  }, []);
  useOpenItem(search.item, resources, showFromSearch);

  const selectItem = (id: string) => setSelectedId(id);

  // Arriving from a syllabus topic: show its notes by searching for it.
  const [prevTopic, setPrevTopic] = useState<string | null>(null);
  if ((search.topic ?? null) !== prevTopic) {
    setPrevTopic(search.topic ?? null);
    if (search.topic) setQuery(search.topic);
  }

  if (paramSubject !== prevParam) {
    setPrevParam(paramSubject);
    if (validParamSubject) {
      setActiveSubject(validParamSubject);
      setActiveCategory('all');
    }
  }

  const filteredResources = useMemo(
    () =>
      filterResources(
        resources,
        {
          subject: activeSubject,
          category: activeCategory,
          date: dateFilter,
          fileType: fileTypeFilter,
          query,
        },
        Date.now()
      ),
    [resources, activeSubject, activeCategory, dateFilter, fileTypeFilter, query]
  );

  const inSubject = (item: ResourceItem) =>
    activeSubject === 'all' || item.subject === activeSubject;

  // Nothing has been shared here at all, as opposed to the filters hiding it.
  const nothingAdded = !resources.some(inSubject);

  const previewItem = useMemo(() => {
    const exact = resources.find((r) => r.id === selectedId);
    if (exact && inSubject(exact)) return exact;
    return filteredResources[0] || resources.find(inSubject) || null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resources, selectedId, activeSubject, filteredResources]);

  const filtersActive =
    activeCategory !== 'all' ||
    dateFilter !== 'any' ||
    fileTypeFilter !== 'all' ||
    query.trim() !== '';

  const clearFilters = () => {
    setActiveCategory('all');
    setDateFilter('any');
    setFileTypeFilter('all');
    setQuery('');
  };

  const categoryTabs: { key: CategoryFilter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'notes', label: 'Class Notes' },
    { key: 'pyq', label: 'PYQs' },
    { key: 'slides', label: 'Lecture Slides' },
    { key: 'books', label: 'Reference Books' },
    { key: 'misc', label: 'Miscellaneous' },
  ];

  const badgeStyle = (tone: ResourceItem['badgeTone']) => {
    switch (tone) {
      case 'secondary':
        return 'bg-light-secondary-container text-light-on-secondary-container';
      case 'slides':
        return 'bg-light-surface-container text-light-tertiary';
      case 'youtube':
        return 'bg-light-error-container text-light-on-error-container';
      case 'website':
        return 'bg-icy-blue text-light-on-tertiary-container';
      default:
        return 'bg-light-surface-container text-light-on-surface-variant';
    }
  };

  const handleFile = (item: ResourceItem, mode: 'open' | 'download') => {
    if (mode === 'open') showToast(`Opening ${item.fileName}...`);
    // PDFs come straight from Drive, so the browser shows their progress.
    else if (isPdfFile(item.fileName)) showToast(`Downloading ${item.fileName}...`);
    getSharedFile(item, mode).catch((error) => {
      console.error(error);
      showToast("Couldn't get that file. It may have been deleted.");
    });
  };

  // Images open in the in-app viewer and PDFs in Google Drive's viewer. Anything else just shows in the preview pane.
  const handleView = (item: ResourceItem) => {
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
      selectItem(item.id);
    }
  };

  const savedPdfs = useSavedPdfs();
  const isSaved = (item: ResourceItem) =>
    isPdfFile(item.fileName) && !!item.driveFileId && savedPdfs.has(item.driveFileId);

  const handleZip = (item: ResourceItem) => {
    downloadSharedZip(item).catch((error) => {
      console.error(error);
      showToast("Couldn't build the zip. Some images may have been deleted.");
    });
  };

  const handleDownload = (item: ResourceItem) => {
    recordRecentFile(item);
    if (isImageSet(item)) return handleZip(item);
    if (item.driveFileId && isPdfFile(item.fileName)) {
      const done = isSaved(item)
        ? openSavedPdf(item.driveFileId, showToast)
        : savePdf(item, showToast);
      done.catch((error) => {
        console.error(error);
        showToast("Couldn't get that file. Please try again.");
      });
      return;
    }
    if (item.driveFileId) return handleFile(item, 'download');
    const parts = [
      item.title,
      item.previewMeta,
      '',
      item.previewBody,
      item.formula ? `\nFormula:\n${item.formula}` : '',
      item.codeSnippet
        ? `\nCode (${item.codeLanguage || 'Python'}):\n${item.codeSnippet}`
        : '',
      item.externalUrl ? `\nReference URL: ${item.externalUrl}` : '',
      "\nExported from Scholar Notes (Fall '26)",
    ];
    triggerFileDownload(item.fileName, parts.filter(Boolean).join('\n'));
    showToast(`Downloading ${item.fileName}...`);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteResource(pendingDelete.id);
    setPendingDelete(null);
  };

  return (
    <AppShell activeNav="subject-notes">
      {/* Page header; phones use the floating upload button instead */}
      <header className="hidden lg:flex flex-col gap-4 border-b border-light-outline-variant pb-6">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <div className="flex flex-col gap-1 min-w-0">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Subject Notes &amp; PDF Library
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 transition-opacity duration-100 whitespace-nowrap"
            >
              <FileUp className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="font-label text-label-lg">Upload material</span>
            </button>
          </div>
        </div>
      </header>

      <Link
        to="/syllabus"
        search={activeSubject === 'all' ? {} : { subject: activeSubject }}
        className="lg:hidden self-start inline-flex items-center gap-2 py-1 font-label text-label-lg sm:py-0 sm:text-label-md text-light-secondary hover:underline"
      >
        <BookOpen className="w-5 h-5 sm:w-4 sm:h-4" aria-hidden="true" />
        {activeSubject === 'all' ? 'Syllabus' : `${activeSubject} syllabus`}
      </Link>

      {/* Search and filters, above the subject cards */}
      {resources.length > 0 && (
      <section aria-label="Search and filters">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-4 shrink-0">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search notes, slides, PDFs..."
                className="w-full pl-9 pr-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setFiltersOpen((open) => !open)}
              aria-expanded={filtersOpen}
              aria-label={filtersOpen ? 'Hide filters' : 'Show filters'}
              className={`lg:hidden relative shrink-0 inline-flex items-center justify-center w-10 h-10 rounded border ${
                filtersOpen
                  ? 'border-light-secondary bg-light-secondary-container text-light-secondary'
                  : 'border-light-outline-variant text-light-on-surface-variant'
              }`}
            >
              <SlidersHorizontal className="w-[18px] h-[18px]" aria-hidden="true" />
              {/* A dot says a hidden filter is still narrowing the list. */}
              {!filtersOpen &&
                (activeCategory !== 'all' || dateFilter !== 'any' || fileTypeFilter !== 'all') && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-light-secondary" />
                )}
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Material category"
            className={`${filtersOpen ? 'flex' : 'hidden'} lg:flex flex-wrap items-center gap-2`}
          >
            {categoryTabs.map((tab) => {
              const selected = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(tab.key)}
                  className={`px-3 py-1.5 rounded border whitespace-nowrap transition-colors duration-100 ${
                    selected
                      ? 'border-light-secondary bg-light-secondary-container text-light-secondary'
                      : 'border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="font-label text-label-md">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Filters: date and file type */}
          <div
            className={`${filtersOpen ? 'grid' : 'hidden'} lg:grid grid-cols-1 sm:grid-cols-2 gap-3`}
          >
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Date
              </span>
              <Dropdown
                label="Date"
                value={dateFilter}
                onChange={(next) => setDateFilter(next as DateFilter)}
                groups={[{ options: DATE_FILTER_OPTIONS }]}
              />
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-label text-label-md text-light-on-surface-variant">
                File type
              </span>
              <Dropdown
                label="File type"
                value={fileTypeFilter}
                onChange={(next) => setFileTypeFilter(next as FileTypeFilter)}
                groups={[{ options: FILE_TYPE_OPTIONS }]}
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span
              role="status"
              className="font-mono text-label-sm text-light-on-surface-variant tabular-nums"
            >
              {filteredResources.length}{' '}
              {filteredResources.length === 1 ? 'file' : 'files'} found
            </span>
            {filtersActive && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-label text-label-md text-light-secondary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>
      )}

      {/* Subject picker: a swipeable strip on phones, wrapping chips on larger screens */}
      <section aria-label="Subjects" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-title-md text-light-on-surface">Subjects</h2>
          <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
            {subjects.length} courses
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            aria-pressed={activeSubject === 'all'}
            onClick={() => setActiveSubject('all')}
            className={`shrink-0 px-3 py-2 rounded border flex items-center transition-colors duration-100 ${
              activeSubject === 'all'
                ? 'bg-light-secondary-container border-light-secondary'
                : 'bg-light-surface-container-lowest border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            <span className="font-title text-title-md text-light-on-surface whitespace-nowrap">
              All subjects
            </span>
          </button>
          {subjects.map((sub) => {
            const isActive = sub.code === activeSubject;
            const pinned = !preferences.unpinnedSubjects.includes(sub.code);
            const pinLabel = `${pinned ? 'Unpin' : 'Pin'} ${sub.code} ${pinned ? 'from' : 'to'} the side nav`;
            return (
              <div key={sub.code} className="relative flex shrink-0">
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setActiveSubject(sub.code);
                  setActiveCategory('all');
                  setQuery('');
                }}
                className={`text-left pl-2 pr-3 lg:pr-10 py-2 rounded border flex items-center gap-2.5 transition-colors duration-100 ${
                  isActive
                    ? 'bg-light-secondary-container border-light-secondary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-pale-sky/80 text-light-on-secondary-container'
                  }`}
                >
                  <SubjectIcon name={sub.icon} className="w-[18px] h-[18px]" />
                </span>
                <span className="flex flex-col min-w-0">
                  <span
                    className={`font-mono text-label-sm ${
                      isActive ? 'text-light-secondary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {sub.code} · {getSubjectFileCount(sub.code)} files
                  </span>
                  <span className="font-title text-title-md text-light-on-surface whitespace-nowrap">
                    {sub.name}
                  </span>
                </span>
              </button>
              <button
                type="button"
                aria-label={pinLabel}
                title={pinLabel}
                aria-pressed={pinned}
                onClick={() =>
                  updatePreferences({
                    unpinnedSubjects: pinned
                      ? [...preferences.unpinnedSubjects, sub.code]
                      : preferences.unpinnedSubjects.filter((code) => code !== sub.code),
                  })
                }
                className={`hidden lg:inline-flex absolute right-1.5 top-1.5 items-center justify-center w-7 h-7 rounded hover:bg-light-surface-container ${
                  pinned ? 'text-light-secondary' : 'text-light-on-surface-variant'
                }`}
              >
                <Pin className={`w-3.5 h-3.5 ${pinned ? 'fill-current' : ''}`} aria-hidden="true" />
              </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Materials list and document preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Pane 2: Subject Materials List */}
        <section
          aria-label="Subject materials"
          className={`${nothingAdded ? 'lg:col-span-12' : 'lg:col-span-7'} flex flex-col gap-4 min-w-0`}
        >
          {/* Resource Cards */}
          {filteredResources.length > 0 ? (
            <div className="flex flex-col gap-3">
              {filteredResources.map((item) => {
                const isSelected = previewItem?.id === item.id;
                const isMisc = item.category === 'misc';
                const uploaded = formatUploadedDate(item);
                return (
                  <motion.article
                    key={item.id}
                    {...longPress(
                      item.ownerId && !isAdmin && !canDelete(item) ? () => setReporting(item) : null
                    )}
                    data-item-id={item.id}
                    data-fresh={item.id === freshId ? 'true' : undefined}
                    initial={
                      item.id === freshId ? { opacity: 0 } : false
                    }
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.18 }}
                    onClick={(event) => {
                      // The buttons on the card do their own thing; so does dragging to select text.
                      if ((event.target as HTMLElement).closest('[data-card-action]'))
                        return;
                      if (window.getSelection()?.toString()) return;
                      selectItem(item.id);
                    }}
                    className={`group relative pointer-coarse:select-none [-webkit-touch-callout:none] cursor-pointer border rounded p-4 sm:p-5 flex gap-4 has-[[data-card-select]:focus-visible]:ring-2 has-[[data-card-select]:focus-visible]:ring-light-secondary/50 transition-[border-color,box-shadow,background-color] duration-200 hover:shadow-sm ${
                      item.id === freshId
                        ? 'bg-light-surface-container-lowest border-light-secondary ring-3 ring-light-secondary/25'
                        : isSelected
                          ? 'bg-light-secondary-container/30 border-light-secondary'
                          : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-secondary/60 hover:bg-light-surface-container-low'
                    }`}
                  >
                    {/* Logo: PDF, PPT, note, book, link or file; at the side on wider screens, in the footer on phones */}
                    <div className="hidden sm:block shrink-0">
                      <FileTypeLogo kind={resourceKind(item)} />
                    </div>
                    <div className="flex flex-col gap-4 min-w-0 flex-1">
                      <header className="flex items-start justify-between gap-3 min-w-0">
                        <div className="flex flex-col gap-1 min-w-0 flex-1">
                          <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                            {/* A real button so the keyboard can reach it; a click on it bubbles up to the card. */}
                            <button
                              type="button"
                              data-card-select
                              aria-pressed={isSelected}
                              className="text-left cursor-pointer focus-visible:outline-none"
                            >
                              <span className="line-clamp-2">{item.title}</span>
                            </button>
                          </h3>
                          <p className="font-mono text-body-sm text-light-on-surface-variant truncate">
                            {item.meta}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span
                            className={`font-mono text-label-sm px-2 py-0.5 rounded-sm whitespace-nowrap ${badgeStyle(
                              item.badgeTone
                            )}`}
                          >
                            {item.badgeLabel}
                          </span>
                          {uploaded && (
                            <span className="mt-2 font-mono text-label-sm text-light-on-surface-variant whitespace-nowrap">
                              {uploaded}
                            </span>
                          )}
                        </div>
                      </header>
                      <footer className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2 pt-3 border-t border-light-outline-variant">
                        {/* Slightly smaller on phones, so it shares the row with the buttons. */}
                        <div className="sm:hidden shrink-0 self-end [zoom:0.8]">
                          <FileTypeLogo kind={resourceKind(item)} />
                        </div>
                        <div
                          data-card-action
                          className="flex flex-1 min-w-0 flex-wrap items-center justify-end gap-2 sm:flex-none sm:shrink-0"
                        >
                          {item.externalUrl ? (
                            <button
                              type="button"
                              onClick={() => handleView(item)}
                              className={`${actionText} ${actionPrimary}`}
                            >
                              <ExternalLink className={iconNudge} aria-hidden="true" />
                              {resourceKind(item) === 'youtube' ? 'Watch video' : 'Learn'}
                            </button>
                          ) : (
                            <>
                          <button
                            type="button"
                            onClick={() => handleView(item)}
                            className={`${actionText} ${
                              isSelected && !isMisc ? actionPrimary : actionQuiet
                            }`}
                          >
                            <Eye className={iconNudge} aria-hidden="true" />
                            {isMisc ? 'Preview' : 'View'}
                          </button>
                          {item.driveFileId ? (
                            <button
                              type="button"
                              onClick={() => handleDownload(item)}
                              aria-label={`${isImageSet(item) ? 'Download zip of' : isSaved(item) ? 'Open saved copy of' : 'Download'} ${item.title}`}
                              title={isImageSet(item) ? 'Download zip' : isSaved(item) ? 'Open saved PDF' : 'Download'}
                              className={`${actionIcon} ${isPdfFile(item.fileName) ? 'max-lg:hidden' : ''} border-light-outline-variant text-success hover:border-success hover:bg-success/10`}
                            >
                              {isImageSet(item) ? (
                                <FileArchive className="w-4 h-4" aria-hidden="true" />
                              ) : isSaved(item) ? (
                                <FolderOpen className="w-4 h-4" aria-hidden="true" />
                              ) : (
                                <Download className="w-4 h-4" aria-hidden="true" />
                              )}
                            </button>
                          ) : isMisc ? (
                            <button
                              type="button"
                              onClick={() =>
                                showToast(
                                  item.badgeTone === 'youtube'
                                    ? `Opening ${item.title} playlist...`
                                    : `Opening ${item.externalUrl || 'study website'}...`
                                )
                              }
                              className={`${actionText} ${
                                item.badgeTone === 'youtube' ? actionPrimary : actionQuiet
                              }`}
                            >
                              <ExternalLink className={iconNudge} aria-hidden="true" />
                              {item.badgeTone === 'youtube' ? 'Watch' : 'Open link'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleDownload(item)}
                              aria-label={`Download ${item.title}`}
                              title="Download"
                              className={`${actionIcon} border-light-outline-variant text-success hover:border-success hover:bg-success/10`}
                            >
                              <Download className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                            </>
                          )}
                          {canDelete(item) && (
                            <button
                              type="button"
                              onClick={() => setRenaming(item)}
                              aria-label={`Rename ${item.title}`}
                              title="Rename"
                              className={`${actionIcon} ${actionQuiet}`}
                            >
                              <Pencil
                                className={iconNudge.replace('w-3.5 h-3.5', 'w-4 h-4')}
                                aria-hidden="true"
                              />
                            </button>
                          )}
                          {!isAdmin && item.ownerId && !canDelete(item) && (
                            <ReportButton onClick={() => setReporting(item)} />
                          )}
                          {(isAdmin ? Boolean(item.ownerId) : canDelete(item)) && (
                            <button
                              type="button"
                              onClick={() => setPendingDelete(item)}
                              aria-label={`Delete ${item.title}`}
                              title="Delete"
                              className={`${actionIcon} border-light-outline-variant text-light-error hover:border-light-error hover:bg-light-error hover:text-light-on-error`}
                            >
                              <Trash2
                                className={iconNudge.replace('w-3.5 h-3.5', 'w-4 h-4')}
                                aria-hidden="true"
                              />
                            </button>
                          )}
                        </div>
                      </footer>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : nothingAdded ? (
            <EmptyState
              icon={FolderOpen}
              title={activeSubject === 'all' ? 'No notes yet' : `No notes for ${activeSubject} yet`}
              body="Class notes, PYQs, slides and links shared by you or your classmates will appear here."
              action={{ label: 'Upload material', icon: FileUp, onClick: () => setUploadOpen(true) }}
            />
          ) : (
            <EmptyState
              icon={SearchX}
              title="No matching files"
              body="Nothing fits your search or filters."
              action={{ label: 'Show all files', onClick: clearFilters }}
            />
          )}
        </section>

        {!nothingAdded && (
        <section
          aria-label="Document preview"
          ref={previewRef}
          className="hidden lg:col-span-5 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto scrollbar-thin scroll-mt-20 min-w-0 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 lg:flex flex-col gap-4"
        >
          {previewItem ? (
            <>
              <div className="flex items-start justify-between gap-3 border-b border-light-outline-variant pb-4 shrink-0">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-mono text-label-sm text-light-secondary">
                    Document Preview
                  </span>
                  <h2 className="font-headline text-title-lg text-light-on-surface line-clamp-2">
                    {previewItem.title}
                  </h2>
                  <p className="font-mono text-label-sm text-light-on-surface-variant truncate">
                    {previewItem.previewMeta}
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto scrollbar-thin min-h-44 bg-light-surface-container-low border border-light-outline-variant rounded p-4 sm:p-5 flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-light-outline-variant pb-2 shrink-0">
                  <span className="font-mono text-label-sm text-light-on-surface-variant whitespace-nowrap">
                    {firstImageOf(previewItem)
                      ? `Image 1 of ${imagesOf(previewItem).length}`
                      : previewItem.pageLabel || 'Page 1 of 6'}
                  </span>
                  <span className="font-mono text-label-sm text-light-on-surface-variant whitespace-nowrap">
                    Public Cohort View
                  </span>
                </div>
                {firstImageOf(previewItem) && (
                  <ImagePreview
                    key={previewItem.id}
                    item={previewItem}
                    onOpen={() => handleView(previewItem)}
                  />
                )}
                <p className="break-words font-body text-body-md text-light-on-surface leading-relaxed">
                  {previewItem.previewBody}
                </p>
                {previewItem.formula && (
                  <div className="shrink-0 bg-light-surface-container-lowest border border-light-outline-variant rounded p-3 font-mono text-label-sm text-light-on-surface-variant overflow-x-auto">
                    {previewItem.formula}
                  </div>
                )}
                {previewItem.codeSnippet && (
                  <pre className="shrink-0 bg-light-inverse-surface text-light-inverse-on-surface rounded p-3 font-mono text-label-sm overflow-x-auto whitespace-pre-wrap">
                    {previewItem.codeSnippet}
                  </pre>
                )}
              </div>

              <div className="flex flex-col gap-2 pt-2 shrink-0">
                {previewItem.externalUrl ? (
                  <button
                    type="button"
                    onClick={() => handleView(previewItem)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 whitespace-nowrap"
                  >
                    <ExternalLink className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span className="font-label text-label-lg">
                      {resourceKind(previewItem) === 'youtube' ? 'Watch video' : 'Learn'}
                    </span>
                  </button>
                ) : (
                <button
                  type="button"
                  onClick={() => handleDownload(previewItem)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 transition-opacity duration-100 whitespace-nowrap ${
                    isPdfFile(previewItem.fileName) ? 'max-lg:hidden' : ''
                  }`}
                >
                  <Download className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span className="font-label text-label-lg">
                    {isImageSet(previewItem) ? 'Download all (.zip)' : isSaved(previewItem) ? 'Open saved PDF' : 'Download PDF'}
                  </span>
                </button>
                )}
              </div>
            </>
          ) : (
            <div className="py-10 flex items-center justify-center text-center font-body text-body-md text-light-on-surface-variant">
              Select a document from the list to preview its contents.
            </div>
          )}
        </section>
        )}
      </div>

      {/* Phones and tablets: upload floats above the Profile tab */}
      <motion.button
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        whileTap={{ scale: 0.9 }}
        transition={{ duration: 0.18 }}
        type="button"
        onClick={() => setUploadOpen(true)}
        aria-label="Upload material"
        title="Upload material"
        className="lg:hidden fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 inline-flex items-center justify-center w-14 h-14 rounded-full bg-light-secondary text-light-on-secondary shadow-lg"
      >
        <FileUp className="w-6 h-6" aria-hidden="true" />
      </motion.button>

      <RenameNoteModal
        item={renaming}
        onClose={() => setRenaming(null)}
        onSave={(id, title) => renameResource(id, title)}
      />

      <ImageViewerModal item={viewingImage} onClose={() => setViewingImage(null)} />

      {/* Upload File Modal */}
      <LazyUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        defaultSubject={activeSubject === 'all' ? '' : activeSubject}
        heading="Upload file to subject"
        onUploaded={(sub, newId) => {
          setActiveSubject(sub);
          setActiveCategory('all');
          setQuery('');
          setSelectedId(newId);
          setFreshId(newId);
        }}
      />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {pendingDelete && (
          <ConfirmDialog
            title="Delete file?"
            message={`Are you sure you want to delete ${pendingDelete.title}? Everyone in the subject will lose access to it.`}
            confirmLabel="Delete file"
            onConfirm={confirmDelete}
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
              if (reporting) void reportContent('note', reporting.id);
              setReporting(null);
            }}
            onCancel={() => setReporting(null)}
          />
        )}
      </AnimatePresence>
    </AppShell>
  );
}