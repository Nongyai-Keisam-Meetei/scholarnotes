import { NotificationBell } from './NotificationBell';
import { Logo } from './Logo';
import { FilledTabIcon } from './FilledTabIcon';
import { dateKey, eventDate, eventEnd, formatShortDate } from '@/lib/dates';
import { Link } from '@tanstack/react-router';
import { useNavigate } from '@tanstack/react-router';
import { motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  Calendar,
  ChevronRight,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  UserRound,
} from 'lucide-react';
import { createContext, useContext, useLayoutEffect, useMemo, useEffect, useRef } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { useScholar } from './ScholarProvider';
import { useUnread } from '@/lib/unread';
import { useSidebarCollapsed } from '@/lib/sidebar';
import { SubjectIcon } from './SubjectIcon';
import { UnifiedSearchModal } from './UnifiedSearchModal';

export type ActiveNav =
  | 'dashboard'
  | 'subject-notes'
  | 'notice-board'
  | 'calendar'
  | 'syllabus'
  | 'profile';

/** The bottom-menu tab shown last, so the highlight can slide from it when the screen changes. */
let lastMobileTabIndex: number | null = null;

interface AppShellProps {
  activeNav: ActiveNav;
  children: React.ReactNode;
  showSidebarWidgets?: boolean;
}

/** True inside the shell that stays on screen, so a page's own AppShell adds nothing. */
const InShell = createContext(false);

export function AppShell(props: AppShellProps) {
  return useContext(InShell) ? <>{props.children}</> : <Shell {...props} />;
}

const NAV_BY_PATH: Record<string, ActiveNav> = {
  '/': 'dashboard',
  '/subject-notes': 'subject-notes',
  '/notice-board': 'notice-board',
  '/calendar': 'calendar',
  '/syllabus': 'syllabus',
  '/profile': 'profile',
};

/** One set of navigation bars for every page: only the content inside them changes. */
export function PersistentShell({ children }: { children: React.ReactNode }) {
  // The address changes as soon as a link is tapped, so the highlight moves straight away.
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <Shell activeNav={NAV_BY_PATH[path] ?? 'dashboard'} showSidebarWidgets={path !== '/profile'}>
      <InShell.Provider value={true}>{children}</InShell.Provider>
    </Shell>
  );
}

