/** Largest file a student can upload. */
export const MAX_FILE_BYTES = 100 * 1024 * 1024;

const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  txt: 'text/plain',
  md: 'text/markdown',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export const ACCEPTED_FILES = Object.keys(MIME_BY_EXTENSION)
  .map((e) => `.${e}`)
  .join(',');

/** MIME type from the extension. Never trust the type a browser or classmate claims. */
export function mimeFor(fileName: string): string | null {
  const extension = fileName.split('.').pop()?.toLowerCase() ?? '';
  return Object.hasOwn(MIME_BY_EXTENSION, extension) ? MIME_BY_EXTENSION[extension]! : null;
}

/** Only types that cannot run scripts on our origin are opened in the browser. */
export function canOpenInBrowser(fileName: string): boolean {
  return ['application/pdf', 'image/png', 'image/jpeg'].includes(mimeFor(fileName) ?? '');
}

export function fileProblem(file: { name: string; size: number }): string | null {
  if (!mimeFor(file.name)) return 'Choose a PDF, Word, PowerPoint, image or text file.';
  if (file.size === 0) return 'That file is empty.';
  if (file.size > MAX_FILE_BYTES) return 'That file is larger than 100 MB.';
  return null;
}

export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Downloads pass through our server in pieces this big, under serverless body limits (Vercel: 4.5 MB). */
export const DOWNLOAD_CHUNK_BYTES = 3 * 1024 * 1024;
