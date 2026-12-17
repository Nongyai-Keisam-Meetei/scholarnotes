import { describe, expect, it } from 'vitest';

import { canDeleteResource, toResourceItem } from '@/lib/shared-resources';

describe('shared notes', () => {
  it('lets only the uploader delete an uploaded note', () => {
    expect(canDeleteResource({ ownerId: 'maya' }, 'maya')).toBe(true);
    expect(canDeleteResource({ ownerId: 'maya' }, 'arjun')).toBe(false);
    expect(canDeleteResource({ ownerId: 'maya' }, null)).toBe(false);
  });

  it('never lets anyone delete a starter note', () => {
    expect(canDeleteResource({}, 'maya')).toBe(false);
  });

  it('takes the owner from the stored row, not from the note contents', () => {
    const item = toResourceItem(
      {
        id: 'row-1',
        uploader_id: 'maya',
        created_at: new Date(0).toISOString(),
        item: { id: 'x', ownerId: 'arjun', title: 'T', subject: 'MA1102' },
      },
      0
    );
    expect(item?.ownerId).toBe('maya');
    expect(item?.id).toBe('row-1');
  });
});
