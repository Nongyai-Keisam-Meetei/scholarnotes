import { useScholar } from './ScholarProvider';
import { Dropdown } from './Dropdown';
import { Switch } from './ui/switch';
import { ATTENDANCE_DELAY_MINUTES, REMINDER_MINUTES, type ReminderSetting as Setting } from '@/lib/class-reminders';

const card = 'flex flex-col gap-3 p-3 rounded border border-light-outline-variant bg-light-surface';
const title = 'block font-label text-label-lg text-light-on-surface';
const hint = 'block font-body text-body-sm text-light-on-surface-variant';

/** Profile preferences: a notification before each class, and one if attendance isn't marked. */
export function ReminderSetting() {
  const { preferences, updatePreferences } = useScholar();
  const reminder = preferences.classReminder;
  const change = (patch: Partial<Setting>) => updatePreferences({ classReminder: { ...reminder, ...patch } });

  return (
    <>
      <div className={card}>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span>
            <span className={title}>Attendance reminders</span>
            <span className={hint}>
              “Forgot to mark attendance?” {ATTENDANCE_DELAY_MINUTES} minutes after an unmarked class.
            </span>
          </span>
          <Switch checked={reminder.on} onCheckedChange={(on) => change({ on })} />
        </label>
      </div>
      <div className={card}>
        <label className="flex items-center justify-between gap-4 cursor-pointer">
          <span>
            <span className={title}>Upcoming class reminders</span>
            <span className={hint}>Needs push notifications on this device.</span>
          </span>
          <Switch checked={reminder.before} onCheckedChange={(before) => change({ before })} />
        </label>
        {reminder.before && (
          <div className="flex flex-wrap items-center gap-2 font-body text-body-md text-light-on-surface">
            <span>Remind me in</span>
            <Dropdown
              label="Minutes"
              value={String(reminder.minutes)}
              onChange={(value) => change({ minutes: Number(value) })}
              groups={[{ options: REMINDER_MINUTES.map((n) => ({ value: String(n), label: `${n} min` })) }]}
            />
            <span>before class</span>
          </div>
        )}
      </div>
    </>
  );
}
