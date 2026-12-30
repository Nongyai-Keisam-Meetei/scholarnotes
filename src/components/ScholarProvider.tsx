import { hasStarted } from '@/lib/next-class';
import { INSTITUTE_EVENTS } from '@/lib/academic-calendar';
import { clearSavedImages } from '@/lib/image-cache';
import { isYouTubeUrl, safeUrl } from '@/lib/links';
import { clearSnapshots, isOffline, readSnapshot, saveSnapshot, storedUser } from '@/lib/offline';
import { shrinkImage } from '@/lib/shrink-image';
import { parseSemester } from '@/lib/semester';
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
import { dateKey, eventDate, formatDayTitle, formatShortDate, parseKey } from '@/lib/dates';
import {
  deleteNote,
  discardUploads,
  finishImageSetUpload,
  finishUpload,
  renameNote,
  startUpload,
} from '@/lib/drive.functions';
import type { Json } from '@/integrations/supabase/types';
import { canDeleteResource, toResourceItem, type SharedResourceRow } from '@/lib/shared-resources';
import { recentEntryFor, withOpened } from '@/lib/recent-files';
import { pausePush, syncPush } from '@/lib/push';
import { LiveAlerts, type LiveAlert } from './LiveAlerts';
import { DEFAULT_COURSES, DEFAULT_WEEKLY_CLASSES } from '@/lib/default-timetable';
import {
  subjectsFrom,
  MAX_CLASSES,
  MAX_COURSES,
  attendanceByCourse,
  isDateKey,
  type CourseAttendance,
  sanitizeAttendance,
  sanitizeClasses,
  sanitizeCourses,
  sessionsForDate,
} from '@/lib/weekly-schedule';
import { DEFAULT_REMINDER, parseReminder, upcomingReminders, type Reminder } from '@/lib/class-reminders';
import { EMPTY_STUDY, sanitizeStudy, type StudyRecord } from '@/lib/study';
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
  semester: number | null;
  updateSemester: (semester: number) => Promise<void>;

  // Data
  subjects: Subject[];
  userId: string | null;
  /** The shared notes and notices have been fetched for the signed-in student. */
  sharedLoaded: boolean;
  /** Today's classes: from the weekly timetable when there is one. */
  schedule: ScheduleSession[];
  /** The student's weekly timetable, and their course list (code, name, faculty). */
  weeklyClasses: WeeklyClass[];
  courses: Course[];
  /** Attendance per course counted from the timetable; null when there is no timetable. */
  attendanceTracker: CourseAttendance[] | null;
  /** The day (YYYY-MM-DD) attendance is counted from. */
  attendanceStart: string;
  resources: ResourceItem[];
  recentFiles: RecentFile[];
  notices: NoticeItem[];
  calendarEvents: CalendarEvent[];
  checklist: ChecklistItem[];
  preferences: UserPreferences;

  // Actions
  toggleAttendance: (sessionId: string) => void;
  /** Sets one class of any day as attended, or as not having happened. */
  markSession: (sessionId: string, mark: 'attended' | 'not-held') => void;
  /** True once what is on screen has been checked against the account. */
  synced: boolean;
  /** Class reminders that came due in the last day, for the notification history. */
  pastReminders: Reminder[];
  /** Marks today's class as not having happened, or undoes that. */
  toggleClassNotHeld: (sessionId: string) => void;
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
  /** Puts a note at the top of the dashboard's recently opened files. */
  recordRecentFile: (item: ResourceItem) => void;
  /**
   * Uploads a file to Drive and adds it to the library. Several images become one connected
   * note. Returns the new id, or null on failure.
   */
  uploadResource: (input: {
    files: File[];
    subject: SubjectCode;
    category: ResourceCategory;
    title: string;
    topic?: string;
    onProgress?: (progress: UploadProgress) => void;
  }) => Promise<string | null>;
  shareLink: (input: { url: string; subject: SubjectCode; title: string; topic?: string }) => Promise<string | null>;
  isAdmin: boolean;
  /** Grade points and ticked syllabus topics, private to the student. */
  study: StudyRecord;
  toggleTopic: (key: string) => void;
  reportContent: (kind: 'note' | 'notice', id: string) => Promise<void>;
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
  /** Only the student who posted a notice can edit or delete it. */
  canEditNotice: (notice: NoticeItem) => boolean;
  updateNotice: (
    id: string,
    input: {
      category: NoticeCategory;
      subject: SubjectCode;
      title: string;
      body: string;
      date?: string | undefined;
    }
  ) => Promise<boolean>;
  deleteNotice: (id: string) => Promise<boolean>;
  /** Removes an event from this student's own calendar. */
  deleteCalendarEvent: (id: string) => void;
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
  classReminder: DEFAULT_REMINDER,
  attendanceAlerts: true,
  uploadNotifications: true,
  theme: 'light',
  unpinnedSubjects: [],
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
  // The stored row's updated_at that our state is based on.
  const versionRef = useRef('');
  // Bumped on every load, so saves queued from older state are dropped.
  const generationRef = useRef(0);
  const [reloadCount, setReloadCount] = useState(0);
  // Bumped when the connection returns, to send changes made while offline.
  const [retryCount, setRetryCount] = useState(0);
  const profileNameRef = useRef('');
  const [semester, setSemester] = useState<number | null>(null);
  // Only decides which buttons show; the database checks admin rights itself.
  const [isAdmin, setIsAdmin] = useState(false);
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  // Counts starts and ends of shared-library writes, so a load that overlaps one is retried.
  const sharedEditsRef = useRef(0);
  const [schedule, setSchedule] = useState<ScheduleSession[]>(INITIAL_SCHEDULE);
  const [weeklyClasses, setWeeklyClassesState] = useState<WeeklyClass[]>([]);
  const [courses, setCoursesState] = useState<Course[]>([]);
  // Which of the timetable's classes were attended, keyed `YYYY-MM-DD|classId`.
  const [attendanceLog, setAttendanceLog] = useState<Record<string, boolean>>({});
  // Timetable classes that didn't happen on a given day, keyed like attendanceLog.
  const [notHeldLog, setNotHeldLog] = useState<Record<string, boolean>>({});
  // The first day attendance is counted from; classes before it aren't held against the student.
  const [attendanceStart, setAttendanceStartState] = useState(() => dateKey(new Date()));
  // The current time, refreshed every minute, so the dashboard rolls over at midnight and
  // attendance totals follow the clock.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  const todayKey = dateKey(now);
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
  // Whose shared notes and notices have arrived from the server.
  const [sharedLoadedFor, setSharedLoadedFor] = useState<string | null>(null);
  const [study, setStudy] = useState<StudyRecord>(EMPTY_STUDY);
  const [syncedFor, setSyncedFor] = useState<string | null>(null);
  const toggleTopic = useCallback((key: string) => {
    setStudy((prev) => {
      const topicsDone = { ...prev.topicsDone };
      if (topicsDone[key]) delete topicsDone[key];
      else topicsDone[key] = true;
      return { ...prev, topicsDone };
    });
  }, []);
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
  // Alerts for things classmates just posted; each closes itself after a few seconds.
  const [liveAlerts, setLiveAlerts] = useState<LiveAlert[]>([]);
  const alertTimersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const dismissAlert = useCallback((id: string) => {
    const timer = alertTimersRef.current.get(id);
    if (timer) clearTimeout(timer);
    alertTimersRef.current.delete(id);
    setLiveAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);
  const pushAlert = useCallback(
    (alert: Omit<LiveAlert, 'id'>) => {
      const id = crypto.randomUUID();
      // Keep at most three on screen: the oldest makes way.
      setLiveAlerts((prev) => [...prev.slice(-2), { ...alert, id }]);
      alertTimersRef.current.set(id, setTimeout(() => dismissAlert(id), 8000));
    },
    [dismissAlert]
  );
  useEffect(() => {
    const timers = alertTimersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
    };
  }, []);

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
    const apply = (session: User | null) => {
      const next = session ?? (isOffline() ? storedUser() : null);
      setUser((prev) => (prev?.id === next?.id ? prev : next));
      setSemester(parseSemester(next?.user_metadata?.['semester']));
      setAuthReady(true);
    };
    const known = storedUser();
    if (known) apply(known);
    supabase.auth.getSession().then(({ data }) => {
      // A renewal that failed for lack of signal keeps the saved sign-in; a rejected one removes it.
      if (active) apply(data.session?.user ?? storedUser());
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!active) return;
        apply(event === 'SIGNED_OUT' ? null : (session?.user ?? storedUser()));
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
    // Refreshing the same student keeps the app on screen.
    const refreshing = userId !== null && loadedForRef.current === userId;
    if (!refreshing) {
      loadedForRef.current = null;
      setWorkspaceStatus('loading');
    }
    const reset = (keepShared: boolean) => {
      setProfileName('');
      setSchedule(INITIAL_SCHEDULE);
      setWeeklyClassesState([]);
      setCoursesState([]);
      setAttendanceLog({});
      setNotHeldLog({});
      setAttendanceStartState(dateKey(new Date()));
      if (!keepShared) setSharedResources(readSnapshot<ResourceItem[]>('notes', userId) ?? []);
      setRecentFiles(INITIAL_RECENT_FILES);
      if (!keepShared) setSharedNotices(readSnapshot<NoticeItem[]>('notices', userId) ?? []);
      setNoticeFlags({});
      setStudy(EMPTY_STUDY);
      setCalendarEvents(INITIAL_CALENDAR_EVENTS);
      setChecklist(INITIAL_CHECKLIST);
      setPreferences(DEFAULT_PREFERENCES);
    };
    if (!userId) {
      reset(false);
      setSyncedFor(null);
      return;
    }
    let cancelled = false;
    type Profile = { display_name: string; preferences: Json; workspace: Json; updated_at: string };
    const show = (data: Profile, keepShared: boolean) => {
      generationRef.current += 1;
      versionRef.current = data.updated_at;
      reset(keepShared);
      setProfileName(data.display_name);
      profileNameRef.current = data.display_name;
      const prefs = data.preferences;
      if (isRecord(prefs)) {
        setPreferences({
          classReminder: parseReminder(prefs['classReminder']),
          attendanceAlerts:
            typeof prefs['attendanceAlerts'] === 'boolean'
              ? prefs['attendanceAlerts']
              : DEFAULT_PREFERENCES.attendanceAlerts,
          uploadNotifications:
            typeof prefs['uploadNotifications'] === 'boolean'
              ? prefs['uploadNotifications']
              : DEFAULT_PREFERENCES.uploadNotifications,
          theme: parseTheme(prefs['theme']),
          unpinnedSubjects: Array.isArray(prefs['unpinnedSubjects'])
            ? prefs['unpinnedSubjects'].filter((code): code is string => typeof code === 'string')
            : [],
        });
      }
      const ws = data.workspace;
      if (isRecord(ws)) setStudy(sanitizeStudy(ws['study']));
      // Attendance is counted from the day the student first opens the app with a timetable.
      let startDefaulted = !isRecord(ws);
      if (isRecord(ws)) {
        if (Array.isArray(ws['schedule']))
          setSchedule(ws['schedule'] as unknown as ScheduleSession[]);
        // A timetable the student has never saved starts as the default one.
        if (Array.isArray(ws['weeklyClasses'])) setWeeklyClassesState(sanitizeClasses(ws['weeklyClasses']));
        else setWeeklyClassesState(DEFAULT_WEEKLY_CLASSES);
        if (Array.isArray(ws['courses'])) setCoursesState(sanitizeCourses(ws['courses']));
        else setCoursesState(DEFAULT_COURSES);
        setAttendanceLog(sanitizeAttendance(ws['attendanceLog'], new Date()));
        setNotHeldLog(sanitizeAttendance(ws['notHeldLog'], new Date()));
        if (isDateKey(ws['attendanceStart'])) setAttendanceStartState(ws['attendanceStart']);
        else startDefaulted = true;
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
      // A start day that was just chosen must be saved now, or it would restart tomorrow.
      skipSaveRef.current = !startDefaulted;
      setWorkspaceStatus('ready');
    };
    // What this device saw last goes on screen straight away.
    const cached = refreshing ? null : readSnapshot<Profile>('profile', userId);
    if (cached) show(cached, false);
    void (async () => {
      const result = await supabase
        .from('profiles')
        .select('display_name, preferences, workspace, updated_at')
        .eq('id', userId)
        .maybeSingle();
      if (cancelled) return;
      const data = result.data;
      if (!data) {
        // Never mark as loaded here: saving now would overwrite the stored workspace.
        if (!refreshing && !cached) setWorkspaceStatus('error');
        return;
      }
      if (cached) {
        await saveQueueRef.current;
        if (cancelled) return;
        // Unchanged, or saved from here since the request was made: the screen is already newest.
        const unchanged = data.updated_at === versionRef.current || versionRef.current !== cached.updated_at;
        if (!unchanged) {
          saveSnapshot('profile', userId, data);
          show(data, true);
        }
      } else {
        saveSnapshot('profile', userId, data);
        show(data, refreshing);
      }
      setSyncedFor(userId);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, reloadCount]);

  useEffect(() => {
    const onOnline = () => {
      setRetryCount((n) => n + 1);
      // Once the retried save has gone through, fetch what was missed.
      setTimeout(() => void saveQueueRef.current.then(() => setReloadCount((n) => n + 1)), 100);
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, []);

  // Coming back to the tab: pick up changes made on another device.
  useEffect(() => {
    if (!userId) return;
    const onVisible = async () => {
      if (document.visibilityState !== 'visible') return;
      // getUser asks the server, so a semester changed elsewhere shows up too.
      void supabase.auth.getUser().then(({ data }) => {
        if (data.user) setSemester(parseSemester(data.user.user_metadata['semester']));
      });
      await saveQueueRef.current;
      const { data } = await supabase
        .from('profiles')
        .select('updated_at')
        .eq('id', userId)
        .maybeSingle();
      if (data && loadedForRef.current === userId && data.updated_at !== versionRef.current) {
        setReloadCount((n) => n + 1);
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [userId]);

  useEffect(() => {
    setIsAdmin(false);
    if (!userId) return;
    let cancelled = false;
    void supabase.rpc('is_admin').then(({ data }) => {
      if (!cancelled) setIsAdmin(data === true);
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (userId) syncPush(userId).catch(console.error);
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
      schedule,
      weeklyClasses,
      courses,
      attendanceLog,
      notHeldLog,
      attendanceStart,
      recentFiles,
      noticeFlags,
      calendarEvents,
      checklist,
      study,
    } as unknown as Json;
    const prefs = preferences as unknown as NonNullable<Json>;
    const generation = generationRef.current;
    const snapshot = (updatedAt: string) =>
      saveSnapshot('profile', userId, {
        display_name: profileNameRef.current,
        preferences: prefs,
        workspace,
        updated_at: updatedAt,
      });
    snapshot(versionRef.current);
    saveQueueRef.current = saveQueueRef.current.then(async () => {
      if (generation !== generationRef.current) return;
      // Only writes if nobody else has saved since we loaded.
      const { data, error } = await supabase
        .from('profiles')
        .update({ workspace, preferences: prefs })
        .eq('id', userId)
        .eq('updated_at', versionRef.current)
        .select('updated_at')
        .maybeSingle();
      if (error) showToast('Could not save your changes. Check your connection.');
      else if (data) {
        versionRef.current = data.updated_at;
        snapshot(data.updated_at);
      }
      else {
        generationRef.current += 1;
        setReloadCount((n) => n + 1);
        showToast('Updated from another device. Please redo your last change.');
      }
    });
  }, [
    workspaceStatus,
    retryCount,
    userId,
    schedule,
    weeklyClasses,
    courses,
    attendanceLog,
    notHeldLog,
    attendanceStart,
    recentFiles,
    noticeFlags,
    calendarEvents,
    checklist,
    study,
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
        .select('id, author_id, item, created_at')
        .order('created_at', { ascending: false })
        .order('id')
        .range(from, from + 499);
      if (error) return null;
      if (data.length === 0) break;
      for (const row of data) {
        if (isRecord(row.item) && typeof row.item['title'] === 'string') {
          // The author comes from the table, not the JSON, so it can't be faked.
          rows.push({
            ...(row.item as unknown as NoticeItem),
            id: row.id,
            authorId: row.author_id,
            createdAt: row.created_at,
          });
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
          if (resourceRows) {
            setSharedResources(resourceRows);
            saveSnapshot('notes', userId, resourceRows);
          }
          if (noticeRows) {
            setSharedNotices(noticeRows);
            saveSnapshot('notices', userId, noticeRows);
          }
          if (resourceRows && noticeRows) setSharedLoadedFor(userId);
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
  }, [userId, reloadCount, loadSharedResources, loadSharedNotices]);

  // Live updates: a classmate's new, edited or deleted notice or note shows up here straight
  // away, and a new one pops an alert. This needs the realtime SQL (see supabase/setup.sql);
  // without it the lists still refresh when the tab is opened again.
  useEffect(() => {
    if (!userId) return;
    type Row = Record<string, unknown>;
    const noticeFrom = (row: Row): NoticeItem | null =>
      typeof row['id'] === 'string' && isRecord(row['item']) && typeof row['item']['title'] === 'string'
        ? ({
            ...(row['item'] as unknown as NoticeItem),
            id: row['id'],
            ...(typeof row['author_id'] === 'string' ? { authorId: row['author_id'] } : {}),
            ...(typeof row['created_at'] === 'string' ? { createdAt: row['created_at'] } : {}),
          } as NoticeItem)
        : null;

    const channel = supabase
      .channel('shared-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shared_notices' }, (payload) => {
        sharedEditsRef.current += 1;
        if (payload.eventType === 'DELETE') {
          const id = (payload.old as Row)['id'];
          if (typeof id === 'string') setSharedNotices((prev) => prev.filter((n) => n.id !== id));
          return;
        }
        const row = payload.new as Row;
        const notice = noticeFrom(row);
        if (!notice) return;
        if (payload.eventType === 'UPDATE') {
          setSharedNotices((prev) => prev.map((n) => (n.id === notice.id ? notice : n)));
          return;
        }
        setSharedNotices((prev) => (prev.some((n) => n.id === notice.id) ? prev : [notice, ...prev]));
        if (row['author_id'] !== userId) {
          pushAlert({
            kind: 'notice',
            heading: 'New notice posted',
            detail: `${notice.title} · ${notice.postedBy}`,
            to: 'notice-board',
          });
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'shared_resources' }, (payload) => {
        sharedEditsRef.current += 1;
        if (payload.eventType === 'DELETE') {
          const id = (payload.old as Row)['id'];
          if (typeof id === 'string') setSharedResources((prev) => prev.filter((r) => r.id !== id));
          return;
        }
        const item = toResourceItem(payload.new as SharedResourceRow, Date.now());
        if (!item) return;
        if (payload.eventType === 'UPDATE') {
          setSharedResources((prev) => prev.map((r) => (r.id === item.id ? item : r)));
          return;
        }
        setSharedResources((prev) => (prev.some((r) => r.id === item.id) ? prev : [item, ...prev]));
        if (item.ownerId !== userId) {
          pushAlert({
            kind: 'note',
            heading: 'New note shared',
            detail: `${item.title} · ${item.subject}`,
            to: 'subject-notes',
            subject: item.subject,
          });
        }
      })
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, pushAlert]);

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

  const updateSemester = useCallback(
    async (next: number) => {
      const { error } = await supabase.auth.updateUser({ data: { semester: next } });
      if (error) showToast('Could not save your semester. Check your connection.');
      else setSemester(next);
    },
    [showToast]
  );

  const signOut = useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    // Don't let a slow or missing network hold up signing out.
    await Promise.race([
      userId ? pausePush(userId).catch(console.error) : undefined,
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);
    await supabase.auth.signOut();
    // The next person on this device shouldn't inherit this student's saved images.
    await clearSavedImages();
    clearSnapshots();
  }, [queryClient, userId]);

  // Today's classes come from the weekly timetable once the student has added one.
  const todaySchedule = useMemo(
    () =>
      weeklyClasses.length > 0
        ? sessionsForDate(weeklyClasses, courses, parseKey(todayKey), attendanceLog, notHeldLog)
        : schedule,
    [weeklyClasses, courses, todayKey, attendanceLog, notHeldLog, schedule]
  );

  // Attendance per course, counted from the timetable. Null until the student has one.
  const attendanceTracker = useMemo<CourseAttendance[] | null>(
    () =>
      weeklyClasses.length > 0
        ? attendanceByCourse(weeklyClasses, courses, attendanceLog, attendanceStart, now, notHeldLog)
        : null,
    [weeklyClasses, courses, attendanceLog, notHeldLog, attendanceStart, now]
  );

  // The subjects shown everywhere are the ones the student is enrolled in.
  const subjects = useMemo(
    () => subjectsFrom(courses, attendanceTracker),
    [courses, attendanceTracker]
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
        if (next && !hasStarted(sessionId, timetableSession.time, new Date())) {
          showToast(`You can mark ${timetableSession.subjectCode} once it starts`);
          return;
        }
        setAttendanceLog((prev) => {
          const copy = { ...prev };
          if (next) copy[sessionId] = true;
          else delete copy[sessionId];
          return copy;
        });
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

  const toggleClassNotHeld = useCallback(
    (sessionId: string) => {
      const session = todaySchedule.find((s) => s.id === sessionId);
      if (!session || !sessionId.includes('|')) return;
      const next = !notHeldLog[sessionId];
      setNotHeldLog((prev) => {
        const copy = { ...prev };
        if (next) copy[sessionId] = true;
        else delete copy[sessionId];
        return copy;
      });
      // A class that didn't happen can't also have been attended.
      if (next) {
        setAttendanceLog((prev) => {
          const copy = { ...prev };
          delete copy[sessionId];
          return copy;
        });
      }
      showToast(
        next
          ? `${session.subjectCode} won't count towards attendance today`
          : `${session.subjectCode} counts towards attendance again`
      );
    },
    [todaySchedule, notHeldLog, showToast]
  );

  const markSession = useCallback(
    (sessionId: string, mark: 'attended' | 'not-held') => {
      const match = /^\d{4}-\d{2}-\d{2}\|.{1,40}$/.test(sessionId);
      if (!match) return;
      // A reminder sent ahead of a class can't mark it attended before it begins.
      if (mark === 'attended') {
        const start = weeklyClasses.find((c) => c.id === sessionId.slice(11))?.start;
        if (!start || !hasStarted(sessionId, start, new Date())) {
          showToast('You can mark attendance once the class starts');
          return;
        }
      }
      const set = (on: boolean) => (prev: Record<string, boolean>) => {
        const copy = { ...prev };
        if (on) copy[sessionId] = true;
        else delete copy[sessionId];
        return copy;
      };
      setAttendanceLog(set(mark === 'attended'));
      setNotHeldLog(set(mark === 'not-held'));
      showToast(mark === 'attended' ? 'Attendance recorded' : "Marked as class didn't happen");
    },
    [weeklyClasses, showToast]
  );

  const pastReminders = useMemo(() => {
    const since = new Date(now.getTime() - 86_400_000);
    return upcomingReminders(
      preferences.classReminder, weeklyClasses, courses, attendanceLog, notHeldLog, since
    ).filter((r) => Date.parse(r.send_at) <= now.getTime());
  }, [now, preferences.classReminder, weeklyClasses, courses, attendanceLog, notHeldLog]);

  // Keep the server's queue of class reminders in step with the timetable, marks and setting.
  const sentRemindersRef = useRef('');
  useEffect(() => {
    if (!userId || syncedFor !== userId) return;
    const timer = setTimeout(() => {
      const rows = upcomingReminders(
        preferences.classReminder, weeklyClasses, courses, attendanceLog, notHeldLog, new Date()
      );
      const signature = `${userId}:${JSON.stringify(rows)}`;
      if (signature === sentRemindersRef.current) return;
      // The function is newer than the generated Supabase types.
      void (supabase.rpc as unknown as (name: string, args: object) => PromiseLike<{ error: unknown }>)
        .call(supabase, 'set_class_reminders', { p_rows: rows })
        .then(({ error }) => {
          if (error) console.error(error);
          else sentRemindersRef.current = signature;
        });
    }, 1500);
    return () => clearTimeout(timer);
  }, [userId, syncedFor, preferences.classReminder, weeklyClasses, courses, attendanceLog, notHeldLog, todayKey]);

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
        pyq: { label: 'PYQ', tone: 'neutral' },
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
        meta: `${input.subject} · by ${uploader} · 1.2 MB`,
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
      setRecentFiles((prev) => withOpened(prev, recentEntryFor(newItem)));

      return newItem;
    },
    [userId, displayName, showToast]
  );

  const recordRecentFile = useCallback((item: ResourceItem) => {
    setRecentFiles((prev) => withOpened(prev, recentEntryFor(item)));
  }, []);

  const uploadResource = useCallback(
    async (input: {
      files: File[];
      subject: SubjectCode;
      category: ResourceCategory;
      title: string;
      topic?: string;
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
        for (const original of files) {
          const file = await shrinkImage(original);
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
          topic: input.topic,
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

  /** Adds a video or website to the shared library. No file goes to Drive. */
  const shareLink = useCallback(
    async (input: { url: string; subject: SubjectCode; title: string; topic?: string }) => {
      const url = safeUrl(input.url);
      if (!url || !userId) {
        showToast('Enter a valid web address.');
        return null;
      }
      const video = isYouTubeUrl(url);
      const badgeLabel = video ? 'Video' : 'Website';
      const site = new URL(url).hostname.replace(/^www\./, '');
      const item = {
        subject: input.subject,
        category: 'misc',
        badgeLabel,
        badgeTone: video ? 'youtube' : 'website',
        title: input.title || site,
        meta: `${input.subject} · by ${displayName} · ${site}`,
        previewMeta: `${input.subject} · ${badgeLabel} · ${displayName}`,
        previewBody: url,
        pageLabel: badgeLabel.toUpperCase(),
        fileName: '',
        externalUrl: url,
        ...(input.topic ? { topic: input.topic } : {}),
      };
      sharedEditsRef.current += 1;
      const { data, error } = await supabase
        .from('shared_resources')
        .insert({ uploader_id: userId, subject: input.subject, item })
        .select('id, uploader_id, item, created_at')
        .single();
      sharedEditsRef.current += 1;
      const saved = data && toResourceItem(data, Date.now());
      if (error || !saved) {
        showToast("Couldn't share that link. Please try again.");
        return null;
      }
      setSharedResources((prev) => [saved, ...prev.filter((r) => r.id !== saved.id)]);
      return saved.id;
    },
    [userId, displayName, showToast]
  );

  const deleteResource = useCallback(
    (id: string) => {
      const target = sharedResources.find((item) => item.id === id);
      if (!target || !(isAdmin || canDeleteResource(target, userId))) {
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
    [sharedResources, userId, isAdmin, showToast]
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

  const reportContent = useCallback(
    async (kind: 'note' | 'notice', id: string) => {
      const { error } = await supabase.from('content_reports').insert({ kind, target_id: id });
      // 23505: this student already reported it.
      if (!error || error.code === '23505') showToast('Reported. An admin will take a look.');
      else showToast("Couldn't send the report. Please try again.");
    },
    [showToast]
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
        ...(userId ? { authorId: userId } : {}),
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

  const canEditNotice = useCallback(
    (notice: NoticeItem) => Boolean(userId && notice.authorId === userId),
    [userId]
  );

  const updateNotice = useCallback(
    async (
      id: string,
      input: {
        category: NoticeCategory;
        subject: SubjectCode;
        title: string;
        body: string;
        date?: string | undefined;
      }
    ) => {
      const target = sharedNotices.find((n) => n.id === id);
      if (!target || !userId || target.authorId !== userId) {
        showToast('Only the student who posted this can edit it.');
        return false;
      }
      const labelMap: Record<NoticeCategory, string> = {
        exam: 'Final Exam',
        deadline: 'Deadline',
        dept: 'Departmental',
      };
      const { calendarDate: _oldDate, ...rest } = target;
      const updated: NoticeItem = {
        ...rest,
        category: input.category,
        categoryLabel: labelMap[input.category],
        subject: input.subject,
        title: input.title,
        body: input.body,
        dateLabel: input.date ? formatShortDate(input.date) : '',
        calendarChip: input.subject,
        ...(input.date ? { calendarDate: input.date } : {}),
      };
      setSharedNotices((prev) => prev.map((n) => (n.id === id ? updated : n)));
      sharedEditsRef.current += 1;
      try {
        const { error } = await supabase.rpc('edit_shared_notice', {
          notice_id: id,
          changes: {
            title: updated.title,
            body: updated.body,
            category: updated.category,
            categoryLabel: updated.categoryLabel,
            subject: updated.subject,
            dateLabel: updated.dateLabel,
            calendarDate: input.date ?? null,
            calendarChip: updated.calendarChip ?? null,
          },
        });
        if (error) {
          console.error(error);
          throw new Error(
            error.code === 'PGRST202' || error.code === '42883'
              ? 'Editing needs a one-time database update: run supabase/migrations/20261223000000_edit_shared_notice.sql.'
              : error.code === '42501'
                ? 'Only the student who posted this can edit it.'
                : "Couldn't save your changes. Please try again."
          );
        }
        showToast('Notice updated');
        return true;
      } catch (error) {
        setSharedNotices((prev) => prev.map((n) => (n.id === id ? target : n)));
        showToast(error instanceof Error ? error.message : "Couldn't save your changes.");
        return false;
      } finally {
        sharedEditsRef.current += 1;
      }
    },
    [sharedNotices, userId, showToast]
  );

  const deleteNotice = useCallback(
    async (id: string) => {
      const target = sharedNotices.find((n) => n.id === id);
      if (!target || !userId || (!isAdmin && target.authorId !== userId)) {
        showToast('Only the student who posted this can delete it.');
        return false;
      }
      setSharedNotices((prev) => prev.filter((n) => n.id !== id));
      sharedEditsRef.current += 1;
      try {
        // The database only lets an author delete their own notices; no row back means nothing was deleted.
        const { data, error } = await supabase.from('shared_notices').delete().eq('id', id).select('id');
        if (error || !data || data.length === 0) throw error ?? new Error('Nothing was deleted.');
        // This student's own pin of the notice goes too.
        setCalendarEvents((prev) => prev.filter((ev) => ev.id !== `cal-pin-${id}`));
        setNoticeFlags((prev) => {
          if (!(id in prev)) return prev;
          const { [id]: _removed, ...kept } = prev;
          return kept;
        });
        showToast('Notice deleted');
        return true;
      } catch (error) {
        console.error(error);
        setSharedNotices((prev) => (prev.some((n) => n.id === id) ? prev : [target, ...prev]));
        showToast("Couldn't delete the notice. Please try again.");
        return false;
      } finally {
        sharedEditsRef.current += 1;
      }
    },
    [sharedNotices, userId, isAdmin, showToast]
  );

  const deleteCalendarEvent = useCallback(
    (id: string) => {
      const target = calendarEvents.find((ev) => ev.id === id);
      if (!target) return;
      setCalendarEvents((prev) => prev.filter((ev) => ev.id !== id));
      if (id.startsWith('cal-pin-')) {
        // A pinned notice goes back to "Pin to calendar".
        const noticeId = id.slice('cal-pin-'.length);
        setNoticeFlags((prev) => {
          const flags = prev[noticeId];
          if (!flags?.pinnedToCalendar) return prev;
          return { ...prev, [noticeId]: { ...flags, pinnedToCalendar: false } };
        });
      } else {
        // An activity added here also put an item on the checklist; take that off too.
        const date = eventDate(target);
        setChecklist((prev) => {
          const at = prev.findIndex((item) => item.date === date && item.title === target.detail);
          return at === -1 ? prev : prev.filter((_, i) => i !== at);
        });
      }
      showToast('Removed from your calendar');
    },
    [calendarEvents, showToast]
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
    else if (authReady && !signedIn) applyTheme('light');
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

  // Institute dates are built in; only the student's own events are saved.
  const allCalendarEvents = useMemo(() => [...INSTITUTE_EVENTS, ...calendarEvents], [calendarEvents]);

  const value = useMemo<ScholarContextValue>(
    () => ({
      authReady,
      signedIn,
      userEmail,
      displayName,
      firstName,
      initials,
      signOut,
      semester,
      updateSemester,
      workspaceStatus,
      subjects,
      userId,
      sharedLoaded: userId !== null && sharedLoadedFor === userId,
      schedule: todaySchedule,
      weeklyClasses,
      courses,
      attendanceTracker,
      attendanceStart,
      resources,
      recentFiles,
      notices,
      calendarEvents: allCalendarEvents,
      checklist,
      preferences,
      toggleAttendance,
      markSession,
      synced: userId !== null && syncedFor === userId,
      pastReminders,
      toggleClassNotHeld,
      addResource,
      uploadResource,
      shareLink,
      isAdmin,
      study,
      toggleTopic,
      reportContent,
      deleteResource,
      recordRecentFile,
      renameResource,
      setWeeklyClasses,
      setCourses,
      canDelete,
      addNotice,
      canEditNotice,
      updateNotice,
      deleteNotice,
      deleteCalendarEvent,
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
      semester,
      updateSemester,
      workspaceStatus,
      subjects,
      userId,
      sharedLoadedFor,
      todaySchedule,
      weeklyClasses,
      courses,
      attendanceTracker,
      attendanceStart,
      resources,
      recentFiles,
      notices,
      calendarEvents,
      checklist,
      preferences,
      toggleAttendance,
      markSession,
      syncedFor,
      pastReminders,
      toggleClassNotHeld,
      addResource,
      uploadResource,
      shareLink,
      isAdmin,
      study,
      toggleTopic,
      reportContent,
      deleteResource,
      recordRecentFile,
      renameResource,
      setWeeklyClasses,
      setCourses,
      canDelete,
      addNotice,
      canEditNotice,
      updateNotice,
      deleteNotice,
      deleteCalendarEvent,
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
      <LiveAlerts alerts={liveAlerts} onDismiss={dismissAlert} />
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
