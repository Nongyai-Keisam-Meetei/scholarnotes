import { applyTheme, parseTheme } from '@/lib/theme';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CalendarEvent,
  ChecklistItem,
  Course,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_CHECKLIST,
  INITIAL_NOTICES,
  INITIAL_RECENT_FILES,
  INITIAL_RESOURCES,
  INITIAL_SCHEDULE,
  INITIAL_SUBJECTS,
  NoticeCategory,
  NoticeItem,
  RecentFile,
  ResourceCategory,
  ResourceItem,
  ScheduleSession,
  Subject,
  SubjectCode,
  UserPreferences,
  WeeklyClass,
} from '@/lib/scholar-data';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { dateKey, formatDayTitle, formatShortDate, parseKey } from '@/lib/dates';
import {
  deleteNote,
  discardUploads,
  finishImageSetUpload,
  finishUpload,
  renameNote,
  startUpload,
} from '@/lib/drive.functions';
import type { Json } from '@/integrations/supabase/types';
import { canDeleteResource, toResourceItem } from '@/lib/shared-resources';
import { DEFAULT_COURSES, DEFAULT_WEEKLY_CLASSES } from '@/lib/default-timetable';
import {
  MAX_CLASSES,
  MAX_COURSES,
  normalizeCode,
  sanitizeAttendance,
  sanitizeClasses,
  sanitizeCourses,
  sessionsForDate,
} from '@/lib/weekly-schedule';
import { overallFraction, putWithProgress, type UploadProgress } from '@/lib/upload-progress';

interface ScholarContextValue {
  // Auth
  authReady: boolean;
  signedIn: boolean;
  userEmail: string;
  displayName: string;
  firstName: string;
  initials: string;
  signOut: () => Promise<void>;
  /** Whether the signed-in student's saved workspace has been loaded. */
  workspaceStatus: 'loading' | 'ready' | 'error';

  // Data
  subjects: Subject[];
  /** Today's classes: from the weekly timetable when there is one. */
  schedule: ScheduleSession[];
  /** The student's weekly timetable, and their course list (code, name, faculty). */
  weeklyClasses: WeeklyClass[];
  courses: Course[];
  resources: ResourceItem[];
  recentFiles: RecentFile[];
  notices: NoticeItem[];
  calendarEvents: CalendarEvent[];
  checklist: ChecklistItem[];
  preferences: UserPreferences;

  // Actions
  toggleAttendance: (sessionId: string) => void;
  addResource: (input: {
    subject: SubjectCode;
    category: ResourceCategory;
    title: string;
    fileName?: string | undefined;
    body?: string | undefined;
    formula?: string | undefined;
    codeSnippet?: string | undefined;
    codeLanguage?: string | undefined;
    uploader?: string | undefined;
  }) => ResourceItem;
  deleteResource: (id: string) => void;
  /**
   * Uploads a file to Drive and adds it to the library. Several images become one connected
   * note. Returns the new id, or null on failure.
   */
  uploadResource: (input: {
    files: File[];
    subject: SubjectCode;
    category: ResourceCategory;
    title: string;
    onProgress?: (progress: UploadProgress) => void;
  }) => Promise<string | null>;
  setWeeklyClasses: (classes: WeeklyClass[]) => void;
  setCourses: (courses: Course[]) => void;
  /** Changes the title of a note the student uploaded. Returns false if it couldn't be saved. */
  renameResource: (id: string, title: string) => Promise<boolean>;
  /** Only the student who uploaded a shared note can delete it. */
  canDelete: (item: ResourceItem) => boolean;
  addNotice: (input: {
    category: NoticeCategory;
    subject: SubjectCode;
    title: string;
    body: string;
    date?: string | undefined;
  }) => void;
  pinNoticeToCalendar: (noticeId: string) => void;
  toggleNoticeRsvp: (noticeId: string) => void;
  addCalendarActivity: (input: {
    type: 'deadline' | 'activity' | 'exam';
    title: string;
    date: string;
  }) => void;
  toggleChecklistItem: (id: string) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  getSubjectFileCount: (code: SubjectCode) => number;

