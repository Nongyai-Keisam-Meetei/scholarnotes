import { useEffect, useState } from 'react';
import { useScholar } from './ScholarProvider';

/** Applies the button pressed on a class reminder, which opens the app with it in the address. */
export function ReminderAction() {
  const { synced, markSession } = useScholar();
  const [request] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const mark = params.get('mark');
    const session = params.get('session');
    return session && (mark === 'attended' || mark === 'not-held') ? { session, mark } as const : null;
  });
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Marking waits for the latest saved data, or the change could be overwritten by it.
    if (!request || done || !synced) return;
    markSession(request.session, request.mark);
    setDone(true);
    window.history.replaceState(window.history.state, '', window.location.pathname);
  }, [request, done, synced, markSession]);

  return null;
}
