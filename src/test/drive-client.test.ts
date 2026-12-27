import { describe, expect, it, vi } from 'vitest';

import { fetchSharedFileBlob } from '@/lib/drive-client';
import { DOWNLOAD_CHUNK_BYTES } from '@/lib/drive-files';

const file = new Uint8Array(DOWNLOAD_CHUNK_BYTES * 4 + 10).map((_, i) => i % 251);

vi.mock('@/lib/drive.functions', () => ({
  downloadNote: async ({ data }: { data: { start: number } }) => {
    // Later pieces answer sooner, so they finish out of order.
    await new Promise((resolve) => setTimeout(resolve, 20 - (data.start / DOWNLOAD_CHUNK_BYTES) * 4));
    return new Response(file.slice(data.start, data.start + DOWNLOAD_CHUNK_BYTES), {
      headers: { 'x-file-size': String(file.length) },
    });
  },
}));

describe('fetching a large shared file', () => {
  it('puts the pieces back in order and reports progress', async () => {
    const seen: number[] = [];
    const blob = await fetchSharedFileBlob(
      { driveFileId: 'abc', fileName: 'a.bin' },
      'application/octet-stream',
      undefined,
      (fraction) => seen.push(fraction)
    );
    const bytes = await new Promise<Uint8Array>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
      reader.readAsArrayBuffer(blob);
    });
    expect(bytes.length).toBe(file.length);
    expect(Buffer.from(bytes).equals(Buffer.from(file))).toBe(true);
    expect(seen.at(-1)).toBe(1);
  });
});
