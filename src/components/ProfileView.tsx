import { Link } from '@tanstack/react-router';
import { useNavigate } from '@tanstack/react-router';
import { LogOut } from 'lucide-react';
import { AppShell } from './AppShell';
import { PushSetting } from './PushSetting';
import { useScholar } from './ScholarProvider';
import { WeeklyScheduleEditor } from './WeeklyScheduleEditor';
import type { ThemeName } from '@/lib/theme';

const THEME_OPTIONS: { value: ThemeName; label: string; hint: string }[] = [
  { value: 'standard', label: 'Standard', hint: 'The original paper look.' },
  { value: 'clay', label: 'Clay', hint: 'Light, soft and rounded.' },
  { value: 'glass', label: 'Glass', hint: 'Dark with frosted panels.' },
];

export function ProfileView() {
  const navigate = useNavigate();
  const {
    subjects,
    userEmail,
    displayName,
    initials,
    preferences,
    updatePreferences,
    signOut,
  } = useScholar();

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: '/auth', replace: true });
  };

  return (
    <AppShell activeNav="profile" showSidebarWidgets={false}>
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-light-outline-variant pb-6">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">
            Student Account · 1st Year 
          </p>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Profile &amp; Preferences
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-error hover:bg-light-error-container transition-colors duration-100 whitespace-nowrap"
          >
            <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="font-label text-label-lg">Sign out</span>
          </button>
        </div>
      </header>

      {/* Profile Content */}
      <div className="max-w-4xl flex flex-col gap-6">
        <section
          aria-label="Student profile"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 flex flex-col gap-6"
        >
          {/* Profile Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-outline-variant pb-6">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="w-16 h-16 text-title-lg font-label rounded-full flex items-center justify-center bg-light-secondary-container text-light-on-secondary-container border border-light-outline-variant shrink-0"
              >
                {initials}
              </span>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {displayName}
                  </h2>
                  <span className="font-mono text-label-sm px-2.5 py-0.5 rounded-sm bg-pale-sky text-light-on-secondary-container">
                    Active Session
                  </span>
                </div>
                <p className="font-mono text-body-sm text-light-on-surface-variant">
                  {userEmail}
                </p>
              </div>
            </div>
          </div>

          {/* Enrolled Subjects */}
          <div className="flex flex-col gap-3">
            <h3 className="font-headline text-title-md text-light-on-surface">
              Enrolled subjects · Fall &apos;26
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {subjects.map((sub) => {
                const pct = sub.total ? Math.round((sub.attended / sub.total) * 100) : 0;
                const below = pct < 80;
                const chipClass = below
                  ? 'bg-light-error-container text-light-on-error-container'
                  : sub.tone === 'icy-blue'
                    ? 'bg-icy-blue text-light-on-tertiary-container'
                    : 'bg-pale-sky text-light-on-secondary-container';
                return (
                  <Link
                    key={sub.code}
                    to="/subject-notes" search={{ subject: sub.code }}
                    className="p-3.5 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary flex items-center justify-between gap-3 transition-colors duration-100"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-label-sm text-light-secondary">
                        {sub.code}
                      </div>
                      <div className="font-title text-title-md text-light-on-surface truncate">
                        {sub.name}
                      </div>
                    </div>
                    <span
                      className={`font-mono text-label-sm px-2 py-0.5 rounded-sm shrink-0 tabular-nums whitespace-nowrap ${chipClass}`}
                    >
                      {pct}% att.
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          <WeeklyScheduleEditor />

          {/* Theme */}
          <div className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant">
            <h3
              id="theme-heading"
              className="font-headline text-title-md text-light-on-surface"
            >
              Theme
            </h3>
            <div
              role="radiogroup"
              aria-labelledby="theme-heading"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              {THEME_OPTIONS.map((option) => {
                const selected = preferences.theme === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex flex-col gap-2 p-3 rounded border bg-light-surface cursor-pointer transition-colors duration-100 has-focus-visible:outline-2 has-focus-visible:outline-light-secondary ${
                      selected
                        ? 'border-light-secondary ring-1 ring-light-secondary'
                        : 'border-light-outline-variant hover:border-light-outline'
                    }`}
                  >
                    <input
                      type="radio"
                      name="theme"
                      value={option.value}
                      checked={selected}
                      onChange={() => updatePreferences({ theme: option.value })}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`theme-swatch theme-swatch-${option.value}`}
                    />
                    <span className="flex flex-col">
                      <span className="font-label text-label-lg text-light-on-surface">
                        {option.label}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {option.hint}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Study & Notification Preferences */}
          <div className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant">
            <h3 className="font-headline text-title-md text-light-on-surface">
              Workspace preferences
            </h3>
            <PushSetting />
            <label className="flex items-center justify-between gap-4 p-3 rounded border border-light-outline-variant bg-light-surface cursor-pointer hover:bg-light-surface-container-low transition-colors">
              <div>
                <div className="font-label text-label-lg text-light-on-surface">
                  Attendance threshold alerts
                </div>
                <div className="font-body text-body-sm text-light-on-surface-variant">
                  Warn when any class drops below 80% attendance.
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.attendanceAlerts}
                onChange={(e) =>
                  updatePreferences({ attendanceAlerts: e.target.checked })
                }
                className="rounded-sm border-light-outline text-light-primary focus:ring-0"
              />
            </label>
            <label className="flex items-center justify-between gap-4 p-3 rounded border border-light-outline-variant bg-light-surface cursor-pointer hover:bg-light-surface-container-low transition-colors">
              <div>
                <div className="font-label text-label-lg text-light-on-surface">
                  New cohort note uploads
                </div>
                <div className="font-body text-body-sm text-light-on-surface-variant">
                  Notify when classmates upload slides or notes to your
                  subjects.
                </div>
              </div>
              <input
                type="checkbox"
                checked={preferences.uploadNotifications}
                onChange={(e) =>
                  updatePreferences({ uploadNotifications: e.target.checked })
                }
                className="rounded-sm border-light-outline text-light-primary focus:ring-0"
              />
            </label>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
