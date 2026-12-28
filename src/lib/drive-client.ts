import { downloadNote, previewImage } from './drive.functions';
import { loadImage } from './image-cache';
import { trackDownload } from './download-progress';
import { DOWNLOAD_CHUNK_BYTES, canOpenInBrowser, isPdfFile, mimeFor } from './drive-files';
import type { SharedImage } from './scholar-data';
import { buildZip, uniqueZipNames } from './zip';

type SharedFile = { driveFileId?: string | undefined; fileName: string };

/** Fetches a shared file through our server, piece by piece, and returns it as one blob. */
export async function fetchSharedFileBlob(
  item: SharedFile,
  type: string,
  signal?: AbortSignal,
  onProgress?: (fraction: number) => void
): Promise<Blob> {
  if (!item.driveFileId) throw new Error('This note has no file attached.');
  const fileId = item.driveFileId;
  const parts: ArrayBuffer[] = [];
  let received = 0;
  let total = 0;
  const fetchPart = async (index: number) => {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const start = index * DOWNLOAD_CHUNK_BYTES;
    const res: unknown = await downloadNote({ data: { fileId, start } });
    if (!(res instanceof Response) || !res.ok) throw new Error("Couldn't fetch that file.");
    total = Number(res.headers.get('x-file-size'));
    const part = await res.arrayBuffer();
    if (!total || part.byteLength !== Math.min(DOWNLOAD_CHUNK_BYTES, total - start)) {
      throw new Error('Download was incomplete.');
    }
    parts[index] = part;
    received += part.byteLength;
    onProgress?.(received / total);
  };
  // The first piece tells us the size; the rest are then fetched a few at a time.
  await fetchPart(0);
  const count = Math.ceil(total / DOWNLOAD_CHUNK_BYTES);
  let next = 1;
  const worker = async () => {
    while (next < count) await fetchPart(next++);
  };
  await Promise.all([worker(), worker(), worker()]);
  return new Blob(parts, { type });
}

/** The preview of a shared image, saved on the device like full images are. */
export function loadPreviewBlob(fileId: string): Promise<Blob> {
  return loadImage(`${fileId}.preview`, 'image/jpeg', async () => {
    const res: unknown = await previewImage({ data: { fileId } });
    if (!(res instanceof Response) || !res.ok) throw new Error('No preview for that image.');
    return res.blob();
  });
}

/**
 * Opens a PDF in Google Drive's viewer (or the Drive app on a phone) straight away, so the wait
 * happens there. PDFs are shared by link when they are uploaded, so there is nothing to ask the
 * server first.
 */
export async function openInDrive(item: SharedFile): Promise<void> {
  if (!item.driveFileId) throw new Error('This note has no file attached.');
  const url = `https://drive.google.com/file/d/${encodeURIComponent(item.driveFileId)}/view`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

/**
 * Saves a shared file, or opens it in a new tab. A PDF opened this way goes to whatever the
 * person's browser uses for PDFs: its built-in viewer, or an external app such as Acrobat,
 * Preview or a phone's PDF reader.
 */
export async function getSharedFile(item: SharedFile, mode: 'open' | 'download'): Promise<void> {
  if (!item.driveFileId) throw new Error('This note has no file attached.');
  // PDFs are shared by link, so Drive sends them to the browser itself. That is quicker than
  // fetching them through our server, and the browser shows the progress.
  if (mode === 'download' && isPdfFile(item.fileName)) {
    const a = document.createElement('a');
    a.href = `https://drive.google.com/uc?export=download&id=${encodeURIComponent(item.driveFileId)}`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  }
  const inline = mode === 'open' && canOpenInBrowser(item.fileName);
  // Opened before the await, otherwise popup blockers stop it.
  const tab = inline ? window.open('', '_blank') : null;
  const tracker = inline ? null : trackDownload(item.fileName);
  try {
    const blob = await fetchSharedFileBlob(
      item,
      inline ? mimeFor(item.fileName)! : 'application/octet-stream',
      undefined,
      tracker?.update
    );
    const url = URL.createObjectURL(blob);
    if (tab) {
      tab.location.href = url;
    } else {
      const a = document.createElement('a');
      a.href = url;
      a.download = item.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    tracker?.done();
  } catch (error) {
    tracker?.done();
    tab?.close();
    throw error;
  }
}

/** The images of a note: all of them for an image set, the one file for a single image. */
export function imagesOf(item: {
  driveFileId?: string | undefined;
  fileName: string;
  images?: SharedImage[] | undefined;
}): SharedImage[] {
  if (item.images && item.images.length > 0) return item.images;
  return item.driveFileId ? [{ driveFileId: item.driveFileId, fileName: item.fileName }] : [];
}

/** True for a note made of several images shared together. */
export function isImageSet(item: { images?: SharedImage[] | undefined }): boolean {
  return (item.images?.length ?? 0) > 1;
}

function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Downloads every image of a note as one .zip file. */
export async function downloadSharedZip(
  item: { title: string; driveFileId?: string | undefined; fileName: string; images?: SharedImage[] | undefined },
  onProgress?: (done: number, total: number) => void
): Promise<void> {
  const images = imagesOf(item);
  if (images.length === 0) throw new Error('This note has no images attached.');
  const names = uniqueZipNames(images.map((image) => image.fileName));
  const entries: { name: string; data: Uint8Array }[] = [];
  const base = item.title.replace(/[^\p{L}\p{N} ._-]+/gu, '').trim() || 'images';
  const tracker = trackDownload(`${base}.zip`);
  try {
    for (const [index, image] of images.entries()) {
      onProgress?.(index, images.length);
      const blob = await fetchSharedFileBlob(image, 'application/octet-stream', undefined, (part) =>
        tracker.update((index + part) / images.length)
      );
      entries.push({ name: names[index]!, data: new Uint8Array(await blob.arrayBuffer()) });
    }
    onProgress?.(images.length, images.length);
    saveBlob(buildZip(entries), `${base}.zip`);
    tracker.done();
  } catch (error) {
    tracker.done();
    throw error;
  }
}
