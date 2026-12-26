export interface InsertPayload {
  type: string;
  table: string;
  record: {
    id: string;
    author_id?: string;
    uploader_id?: string;
    subject?: string;
    item?: { title?: unknown; subject?: unknown } | null;
  };
}

export interface PushMessage {
  kind: 'notice' | 'upload';
  senderId: string | undefined;
  notification: { title: string; body: string; url: string; tag: string };
}

/** What to send for a new database row, or null if the row shouldn't notify anyone. */
export function messageFor(payload: InsertPayload): PushMessage | null {
  const { type, table, record } = payload;
  if (type !== 'INSERT') return null;
  const text = (value: unknown, fallback: string) =>
    typeof value === 'string' && value.trim() ? value.trim().slice(0, 150) : fallback;

  if (table === 'shared_notices') {
    return {
      kind: 'notice',
      senderId: record.author_id,
      notification: {
        title: 'New notice',
        body: text(record.item?.title, 'Open Scholar Notes to read it.'),
        url: '/notice-board',
        tag: `notice-${record.id}`,
      },
    };
  }
  if (table === 'shared_resources') {
    const subject = text(record.subject ?? record.item?.subject, '');
    return {
      kind: 'upload',
      senderId: record.uploader_id,
      notification: {
        title: subject ? `New upload in ${subject}` : 'New upload',
        body: text(record.item?.title, 'Open Scholar Notes to see it.'),
        url: subject ? `/subject-notes?subject=${encodeURIComponent(subject)}` : '/subject-notes',
        tag: `upload-${record.id}`,
      },
    };
  }
  return null;
}
