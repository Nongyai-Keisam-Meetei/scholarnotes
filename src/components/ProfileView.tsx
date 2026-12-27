import { Link } from '@tanstack/react-router';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { ChevronDown, LogOut } from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';
import { AppShell } from './AppShell';
import { PushSetting } from './PushSetting';
import { useScholar } from './ScholarProvider';
import { WeeklyScheduleEditor } from './WeeklyScheduleEditor';
import { SEMESTERS } from '@/lib/semester';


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
    semester,
    updateSemester,
  } = useScholar();

  const [confirmingSignOut, setConfirmingSignOut] = useState(false);

  const handleSignOut = async () => {
    setConfirmingSignOut(false);
    await signOut();
    navigate({ to: '/auth', replace: true });
  };

  return (
    <AppShell activeNav="profile" showSidebarWidgets={false}>
      {/* Page Header */}
      <header className="flex flex-col gap-1 border-b border-light-outline-variant pb-6">
        <p className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">
          Student Account{semester ? ` · Year ${Math.ceil(semester / 2)}` : ''}
        </p>
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-headline text-headline-lg text-light-on-surface min-w-0">
            Profile &amp; Preferences
          </h1>
          <button
            type="button"
            onClick={() => setConfirmingSignOut(true)}
            className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-light-error text-light-on-error hover:opacity-90 whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="font-label text-label-md">Sign out</span>
          </button>
        </div>
      </header>

      {confirmingSignOut && (
        <ConfirmDialog
          title="Sign out?"
          message="You'll need to sign in again, and this device will stop getting notifications."
          confirmLabel="Sign out"
          onConfirm={() => void handleSignOut()}
          onCancel={() => setConfirmingSignOut(false)}
        />
      )}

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

          <label className="flex items-center justify-between gap-3">
            <span className="font-headline text-title-md text-light-on-surface">Semester</span>
            <select
              value={semester ?? ''}
              onChange={(e) => void updateSemester(Number(e.target.value))}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface"
            >
              <option value="" disabled>
                Not set
              </option>
              {SEMESTERS.map((n) => (
                <option key={n} value={n}>
                  Semester {n}
                </option>
              ))}
            </select>
          </label>

          {/* Enrolled Subjects */}
          <details className="group">
            <summary className="flex items-center justify-between gap-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <h3 className="font-headline text-title-md text-light-on-surface">
                Enrolled subjects{semester ? ` · Semester ${semester}` : ''}
              </h3>
              <span className="flex items-center gap-2 font-mono text-label-sm text-light-on-surface-variant">
                {subjects.length}
                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" aria-hidden="true" />
              </span>
            </summary>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3">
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
                    className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-secondary flex items-center justify-between gap-3 transition-colors duration-100"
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
          </details>

          <WeeklyScheduleEditor />

          {/* Theme */}
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="font-headline text-title-md text-light-on-surface">Dark mode</span>
            <input
              type="checkbox"
              checked={preferences.theme === 'dark'}
              onChange={(e) => updatePreferences({ theme: e.target.checked ? 'dark' : 'light' })}
              className="w-5 h-5"
            />
          </label>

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