  // Global Unified Search (Ctrl + K)
  searchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;

  // Global Toast
  toastMessage: string | null;
  showToast: (message: string) => void;
}

interface NoticeFlags {
  pinnedToCalendar?: boolean;
  rsvpSaved?: boolean;
}

const ScholarContext = createContext<ScholarContextValue | null>(null);

const DEFAULT_PREFERENCES: UserPreferences = {
  attendanceAlerts: true,
  uploadNotifications: true,
  theme: 'standard',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function ScholarProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [workspaceStatus, setWorkspaceStatus] = useState<
    'loading' | 'ready' | 'error'
  >('loading');
  const loadedForRef = useRef<string | null>(null);
  const skipSaveRef = useRef(false);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  // Counts starts and ends of shared-library writes, so a load that overlaps one is retried.
  const sharedEditsRef = useRef(0);
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [schedule, setSchedule] = useState<ScheduleSession[]>(INITIAL_SCHEDULE);
  const [weeklyClasses, setWeeklyClassesState] = useState<WeeklyClass[]>([]);
  const [courses, setCoursesState] = useState<Course[]>([]);
  // Which of the timetable's classes were attended, keyed `YYYY-MM-DD|classId`.
  const [attendanceLog, setAttendanceLog] = useState<Record<string, boolean>>({});
  // Today's date, kept current so the dashboard rolls over at midnight.
  const [todayKey, setTodayKey] = useState(() => dateKey(new Date()));
  useEffect(() => {
    const id = setInterval(() => setTodayKey(dateKey(new Date())), 30_000);
    return () => clearInterval(id);
  }, []);
  // Notes uploaded by any student, shared with everyone; newest first.
  const [sharedResources, setSharedResources] = useState<ResourceItem[]>([]);
  const resources = useMemo(
    () => [...sharedResources, ...INITIAL_RESOURCES],
    [sharedResources]
  );
  const [recentFiles, setRecentFiles] =
    useState<RecentFile[]>(INITIAL_RECENT_FILES);
  // Notices posted by any student, shared with everyone; newest first.
  const [sharedNotices, setSharedNotices] = useState<NoticeItem[]>([]);
  // This student's own pin / RSVP choices per notice; private, saved with the workspace.
  const [noticeFlags, setNoticeFlags] = useState<Record<string, NoticeFlags>>(
    {}
  );
  const notices = useMemo(
    () =>
      [...sharedNotices, ...INITIAL_NOTICES].map((n) => {
        const flags = noticeFlags[n.id];
        return flags ? { ...n, ...flags } : n;
      }),
    [sharedNotices, noticeFlags]
  );
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(
    INITIAL_CALENDAR_EVENTS
  );
  const [checklist, setChecklist] =
    useState<ChecklistItem[]>(INITIAL_CHECKLIST);
  const [preferences, setPreferences] =
    useState<UserPreferences>(DEFAULT_PREFERENCES);

  // Unified search modal
  const [searchOpen, setSearchOpen] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const userId = user?.id ?? null;
  const userEmail = user?.email ?? '';
  const signedIn = userId !== null;
  const displayName = profileName || userEmail.split('@')[0] || 'Student';
  const firstName = displayName.split(/\s+/)[0] ?? displayName;
  const initials =
    displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'S';

  // The app's single auth listener: tracks the signed-in student.
  useEffect(() => {
    let active = true;
    const apply = (next: User | null) => {
      setUser((prev) => (prev?.id === next?.id ? prev : next));
      setAuthReady(true);
    };
    supabase.auth.getSession().then(({ data }) => {
      if (active) apply(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!active) return;
        apply(session?.user ?? null);
        if (
          event === 'SIGNED_IN' ||
          event === 'SIGNED_OUT' ||
          event === 'USER_UPDATED'
        ) {
          void router.invalidate();
        }
      }
    );
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [router]);

  // Load the signed-in student's saved workspace; reset to the starter data otherwise.
  useEffect(() => {
    loadedForRef.current = null;
    setWorkspaceStatus('loading');
    const reset = () => {
      setProfileName('');
      setSubjects(INITIAL_SUBJECTS);
      setSchedule(INITIAL_SCHEDULE);
      setWeeklyClassesState([]);
      setCoursesState([]);
      setAttendanceLog({});
      setSharedResources([]);
      setRecentFiles(INITIAL_RECENT_FILES);
      setSharedNotices([]);
      setNoticeFlags({});
      setCalendarEvents(INITIAL_CALENDAR_EVENTS);
      setChecklist(INITIAL_CHECKLIST);
      setPreferences(DEFAULT_PREFERENCES);
    };
    if (!userId) {
      reset();
      return;
    }
    let cancelled = false;
    void (async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('display_name, preferences, workspace')
        .eq('id', userId)
        .maybeSingle();
      if (cancelled) return;
      if (error || !data) {
        // Never mark as loaded here: saving now would overwrite the stored workspace.
        setWorkspaceStatus('error');
        return;
      }
      reset();
      setProfileName(data.display_name);
      const prefs = data.preferences;
      if (isRecord(prefs)) {
        setPreferences({
          attendanceAlerts:
            typeof prefs['attendanceAlerts'] === 'boolean'
              ? prefs['attendanceAlerts']
              : DEFAULT_PREFERENCES.attendanceAlerts,
          uploadNotifications:
            typeof prefs['uploadNotifications'] === 'boolean'
              ? prefs['uploadNotifications']
              : DEFAULT_PREFERENCES.uploadNotifications,
          theme: parseTheme(prefs['theme']),
        });
      }
      const ws = data.workspace;
      if (isRecord(ws)) {
        if (Array.isArray(ws['subjects']))
          setSubjects(ws['subjects'] as unknown as Subject[]);
        if (Array.isArray(ws['schedule']))
          setSchedule(ws['schedule'] as unknown as ScheduleSession[]);
        // A timetable the student has never saved starts as the default one.
        if (Array.isArray(ws['weeklyClasses'])) setWeeklyClassesState(sanitizeClasses(ws['weeklyClasses']));
        else setWeeklyClassesState(DEFAULT_WEEKLY_CLASSES);
        if (Array.isArray(ws['courses'])) setCoursesState(sanitizeCourses(ws['courses']));
        else setCoursesState(DEFAULT_COURSES);
        setAttendanceLog(sanitizeAttendance(ws['attendanceLog'], new Date()));
        if (Array.isArray(ws['recentFiles']))
          setRecentFiles(ws['recentFiles'] as unknown as RecentFile[]);
        if (isRecord(ws['noticeFlags'])) {
          setNoticeFlags(ws['noticeFlags'] as Record<string, NoticeFlags>);
        } else if (Array.isArray(ws['notices'])) {
          // Older saves kept whole notices; keep only this student's pin / RSVP choices.
          const flags: Record<string, NoticeFlags> = {};
          for (const n of ws['notices'] as unknown as NoticeItem[]) {
            if (n.pinnedToCalendar || n.rsvpSaved) {
              flags[n.id] = {
                ...(n.pinnedToCalendar ? { pinnedToCalendar: true } : {}),
                ...(n.rsvpSaved ? { rsvpSaved: true } : {}),
              };
            }
          }
          setNoticeFlags(flags);
        }
        if (Array.isArray(ws['calendarEvents']))
          setCalendarEvents(ws['calendarEvents'] as unknown as CalendarEvent[]);
        if (Array.isArray(ws['checklist']))
          setChecklist(ws['checklist'] as unknown as ChecklistItem[]);
      }
      if (!isRecord(ws)) {
        setWeeklyClassesState(DEFAULT_WEEKLY_CLASSES);
        setCoursesState(DEFAULT_COURSES);
      }
      loadedForRef.current = userId;
      skipSaveRef.current = true;
      setWorkspaceStatus('ready');
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Save the workspace to the student's account right after each change, one write at a time.
  useEffect(() => {
    if (
      workspaceStatus !== 'ready' ||
      !userId ||
      loadedForRef.current !== userId
    )
      return;
    if (skipSaveRef.current) {
      // The state that was just loaded is already what is stored.
      skipSaveRef.current = false;
      return;
    }
    const workspace = {
      subjects,
      schedule,
      weeklyClasses,
      courses,
      attendanceLog,
      recentFiles,
      noticeFlags,
      calendarEvents,
      checklist,
    } as unknown as Json;
    const prefs = preferences as unknown as NonNullable<Json>;
    saveQueueRef.current = saveQueueRef.current.then(async () => {
      const { error } = await supabase
        .from('profiles')
        .update({ workspace, preferences: prefs })
        .eq('id', userId);
      if (error) showToast('Could not save your changes. Check your connection.');
    });
  }, [
    workspaceStatus,
    userId,
    subjects,
    schedule,
    weeklyClasses,
    courses,
    attendanceLog,
    recentFiles,
    noticeFlags,
    calendarEvents,
    checklist,
    preferences,
    showToast,
  ]);

  // Load the shared library of uploaded notes, and refresh it when the student returns to the tab.
  const loadSharedResources = useCallback(async () => {
    const rows: ResourceItem[] = [];
    let from = 0;
    for (;;) {
      const { data, error } = await supabase
        .from('shared_resources')
        .select('id, uploader_id, item, created_at')
        .order('created_at', { ascending: false })
        .order('id')
        .range(from, from + 499);
      if (error) return null;
      if (data.length === 0) break;
      const now = Date.now();
      for (const row of data) {
        const item = toResourceItem(row, now);
        if (item) rows.push(item);
      }
      from += data.length;
    }
    return rows;
  }, []);

  const loadSharedNotices = useCallback(async () => {
    const rows: NoticeItem[] = [];
    let from = 0;
    for (;;) {
      const { data, error } = await supabase
        .from('shared_notices')
        .select('id, item')
        .order('created_at', { ascending: false })
        .order('id')
        .range(from, from + 499);
      if (error) return null;
      if (data.length === 0) break;
      for (const row of data) {
        if (isRecord(row.item) && typeof row.item['title'] === 'string') {
          rows.push({ ...(row.item as unknown as NoticeItem), id: row.id });
        }
      }
      from += data.length;
    }
    return rows;
  }, []);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const refresh = () => {
      const edits = sharedEditsRef.current;
      void Promise.all([loadSharedResources(), loadSharedNotices()]).then(
        ([resourceRows, noticeRows]) => {
          if (cancelled) return;
          if (sharedEditsRef.current !== edits) {
            // Something was added or deleted while loading: this result is stale, load again.
            refresh();
            return;
          }
          if (resourceRows) setSharedResources(resourceRows);
          if (noticeRows) setSharedNotices(noticeRows);
        }
      );
    };
    refresh();
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [userId, loadSharedResources, loadSharedNotices]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const signOut = useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
  }, [queryClient]);

  // Today's classes come from the weekly timetable once the student has added one.
  const todaySchedule = useMemo(
    () =>
      weeklyClasses.length > 0
        ? sessionsForDate(weeklyClasses, courses, parseKey(todayKey), attendanceLog)
        : schedule,
    [weeklyClasses, courses, todayKey, attendanceLog, schedule]
  );

  const setWeeklyClasses = useCallback((next: WeeklyClass[]) => {
    setWeeklyClassesState(next.slice(0, MAX_CLASSES));
  }, []);

  const setCourses = useCallback((next: Course[]) => {
    setCoursesState(next.slice(0, MAX_COURSES));
  }, []);

  const toggleAttendance = useCallback(
    (sessionId: string) => {
      // Timetable classes: tick or untick this day's class.
      const timetableSession = todaySchedule.find((s) => s.id === sessionId);
      if (timetableSession && sessionId.includes('|')) {
        const next = !attendanceLog[sessionId];
        setAttendanceLog((prev) => {
          const copy = { ...prev };
          if (next) copy[sessionId] = true;
          else delete copy[sessionId];
          return copy;
        });
        // Keep a matching subject's attendance count in step, if the student has one.
        const code = normalizeCode(timetableSession.subjectCode);
        setSubjects((prev) =>
          prev.map((sub) =>
            normalizeCode(sub.code) !== code
              ? sub
              : { ...sub, attended: Math.max(0, Math.min(sub.total, sub.attended + (next ? 1 : -1))) }
          )
        );
        showToast(
          next
            ? `Attendance recorded for ${timetableSession.subjectCode}`
            : `Attendance unmarked for ${timetableSession.subjectCode}`
        );
        return;
      }
      setSchedule((prev) =>
        prev.map((session) => {
          if (session.id !== sessionId) return session;
          const next = !session.attended;
          setSubjects((prevSubs) =>
            prevSubs.map((sub) => {
              if (sub.code !== session.subjectCode) return sub;
              const delta = next ? 1 : -1;
              return {
                ...sub,
                attended: Math.max(0, Math.min(sub.total, sub.attended + delta)),
              };
            })
          );
          if (next) {
            showToast(`Attendance recorded for ${session.subjectCode}`);
          } else {
            showToast(`Attendance unmarked for ${session.subjectCode}`);
          }
          return { ...session, attended: next };
        })
      );
    },
    [todaySchedule, attendanceLog, showToast]
  );

  const addResource = useCallback(
    (input: {
      subject: SubjectCode;
      category: ResourceCategory;
      title: string;
      fileName?: string | undefined;
      body?: string | undefined;
      formula?: string | undefined;
      codeSnippet?: string | undefined;
      codeLanguage?: string | undefined;
      uploader?: string | undefined;
    }): ResourceItem => {
      const uploader = input.uploader || displayName;
      const badgeMap: Record<
        ResourceCategory,
        { label: string; tone: ResourceItem['badgeTone'] }
      > = {
        notes: { label: 'Class Notes', tone: 'secondary' },
        slides: { label: 'Lecture Slides', tone: 'slides' },
        books: { label: 'Reference PDF', tone: 'neutral' },
        misc: { label: 'Website', tone: 'website' },
      };
      const badge = badgeMap[input.category];
      const safeFile =
        input.fileName ||
        `${input.subject.replace(/\s+/g, '_')}_${input.title
          .replace(/[^a-zA-Z0-9]+/g, '_')
          .slice(0, 28)}.pdf`;

      const newItem: ResourceItem = {
        id: crypto.randomUUID(),
        subject: input.subject,
        category: input.category,
        badgeLabel: badge.label,
        badgeTone: badge.tone,
        title: input.title,
        meta: `${input.subject} · Uploaded by ${uploader} · 1.2 MB`,
        updatedLabel: 'Updated just now',
        updatedAt: new Date().toISOString(),
        previewMeta: `${input.subject} · ${badge.label} · ${uploader}`,
        previewBody:
          input.body ||
          'Newly uploaded cohort material indexed for exam review and peer study.',
        formula: input.formula,
        codeSnippet: input.codeSnippet,
        codeLanguage: input.codeLanguage,
        pageLabel: 'Page 1 of 1',
        fileName: safeFile,
        ...(userId ? { ownerId: userId } : {}),
      };

      setSharedResources((prev) => [newItem, ...prev]);
      if (userId) {
        const { ownerId: _owner, ...stored } = newItem;
        sharedEditsRef.current += 1;
        void supabase
          .from('shared_resources')
          .insert({
            id: newItem.id,
            uploader_id: userId,
            subject: newItem.subject,
            item: stored as unknown as NonNullable<Json>,
          })
          .then(({ error }) => {
            sharedEditsRef.current += 1;
            if (!error) return;
            setSharedResources((prev) =>
              prev.filter((item) => item.id !== newItem.id)
            );
            showToast('Could not share your upload. Check your connection.');
          });
      }
      setRecentFiles((prev) => [
        {
          id: `rf-${Date.now()}`,
          title: newItem.title,
          subject: newItem.subject,
          categoryLabel: badge.label,
          categoryTone:
            input.category === 'notes'
              ? 'secondary'
              : input.category === 'slides'
                ? 'slides'
                : 'neutral',
          opened: 'Just now',
          previewMeta: newItem.previewMeta,
          previewBody: newItem.previewBody,
          fileName: newItem.fileName,
        },
        ...prev.slice(0, 5),
      ]);

      return newItem;
    },
    [userId, displayName, showToast]
  );

  const uploadResource = useCallback(
    async (input: {
      files: File[];
      subject: SubjectCode;
      category: ResourceCategory;
      title: string;
      onProgress?: (progress: UploadProgress) => void;
    }) => {
      const { files } = input;
      if (files.length === 0) return null;
      sharedEditsRef.current += 1;
      // Drive file IDs uploaded so far, so a failure part-way leaves nothing behind.
      const uploadedIds: string[] = [];
      const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
      let doneBytes = 0;
      const report = (currentLoaded: number) =>
        input.onProgress?.({
          filesDone: uploadedIds.length,
          fileCount: files.length,
          fraction: overallFraction(doneBytes, currentLoaded, totalBytes),
        });
      try {
        report(0);
        for (const file of files) {
          const session = await startUpload({ data: { name: file.name, size: file.size } });
          if (!session.url) {
            showToast(session.error ?? 'Upload failed.');
            await discardUploads({ data: { fileIds: uploadedIds } }).catch(console.error);
            return null;
          }
          const put = await putWithProgress(session.url, file, (loaded) => report(loaded));
          if (!put.ok) throw new Error(`Drive upload failed (${put.status})`);
          const { id: fileId } = JSON.parse(put.text) as { id: string };
          uploadedIds.push(fileId);
          doneBytes += file.size;
          report(0);
        }

        const details = {
          subject: input.subject,
          category: input.category,
          title: input.title,
          uploaderName: displayName,
        };
        const result =
          uploadedIds.length === 1
            ? await finishUpload({ data: { ...details, fileId: uploadedIds[0]! } })
            : await finishImageSetUpload({ data: { ...details, fileIds: uploadedIds } });
        if (!result.row) {
          showToast(result.error ?? 'Upload failed.');
          return null;
        }
        const item = toResourceItem(result.row, Date.now());
        if (!item) return null;
        setSharedResources((prev) => [item, ...prev.filter((r) => r.id !== item.id)]);
        return item.id;
      } catch (error) {
        console.error(error);
        if (uploadedIds.length > 0) {
          await discardUploads({ data: { fileIds: uploadedIds } }).catch(console.error);
        }
        showToast('Upload failed. Check your connection and try again.');
        return null;
      } finally {
        sharedEditsRef.current += 1;
      }
    },
    [displayName, showToast]
  );

  const deleteResource = useCallback(
    (id: string) => {
      const target = sharedResources.find((item) => item.id === id);
      if (!target || !canDeleteResource(target, userId)) {
        showToast('Only the student who uploaded this can delete it.');
        return;
      }
      setSharedResources((prev) => prev.filter((item) => item.id !== id));
      sharedEditsRef.current += 1;
      void deleteNote({ data: { id } })
        .catch(() => ({ error: 'Could not delete the file. Check your connection.' }))
        .then(({ error }) => {
          sharedEditsRef.current += 1;
          if (!error) {
            showToast('File deleted from subject repository');
            return;
          }
          setSharedResources((prev) => [target, ...prev]);
          showToast(error);
        });
    },
    [sharedResources, userId, showToast]
  );

  const renameResource = useCallback(
    async (id: string, rawTitle: string) => {
      const title = rawTitle.trim();
      const target = sharedResources.find((item) => item.id === id);
      if (!target || !canDeleteResource(target, userId)) {
        showToast('Only the student who uploaded this can rename it.');
        return false;
      }
      if (!title) {
        showToast('Give the note a title first.');
        return false;
      }
      if (title === target.title) return true;
      setSharedResources((prev) => prev.map((item) => (item.id === id ? { ...item, title } : item)));
      sharedEditsRef.current += 1;
      try {
        const { error } = await renameNote({ data: { id, title } });
        if (error) throw new Error(error);
        showToast('Title updated');
        return true;
      } catch (error) {
        console.error(error);
        setSharedResources((prev) =>
          prev.map((item) => (item.id === id ? { ...item, title: target.title } : item))
        );
        showToast(error instanceof Error && error.message ? error.message : "Couldn't rename the note.");
        return false;
      } finally {
        sharedEditsRef.current += 1;
      }
    },
    [sharedResources, userId, showToast]
  );

  const canDelete = useCallback(
    (item: ResourceItem) => canDeleteResource(item, userId),
    [userId]
  );

  const addNotice = useCallback(
    (input: {
      category: NoticeCategory;
      subject: SubjectCode;
      title: string;
      body: string;
      date?: string | undefined;
    }) => {
      const labelMap: Record<NoticeCategory, string> = {
        exam: 'Final Exam',
        deadline: 'Deadline',
        dept: 'Departmental',
      };
      const newNotice: NoticeItem = {
        id: crypto.randomUUID(),
        category: input.category,
        categoryLabel: labelMap[input.category],
        subject: input.subject,
        title: input.title,
        dateLabel: input.date ? formatShortDate(input.date) : '',
        body: input.body,
        postedBy: `Posted by ${displayName}`,
        actionType: 'pin',
        ...(input.date ? { calendarDate: input.date } : {}),
        calendarChip: input.subject,
      };
      setSharedNotices((prev) => [newNotice, ...prev]);
      showToast('Notice published to cohort board!');
      if (userId) {
        sharedEditsRef.current += 1;
        void supabase
          .from('shared_notices')
          .insert({
            id: newNotice.id,
            author_id: userId,
            item: newNotice as unknown as NonNullable<Json>,
          })
          .then(({ error }) => {
            sharedEditsRef.current += 1;
            if (!error) return;
            setSharedNotices((prev) =>
              prev.filter((n) => n.id !== newNotice.id)
            );
            showToast('Could not publish your notice. Check your connection.');
          });
      }
    },
    [userId, displayName, showToast]
  );

  const pinNoticeToCalendar = useCallback(
    (noticeId: string) => {
      const target = notices.find((n) => n.id === noticeId);
      const date = target?.calendarDate;
      if (!target || !date) return;
      setNoticeFlags((prev) => ({
        ...prev,
        [noticeId]: { ...prev[noticeId], pinnedToCalendar: true },
      }));
      setCalendarEvents((prev) => {
        const eventId = `cal-pin-${noticeId}`;
        const exists = prev.some((ev) => ev.id === eventId);
        if (exists) return prev;
        return [
          ...prev,
          {
            id: eventId,
            date,
            title: formatDayTitle(date),
            chipLabel: target.calendarChip || target.subject,
            type: target.category === 'exam' ? 'exam' : 'deadline',
            detail: `${target.title} · ${target.dateLabel}`,
          },
        ];
      });
      showToast(`Added ${target.subject} notice to your Calendar`);
    },
    [notices, showToast]
  );

  const toggleNoticeRsvp = useCallback(
    (noticeId: string) => {
      const target = notices.find((n) => n.id === noticeId);
      if (!target) return;
      const next = !target.rsvpSaved;
      setNoticeFlags((prev) => ({
        ...prev,
        [noticeId]: { ...prev[noticeId], rsvpSaved: next },
      }));
      showToast(
        next
          ? `RSVP confirmed for ${target.subject} Review`
          : `RSVP cancelled for ${target.subject} Review`
      );
    },
    [notices, showToast]
  );

  const addCalendarActivity = useCallback(
    (input: {
      type: 'deadline' | 'activity' | 'exam';
      title: string;
      date: string;
    }) => {
      const newEvent: CalendarEvent = {
        id: `cal-${Date.now()}`,
        date: input.date,
        title: formatDayTitle(input.date),
        chipLabel: input.title.slice(0, 14),
        type: input.type,
        detail: input.title,
      };
      setCalendarEvents((prev) => [...prev, newEvent]);
      setChecklist((prev) => [
        {
          id: `chk-${Date.now()}`,
          date: input.date,
          title: input.title,
          meta: `${formatShortDate(input.date)} · ${
            input.type === 'exam'
              ? 'Exam'
              : input.type === 'deadline'
                ? 'Deadline'
                : 'Activity'
          }`,
          completed: false,
        },
        ...prev,
      ]);
      showToast('Added to your calendar!');
    },
    [showToast]
  );

  const toggleChecklistItem = useCallback((id: string) => {
    setChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  }, []);

  // The chosen look applies once we know whose it is; signed out is always standard.
  useEffect(() => {
    if (workspaceStatus === 'ready') applyTheme(preferences.theme);
    else if (authReady && !signedIn) applyTheme('standard');
  }, [workspaceStatus, authReady, signedIn, preferences.theme]);

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPreferences((prev) => ({ ...prev, ...patch }));
      showToast('Preferences saved');
    },
    [showToast]
  );

  const getSubjectFileCount = useCallback(
    (code: SubjectCode) => {
      const sub = subjects.find((s) => s.code === code);
      const liveCount = resources.filter((r) => r.subject === code).length;
      const baseDelta = sub ? Math.max(0, sub.baseFileCount - 1) : 0;
      return liveCount + baseDelta;
    },
    [subjects, resources]
  );

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  const value = useMemo<ScholarContextValue>(
    () => ({
      authReady,
      signedIn,
      userEmail,
      displayName,
      firstName,
      initials,
      signOut,
      workspaceStatus,
      subjects,
      schedule: todaySchedule,
      weeklyClasses,
      courses,
      resources,
      recentFiles,
      notices,
      calendarEvents,
      checklist,
      preferences,
      toggleAttendance,
      addResource,
      uploadResource,
      deleteResource,
      renameResource,
      setWeeklyClasses,
      setCourses,
      canDelete,
      addNotice,
      pinNoticeToCalendar,
      toggleNoticeRsvp,
      addCalendarActivity,
      toggleChecklistItem,
      updatePreferences,
      getSubjectFileCount,
      searchOpen,
      openSearch,
      closeSearch,
      toastMessage,
      showToast,
    }),
    [
      authReady,
      signedIn,
      userEmail,
      displayName,
      firstName,
      initials,
      signOut,
      workspaceStatus,
      subjects,
      todaySchedule,
      weeklyClasses,
      courses,
      resources,
      recentFiles,
      notices,
      calendarEvents,
      checklist,
      preferences,
      toggleAttendance,
      addResource,
      uploadResource,
      deleteResource,
      renameResource,
      setWeeklyClasses,
      setCourses,
      canDelete,
      addNotice,
      pinNoticeToCalendar,
      toggleNoticeRsvp,
      addCalendarActivity,
      toggleChecklistItem,
      updatePreferences,
      getSubjectFileCount,
      searchOpen,
      openSearch,
      closeSearch,
      toastMessage,
      showToast,
    ]
  );

  return (
    <ScholarContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-4 py-2.5 rounded font-body text-body-sm shadow-md"
        >
          {toastMessage}
        </div>
      )}
    </ScholarContext.Provider>
  );
}

export function useScholar() {
  const ctx = useContext(ScholarContext);
  if (!ctx) {
    throw new Error('useScholar must be used within a ScholarProvider');
  }
  return ctx;
}
