/**
 * Sends a file to a resumable-upload URL and reports how many bytes have gone out.
 * fetch() can't report upload progress, so this uses XMLHttpRequest.
 */
export function putWithProgress(
  url: string,
  body: Blob,
  onProgress: (loaded: number, total: number) => void
): Promise<{ ok: boolean; status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded, event.total);
    };
    xhr.onload = () =>
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        text: xhr.responseText,
      });
    xhr.onerror = () => reject(new Error('Network error during upload.'));
    xhr.onabort = () => reject(new Error('Upload was cancelled.'));
    xhr.send(body);
  });
}

/** Share of all bytes sent so far, from 0 to 1, across files uploaded one after another. */
export function overallFraction(doneBytes: number, currentLoaded: number, totalBytes: number): number {
  if (totalBytes <= 0) return 0;
  return Math.min(1, Math.max(0, (doneBytes + currentLoaded) / totalBytes));
}

export interface UploadProgress {
  /** Files fully sent so far. */
  filesDone: number;
  fileCount: number;
  /** Share of all bytes sent, from 0 to 1. */
  fraction: number;
}
