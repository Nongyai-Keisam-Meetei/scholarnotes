import { describe, expect, it } from 'vitest';

import { buildZipParts, crc32, uniqueZipNames } from '@/lib/zip';

describe('zip writer', () => {
  it('computes the standard CRC-32', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });

  it('keeps names unique and safe', () => {
    expect(uniqueZipNames(['a.png', 'A.png', 'b/../c.jpg', 'a.png'])).toEqual([
      'a.png',
      'A (2).png',
      'b_.._c.jpg',
      'a (3).png',
    ]);
  });

  it('writes a zip with one entry per file and the right end record', () => {
    const parts = buildZipParts(
      [
        { name: 'one.png', data: new Uint8Array([1, 2, 3]) },
        { name: 'two.png', data: new Uint8Array([4, 5]) },
      ],
      new Date(2026, 11, 22, 15, 30, 0)
    );
    const bytes = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const part of parts) {
      bytes.set(part, at);
      at += part.length;
    }
    const view = new DataView(bytes.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    const end = bytes.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50);
    expect(view.getUint16(end + 10, true)).toBe(2);
    // The central directory starts where the end record says it does.
    expect(view.getUint32(view.getUint32(end + 16, true), true)).toBe(0x02014b50);
  });
});
