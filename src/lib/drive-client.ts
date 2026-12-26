import { downloadNote, viewerLink } from './drive.functions';
import { canOpenInBrowser, mimeFor } from './drive-files';
import type { SharedImage } from './scholar-data';
import { buildZip, uniqueZipNames } from './zip';

type SharedFile = { driveFileId?: string | undefined; fileName: string };

/** Fetches a shared file through our server, piece by piece, and returns it as one blob. */
export async function fetchSharedFileBlob(
  item: SharedFile,
  type: string,
  signal?: AbortSignal
): Promise<Blob> {
  if (!item.driveFileId) throw new Error('This note has no file attached.');
  const parts: ArrayBuffer[] = [];
  let received = 0;
  let total = 1;
  while (received < total) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const res: unknown = await downloadNote({ data: { fileId: item.driveFileId, start: received } });
    if (!(res instanceof Response) || !res.ok) throw new Error("Couldn't fetch that file.");
    total = Number(res.headers.get('x-file-size'));
    const part = await res.arrayBuffer();
    if (!total || part.byteLength === 0) throw new Error('Download was incomplete.');
    parts.push(part);
    received += part.byteLength;
  }
  return new Blob(parts, { type });
}

/** Opens a PDF in Google Drive's viewer (or the Drive app on a phone), without downloading it here. */
export async function openInDrive(item: SharedFile): Promise<void> {
  if (!item.driveFileId) throw new Error('This note has no file attached.');
  // Opened before the await, otherwise popup blockers stop it.
  const tab = window.open('', '_blank');
  if (tab) tab.opener = null;
  try {
    const { url, error } = await viewerLink({ data: { fileId: item.driveFileId } });
    if (!url) throw new Error(error ?? "Couldn't open that file.");
    if (tab) tab.location.href = url;
    else window.location.assign(url);
  } catch (error) {
    tab?.close();
    throw error;
  }
}

/**
 * Saves a shared file, or opens it in a new tab. A PDF opened this way goes to whatever the
 * person's browser uses for PDFs: its built-in viewer, or an external app such as Acrobat,
 * Preview or a phone's PDF reader.
 */
export async function getSharedFile(item: SharedFile, mode: 'open' | 'download'): Promise<void> {
  if (!item.driveFileId) throw new Error('This note has no file attached.');
  const inline = mode === 'open' && canOpenInBrowser(item.fileName);
  // Opened before the await, otherwise popup blockers stop it.
  const tab = inline ? window.open('', '_blank') : null;
  try {
    const blob = await fetchSharedFileBlob(
      item,
      inline ? mimeFor(item.fileName)! : 'application/octet-stream'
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
  } catch (error) {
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
  for (const [index, image] of images.entries()) {
    onProgress?.(index, images.length);
    const blob = await fetchSharedFileBlob(image, 'application/octet-stream');
    entries.push({ name: names[index]!, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  onProgress?.(images.length, images.length);
  const base = item.title.replace(/[^\p{L}\p{N} ._-]+/gu, '').trim() || 'images';
  saveBlob(buildZip(entries), `${base}.zip`);
}
