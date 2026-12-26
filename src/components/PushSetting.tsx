import { useEffect, useState } from 'react';
import { disablePush, enablePush, pushState, type PushState } from '@/lib/push';
import { useScholar } from './ScholarProvider';

const HINTS: Record<PushState, string> = {
  unconfigured: 'Not set up yet: VITE_VAPID_PUBLIC_KEY is missing.',
  unsupported: "This browser doesn't support push notifications.",
  'needs-install':
    'On iPhone or iPad: tap Share, then Add to Home Screen, and open the app from that icon.',
  blocked: "Notifications are blocked. Allow them in your browser's site settings.",
  off: 'Get new notices and uploads even when the app is closed.',
  on: 'This device gets new notices and uploads.',
};

export function PushSetting() {
  const { showToast } = useScholar();
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    pushState().then(setState).catch(console.error);
  }, []);

  const toggle = async (on: boolean) => {
    setBusy(true);
    try {
      if (on) setState(await enablePush());
      else {
        await disablePush();
        setState('off');
      }
    } catch (error) {
      console.error(error);
      showToast("Couldn't change notifications. Please try again.");
      setState(await pushState());
    } finally {
      setBusy(false);
    }
  };

  return (
    <label className="flex items-center justify-between gap-4 p-3 rounded border border-light-outline-variant bg-light-surface cursor-pointer hover:bg-light-surface-container-low transition-colors">
      <div>
        <div className="font-label text-label-lg text-light-on-surface">
          Push notifications on this device
        </div>
        <div className="font-body text-body-sm text-light-on-surface-variant">
          {state ? HINTS[state] : 'Checking…'}
        </div>
      </div>
      <input
        type="checkbox"
        checked={state === 'on'}
        disabled={busy || (state !== 'on' && state !== 'off')}
        onChange={(e) => void toggle(e.target.checked)}
        className="rounded-sm border-light-outline text-light-primary focus:ring-0"
      />
    </label>
  );
}