function Shell({
  activeNav,
  children,
  showSidebarWidgets = true,
}: AppShellProps) {
  const navigate = useNavigate();
  const still = useReducedMotion();
  // A short fade of the content alone. It never blocks a tap on the bars.
  const contentRef = useRef<HTMLElement>(null);
  const shownPath = useRouterState({ select: (s) => s.resolvedLocation?.pathname });
  useLayoutEffect(() => {
    if (!still) contentRef.current?.animate?.([{ opacity: 0.35 }, { opacity: 1 }], { duration: 140, easing: 'ease-out' });
  }, [shownPath, still]);
  const [collapsed, toggleCollapsed] = useSidebarCollapsed();
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  const {
    subjects,
    getSubjectFileCount,
    signOut,
    displayName,
    initials,
    userEmail,
    openSearch,
    semester,
  } = useScholar();

  const pinnedSubjects = subjects.filter((s) => s.pinned);

  const { userId, sharedLoaded, resources, notices } = useScholar();
  // Other people's items; your own uploads and posts are never "new" to you.
  const noteIds = useMemo(
    () => (sharedLoaded ? resources.filter((r) => r.ownerId !== userId).map((r) => r.id) : null),
    [sharedLoaded, resources, userId]
  );
  const noticeIds = useMemo(
    () => (sharedLoaded ? notices.filter((n) => n.authorId !== userId).map((n) => n.id) : null),
    [sharedLoaded, notices, userId]
  );
  const unread: Partial<Record<ActiveNav, number>> = {
    'subject-notes': useUnread(userId, 'notes', noteIds, activeNav === 'subject-notes'),
    'notice-board': useUnread(userId, 'notices', noticeIds, activeNav === 'notice-board'),
  };

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: '/auth', replace: true });
  };

  const navItems: {
    key: Exclude<ActiveNav, 'profile' | 'syllabus'>;
    label: string;
    href: '/' | '/subject-notes' | '/notice-board' | '/calendar';
    icon: React.ReactNode;
  }[] = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      href: '/',
      icon: <LayoutDashboard className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />,
    },
    {
      key: 'subject-notes',
      label: 'Subject Notes',
      href: '/subject-notes',
      icon: <FolderOpen className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />,
    },
    {
      key: 'notice-board',
      label: 'Notice Board',
      href: '/notice-board',
      icon: <Megaphone className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />,
    },
    {
      key: 'calendar',
      label: 'Calendar',
      href: '/calendar',
      icon: <Calendar className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />,
    },
  ];

  const mobileLabels: Record<Exclude<ActiveNav, 'profile' | 'syllabus'>, string> = {
    dashboard: 'Home',
    'subject-notes': 'Notes',
    'notice-board': 'Notices',
    calendar: 'Calendar',
  };
  const mobileTabs: {
    key: ActiveNav;
    label: string;
    href: '/' | '/subject-notes' | '/notice-board' | '/calendar' | '/profile';
    icon: React.ReactNode;
  }[] = [
    ...navItems.map((item) => ({
      key: item.key,
      label: mobileLabels[item.key],
      href: item.href,
      icon: item.icon,
    })),
    {
      key: 'profile',
      label: 'Profile',
      href: '/profile',
      icon: <UserRound className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />,
    },
  ];

  const activeTabIndex = Math.max(
    0,
    // The syllabus is opened from Notes on phones, so that tab stays lit.
    mobileTabs.findIndex((tab) => tab.key === (activeNav === 'syllabus' ? 'subject-notes' : activeNav))
  );
  const previousTabIndex = lastMobileTabIndex ?? activeTabIndex;
  useEffect(() => {
    lastMobileTabIndex = activeTabIndex;
  }, [activeTabIndex]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Phone / tablet top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 bg-light-surface-container-low border-b border-light-outline-variant">
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <Logo className="w-8 h-8" />
          <span className="font-headline text-title-md text-light-on-surface truncate">
            Scholar Notes
          </span>
        </Link>
        <div className="flex items-center gap-2 shrink-0">
          {/* On small screens the page search bar is hidden; this icon opens the same search. */}
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search everything"
            title="Search"
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-secondary shrink-0 transition-transform duration-150 active:scale-90 motion-reduce:transform-none"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>
          <NotificationBell />
        </div>
      </header>

      {/* Persistent Side Navigation (desktop) */}
      <aside
        className={`hidden lg:flex lg:sticky lg:top-0 lg:self-start shrink-0 h-screen bg-light-surface-container-low border-r border-light-outline-variant flex-col gap-4 transition-[width,padding] duration-200 motion-reduce:transition-none ${
          collapsed ? 'w-18 px-3 py-5' : 'w-68 p-5'
        }`}
      >
        <div className={`flex shrink-0 items-center gap-2 ${collapsed ? 'flex-col' : 'justify-between'}`}>
          {/* Brand Mark */}
          <Link to="/" aria-label="Scholar Notes home" className="flex min-w-0 items-center gap-3 group">
            <Logo className="w-9 h-9 shrink-0" />
            <div className={collapsed ? 'hidden' : 'min-w-0'}>
              <div className="font-headline text-title-md text-light-on-surface leading-tight">
                Scholar Notes
              </div>
              <div className="font-mono text-label-sm text-light-on-surface-variant">
                {semester ? `Semester ${semester}` : 'Study workspace'}
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label={toggleLabel}
            aria-expanded={!collapsed}
            title={toggleLabel}
            className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Only this middle part scrolls when the window is short. */}
        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none flex flex-col gap-6">
          {/* Primary Navigation */}
          <nav
            aria-label="Primary"
            className="flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <Link
                  key={item.key}
                  to={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''} px-3 py-2.5 rounded transition-colors duration-100 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                  }`}
                >
                  {item.icon}
                  <span className={collapsed ? 'sr-only' : 'font-label text-label-lg whitespace-nowrap'}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
            <Link
              to="/syllabus"
              aria-current={activeNav === 'syllabus' ? 'page' : undefined}
              title={collapsed ? 'Syllabus' : undefined}
              className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''} px-3 py-2.5 rounded transition-colors duration-100 whitespace-nowrap shrink-0 ${
                activeNav === 'syllabus'
                  ? 'bg-light-secondary text-light-on-secondary'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
              }`}
            >
              <BookOpen className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              <span className={collapsed ? 'sr-only' : 'font-label text-label-lg'}>Syllabus</span>
            </Link>
          </nav>

          {showSidebarWidgets && !collapsed && (
            <>
              {/* Subjects from the weekly timetable */}
              <div className="hidden lg:flex shrink-0 flex-col gap-2 pt-4 border-t border-light-outline-variant">
                <div className="flex items-center justify-between px-1">
                  <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                    Subjects
                  </span>
                  <Link
                    to="/subject-notes"
                    className="font-label text-label-sm text-light-secondary hover:underline"
                  >
                    All
                  </Link>
                </div>
                <div className="flex flex-col gap-1">
                  {pinnedSubjects.map((sub) => (
                    <Link
                      key={sub.code}
                      to="/subject-notes" search={{ subject: sub.code }}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded hover:bg-light-surface-container transition-colors"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <SubjectIcon
                          name={sub.icon}
                          className="w-4 h-4 text-light-secondary shrink-0"
                        />
                        <span className="font-label text-label-md text-light-on-surface truncate">
                          {sub.sidebarLabel}
                        </span>
                      </div>
                      <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                        {getSubjectFileCount(sub.code)}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Upcoming Deadlines Widget */}
              <div className="hidden lg:flex shrink-0 flex-col gap-2.5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                    Due soon
                  </span>
                  <Link
                    to="/calendar"
                    className="font-label text-label-sm text-light-secondary hover:underline"
                  >
                    Calendar
                  </Link>
                </div>
                <DueSoon />
              </div>
            </>
          )}
        </div>

          {/* Profile, pinned to the bottom so it is always in view */}
          <div className="shrink-0 pt-4 border-t border-light-outline-variant flex flex-col gap-3">
            {collapsed ? (
              <div className="flex flex-col items-center gap-2">
                <Link
                  to="/profile"
                  aria-current={activeNav === 'profile' ? 'page' : undefined}
                  aria-label={`Profile: ${displayName}`}
                  title={displayName}
                  className={`w-9 h-9 text-label-md font-label rounded-full flex items-center justify-center bg-light-secondary-container text-light-on-secondary-container border ${
                    activeNav === 'profile' ? 'border-light-secondary' : 'border-light-outline-variant'
                  }`}
                >
                  {initials}
                </Link>
                {activeNav !== 'profile' && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    aria-label="Sign out"
                    title="Sign out"
                    className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            ) : activeNav === 'profile' ? (
              <Link
                to="/profile"
                aria-current="page"
                className="flex items-center justify-between gap-2 p-2 rounded bg-light-secondary-container text-light-on-secondary-container"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                  aria-hidden="true"
                  className="w-9 h-9 text-label-md font-label rounded-full flex items-center justify-center bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant shrink-0"
                >
                  {initials}
                </span>
                  <div className="min-w-0">
                    <div className="font-title text-title-md truncate">
                      {displayName}
                    </div>
                    <div className="font-mono text-label-sm text-light-on-surface-variant truncate">
                      Profile &amp; Auth
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
              </Link>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <Link
                  to="/profile"
                  className="flex items-center gap-3 min-w-0 hover:opacity-80 transition-opacity"
                >
                  <span
                  aria-hidden="true"
                  className="w-9 h-9 text-label-md font-label rounded-full flex items-center justify-center bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant shrink-0"
                >
                  {initials}
                </span>
                  <div className="min-w-0">
                    <div className="font-title text-title-md text-light-on-surface truncate">
                      {displayName}
                    </div>
                    <div className="font-mono text-label-sm text-light-on-surface-variant truncate">
                      {userEmail}
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container transition-colors duration-100 shrink-0"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
      </aside>

      <main ref={contentRef} className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-28 sm:pb-28 lg:pb-24 flex flex-col gap-6">
        {children}
      </main>

      {/* Phone / tablet bottom tab bar */}
      <nav
        aria-label="Primary"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="relative grid grid-cols-5">
          <motion.li
            aria-hidden="true"
            data-testid="tab-highlight"
            className="absolute top-2 left-0 w-1/5 h-7 flex justify-center pointer-events-none"
            initial={{ x: `${previousTabIndex * 100}%` }}
            animate={{ x: `${activeTabIndex * 100}%` }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          >
            <span className="block w-12 h-full rounded-full bg-light-secondary-container" />
          </motion.li>
          {mobileTabs.map((tab, index) => {
            const isActive = activeNav === tab.key;
            const isLit = index === activeTabIndex;
            const wasLit = index === previousTabIndex;
            return (
              <li key={tab.key} className="min-w-0">
                <Link
                  to={tab.href}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={unread[tab.key] ? `${tab.label}, ${unread[tab.key]} unread` : undefined}
                  className={`relative flex flex-col items-center gap-1 pt-2 pb-2 min-h-14 transition-colors duration-200 ${
                    isLit
                      ? 'text-light-secondary'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  <span className="relative flex items-center justify-center w-12 h-7">
                    <span className="relative flex">
                      <motion.span
                        className="flex"
                        initial={{ opacity: wasLit ? 0 : 1 }}
                        animate={{ opacity: isLit ? 0 : 1 }}
                        transition={{ duration: still ? 0 : 0.12, delay: still || !isLit ? 0 : 0.22 }}
                      >
                        {tab.icon}
                      </motion.span>
                      {/* The solid icon rises into the outline, and drains when you leave. */}
                      <motion.span
                        className="absolute inset-0 flex"
                        initial={{ clipPath: wasLit ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)' }}
                        animate={{ clipPath: isLit ? 'inset(0% 0 0 0)' : 'inset(100% 0 0 0)' }}
                        transition={{ duration: still ? 0 : 0.3, ease: 'easeOut' }}
                      >
                        <FilledTabIcon tab={tab.key} />
                      </motion.span>
                    </span>
                    {Boolean(unread[tab.key]) && (
                      <span
                        aria-hidden="true"
                        className="absolute -top-0.5 right-0.5 min-w-4 h-4 px-1 rounded-full bg-light-error text-light-on-error font-mono text-[10px] leading-4 text-center tabular-nums"
                      >
                        {unread[tab.key]! > 99 ? '99+' : unread[tab.key]}
                      </span>
                    )}
                  </span>
                  <span className="font-label text-label-sm truncate max-w-full px-1">
                    {tab.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <UnifiedSearchModal />
    </div>
  );
}

function DueSoon() {
  const { calendarEvents } = useScholar();
  const today = dateKey(new Date());
  const items = calendarEvents
    .filter((ev) => ev.type !== 'session' && ev.type !== 'holiday' && eventEnd(ev) >= today)
    .sort((a, b) => eventDate(a).localeCompare(eventDate(b)))
    .slice(0, 2);
  if (items.length === 0)
    return (
      <p className="font-body text-body-sm text-light-on-surface-variant">
        Nothing due yet
      </p>
    );
  return (
    <div className="flex flex-col gap-2">
      {items.map((ev) => (
        <Link
          key={ev.id}
          to="/calendar"
          className="flex flex-col gap-0.5 hover:opacity-80 transition-opacity"
        >
          <span className="font-label text-label-md text-light-on-surface truncate">
            {ev.detail}
          </span>
          <span className="font-mono text-label-sm text-light-secondary">
            {eventDate(ev) <= today ? 'Today' : formatShortDate(eventDate(ev))}
          </span>
        </Link>
      ))}
    </div>
  );
}