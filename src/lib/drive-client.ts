import { downloadNote } from './drive.functions';
import { canOpenInBrowser, mimeFor } from './drive-files';

/** Fetches a shared file through our server, then saves it or opens it in a new tab. */
export async function getSharedFile(
  item: { driveFileId?: string | undefined; fileName: string },
  mode: 'open' | 'download'
): Promise<void> {
  if (!item.driveFileId) throw new Error('This note has no file attached.');
  const inline = mode === 'open' && canOpenInBrowser(item.fileName);
  // Opened before the await, otherwise popup blockers stop it.
  const tab = inline ? window.open('', '_blank') : null;
  try {
    const parts: ArrayBuffer[] = [];
    let received = 0;
    let total = 1;
    while (received < total) {
      const res: unknown = await downloadNote({ data: { fileId: item.driveFileId, start: received } });
      if (!(res instanceof Response) || !res.ok) throw new Error("Couldn't fetch that file.");
      total = Number(res.headers.get('x-file-size'));
      const part = await res.arrayBuffer();
      if (!total || part.byteLength === 0) throw new Error('Download was incomplete.');
      parts.push(part);
      received += part.byteLength;
    }
    const blob = new Blob(parts, {
      type: inline ? mimeFor(item.fileName)! : 'application/octet-stream',
    });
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
