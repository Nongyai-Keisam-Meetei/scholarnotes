import { useCallback, useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';

import { supabase } from '@/integrations/supabase/client';
import { useScholar } from './ScholarProvider';

interface Report {
  id: string;
  kind: string;
  target_id: string;
}

const button = 'rounded border border-light-outline-variant px-3 py-1 font-label text-label-md';

/** What students have reported. Only admins can read the reports. */
export function ReportsPanel() {
  const { resources, notices, deleteResource, deleteNotice } = useScholar();
  const [reports, setReports] = useState<Report[] | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('content_reports')
      .select('id, kind, target_id')
      .order('created_at', { ascending: false });
    setReports(data ?? []);
  }, []);
  useEffect(() => void load(), [load]);

  const dismiss = async (targetId: string) => {
    await supabase.from('content_reports').delete().eq('target_id', targetId);
    await load();
  };

  // One row per item, however many students reported it. Deleted items drop out.
  const rows = [...new Set((reports ?? []).map((r) => r.target_id))].flatMap((targetId) => {
    const matches = (reports ?? []).filter((r) => r.target_id === targetId);
    const note = matches[0]?.kind === 'note';
    const item = (note ? resources : notices).find((entry) => entry.id === targetId);
    return item ? [{ targetId, note, title: item.title, count: matches.length }] : [];
  });

  return (
    <section aria-labelledby="reports-heading" className="flex flex-col gap-3">
      <h3 id="reports-heading" className="font-headline text-title-md text-light-on-surface">
        Reported content
      </h3>
      {rows.length === 0 && (
        <p className="text-body-sm text-light-on-surface-variant">
          {reports ? 'Nothing to review.' : 'Loading…'}
        </p>
      )}
      {rows.map(({ targetId, note, title, count }) => (
        <div
          key={targetId}
          className="flex flex-wrap items-center gap-2 rounded bg-light-surface-container-low p-3"
        >
          <span className="min-w-0 flex-1 text-body-md text-light-on-surface">
            {title} · {count} report{count === 1 ? '' : 's'}
          </span>
          {note ? (
            <Link to="/subject-notes" search={{ item: targetId }} className={button}>
              Open
            </Link>
          ) : (
            <Link to="/notice-board" search={{ item: targetId }} className={button}>
              Open
            </Link>
          )}
          <button type="button" className={button} onClick={() => void dismiss(targetId)}>
            Keep
          </button>
          <button
            type="button"
            className={`${button} text-light-error`}
            onClick={() => (note ? deleteResource(targetId) : void deleteNotice(targetId))}
          >
            Delete
          </button>
        </div>
      ))}
    </section>
  );
}
