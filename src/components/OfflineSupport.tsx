import { useEffect, useSyncExternalStore } from 'react';
import { useRouter } from '@tanstack/react-router';
import { WifiOff } from 'lucide-react';

const PAGES = ['/', '/subject-notes', '/calendar', '/notice-board', '/profile', '/syllabus'] as const;

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

/** Gets every page ready ahead of time and shows a notice while there is no connection. */
export function OfflineSupport() {
  const router = useRouter();
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);

  useEffect(() => {
    const prepare = async () => {
      // Load each page's code now, so the first tap on it doesn't have to wait.
      await Promise.allSettled(PAGES.map((to) => router.preloadRoute({ to })));
      if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
      await navigator.serviceWorker.register('/sw.js');
      const registration = await navigator.serviceWorker.ready;
      // Files fetched before the service worker took over still need saving.
      const urls = performance.getEntriesByType('resource').map((entry) => entry.name);
      registration.active?.postMessage({ type: 'cache', urls });
      // Save the whole app; only files that are new since last time are downloaded.
      registration.active?.postMessage({ type: 'sync' });
      // Ask the browser not to clear the saved copy when space runs low.
      void navigator.storage?.persist?.();
    };
    const timer = setTimeout(() => void prepare().catch(console.error), 800);
    const resync = () => navigator.serviceWorker?.controller?.postMessage({ type: 'sync' });
    window.addEventListener('online', resync);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('online', resync);
    };
  }, [router]);

  if (online) return null;
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-4 z-[60] flex justify-center px-4"
    >
      <p className="flex items-center gap-2 rounded-full bg-light-inverse-surface px-4 py-2 font-label text-label-md text-light-inverse-on-surface shadow-lg">
        <WifiOff className="w-4 h-4" aria-hidden="true" />
        You’re offline! You may miss new updates.
      </p>
    </div>
  );
}
