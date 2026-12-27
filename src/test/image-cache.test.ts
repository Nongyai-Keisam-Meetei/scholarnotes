import { afterEach, describe, expect, it, vi } from 'vitest';

import { MAX_SAVED_IMAGES, hasSavedImage, loadImage } from '@/lib/image-cache';

const entries = new Map<string, Response>();
const fake = {
  match: async (key: string) => entries.get(key)?.clone(),
  put: async (key: string, value: Response) => {
    entries.delete(key);
    entries.set(key, value);
  },
  keys: async () => [...entries.keys()],
  delete: async (key: string) => entries.delete(key),
};

afterEach(() => vi.unstubAllGlobals());

describe('saved images', () => {
  it('keeps only the most recently opened ones', async () => {
    vi.stubGlobal('caches', { open: async () => fake });
    const download = async () => new Blob(['x']);
    for (let i = 0; i <= MAX_SAVED_IMAGES; i++) {
      await loadImage(`id${i}`, 'image/png', download);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    expect(entries.size).toBe(MAX_SAVED_IMAGES);
    expect(await hasSavedImage('id0')).toBe(false);
    expect(await hasSavedImage(`id${MAX_SAVED_IMAGES}`)).toBe(true);
  });
});
