import type { Reminder } from './class-reminders';
import type { NoticeItem, ResourceItem } from './scholar-data';

export interface AppNotification {
  id: string;
  kind: 'notice' | 'upload' | 'class';
  title: string;
  body: string;
  /** ISO time it happened. */
  at: string;
  /** For opening what it is about. */
  subject?: string | undefined;
  itemId?: string | undefined;
}

const KEEP_DAYS = 30;
const MAX_SHOWN = 50;

/** What classmates posted and which class reminders came due, newest first. */
export function buildNotifications(input: {
  notices: NoticeItem[];
  resources: ResourceItem[];
  reminders: Reminder[];
  userId: string | null;
  includeUploads: boolean;
  now: Date;
}): AppNotification[] {
  const { notices, resources, reminders, userId, includeUploads, now } = input;
  const oldest = now.getTime() - KEEP_DAYS * 86_400_000;
  const all: AppNotification[] = [];
  for (const n of notices) {
    if (!n.createdAt || n.authorId === userId) continue;
    all.push({ id: `notice:${n.id}`, kind: 'notice', title: 'New notice', body: n.title, at: n.createdAt });
  }
  for (const r of includeUploads ? resources : []) {
    if (!r.updatedAt || r.ownerId === userId) continue;
    all.push({
      id: `upload:${r.id}`,
      kind: 'upload',
      title: `New upload in ${r.subject}`,
      body: r.title,
      at: r.updatedAt,
      subject: r.subject,
      itemId: r.id,
    });
  }
  for (const r of reminders) {
    all.push({ id: `class:${r.session_id}`, kind: 'class', title: r.title, body: r.body, at: r.send_at });
  }
  return all
    .filter((item) => Date.parse(item.at) >= oldest)
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    .slice(0, MAX_SHOWN);
}
