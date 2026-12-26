import { describe, expect, it } from 'vitest';
import { keyToBytes } from '@/lib/push';
import { messageFor } from '../../supabase/functions/push/message';

describe('push messages', () => {
  it('describes a new notice', () => {
    const message = messageFor({
      type: 'INSERT',
      table: 'shared_notices',
      record: { id: 'n1', author_id: 'u1', item: { title: 'Quiz moved' } },
    });
    expect(message?.senderId).toBe('u1');
    expect(message?.notification).toMatchObject({ body: 'Quiz moved', url: '/notice-board' });
  });

  it('links an upload to its subject', () => {
    const message = messageFor({
      type: 'INSERT',
      table: 'shared_resources',
      record: { id: 'r1', uploader_id: 'u2', subject: 'MA 1102', item: { title: 'Unit 1' } },
    });
    expect(message?.kind).toBe('upload');
    expect(message?.notification.url).toBe('/subject-notes?subject=MA%201102');
  });

  it('ignores edits and other tables', () => {
    expect(messageFor({ type: 'UPDATE', table: 'shared_notices', record: { id: 'n1' } })).toBeNull();
    expect(messageFor({ type: 'INSERT', table: 'profiles', record: { id: 'p1' } })).toBeNull();
  });

  it('decodes a base64url key', () => {
    expect([...keyToBytes('-_8')]).toEqual([251, 255]);
  });
});
