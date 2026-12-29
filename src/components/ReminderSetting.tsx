import { useScholar } from './ScholarProvider';
import { Dropdown } from './Dropdown';
import { Switch } from './ui/switch';
import { REMINDER_MINUTES, type ReminderSetting as Setting } from '@/lib/class-reminders';

/** Profile preference: a notification around each class, to mark attendance from. */
export function ReminderSetting() {
  const { preferences, updatePreferences } = useScholar();
  const reminder = preferences.classReminder;
  const change = (patch: Partial<Setting>) => updatePreferences({ classReminder: { ...reminder, ...patch } });

  return (
    <div className="flex flex-col gap-3 p-3 rounded border border-light-outline-variant bg-light-surface">
      <label className="flex items-center justify-between gap-4 cursor-pointer">
        <span>
          <span className="block font-label text-label-lg text-light-on-surface">Attendance reminders</span>
          <span className="block font-body text-body-sm text-light-on-surface-variant">
            Needs push notifications on this device.
          </span>
        </span>
        <Switch checked={reminder.on} onCheckedChange={(on) => change({ on })} />
      </label>
      {reminder.on && (
        <div className="flex flex-wrap items-center gap-2 font-body text-body-md text-light-on-surface">
          <span>Remind me</span>
          <Dropdown
            label="Minutes"
            value={String(reminder.minutes)}
            onChange={(value) => change({ minutes: Number(value) })}
            groups={[{ options: REMINDER_MINUTES.map((n) => ({ value: String(n), label: `${n} min` })) }]}
          />
          <Dropdown
            label="Before or after"
            value={reminder.when}
            onChange={(value) => change({ when: value === 'before' ? 'before' : 'after' })}
            groups={[{ options: [{ value: 'before', label: 'before' }, { value: 'after', label: 'after' }] }]}
          />
          <span>{reminder.when === 'before' ? 'a class starts' : 'a class ends'}</span>
        </div>
      )}
    </div>
  );
}
