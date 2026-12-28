// Keeps the last images a student opened on their device, so they show without downloading again.
// The browser's Cache API lists entries oldest first, and storing one again moves it to the end.

const CACHE_NAME = 'scholar-images';
export const MAX_SAVED_IMAGES = 200;

const keyFor = (fileId: string) => `/__saved-images/${encodeURIComponent(fileId)}`;

// Saving is a bonus: if storage is blocked or full, images still download as usual.
async function openCache(): Promise<Cache | null> {
  try {
    return await caches.open(CACHE_NAME);
  } catch {
    return null;
  }
}

async function store(cache: Cache, fileId: string, blob: Blob) {
  try {
    await cache.put(keyFor(fileId), new Response(blob));
    const keys = await cache.keys();
    const extra = keys.slice(0, Math.max(0, keys.length - MAX_SAVED_IMAGES));
    await Promise.all(extra.map((key) => cache.delete(key)));
  } catch {
    // Nothing to do: the image is already on screen.
  }
}

export async function hasSavedImage(fileId: string): Promise<boolean> {
  const cache = await openCache();
  return Boolean(await cache?.match(keyFor(fileId)).catch(() => undefined));
}

/** The image from the device if it was saved, otherwise downloaded and then saved. */
export async function loadImage(
  fileId: string,
  type: string,
  download: () => Promise<Blob>
): Promise<Blob> {
  const cache = await openCache();
  const hit = await cache?.match(keyFor(fileId)).catch(() => undefined);
  const blob = hit ? new Blob([await hit.arrayBuffer()], { type }) : await download();
  // Not awaited, so saving never delays the picture. A hit is stored again to mark it as recent.
  if (cache) void store(cache, fileId, blob);
  return blob;
}

export async function clearSavedImages(): Promise<void> {
  try {
    await caches.delete(CACHE_NAME);
  } catch {
    // No Cache API, so nothing was saved.
  }
}
