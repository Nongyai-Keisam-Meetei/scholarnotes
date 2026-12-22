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

/** Most images that can be shared together as one note, and their combined size (zipped in memory). */
export const MAX_IMAGES_PER_SET = 20;
export const MAX_IMAGE_SET_BYTES = 250 * 1024 * 1024;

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

export function isPdfFile(fileName: string): boolean {
  return mimeFor(fileName) === 'application/pdf';
}

export function isImageFile(fileName: string): boolean {
  return (mimeFor(fileName) ?? '').startsWith('image/');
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

/** Why a group of images can't be uploaded together, or null when it can. */
export function imageSetProblem(files: { name: string; size: number }[]): string | null {
  for (const file of files) {
    const problem = fileProblem(file);
    if (problem) return `${file.name}: ${problem}`;
  }
  if (files.length < 2) return null;
  if (!files.every((f) => isImageFile(f.name))) {
    return 'To upload several files at once, choose only images (PNG or JPG).';
  }
  if (files.length > MAX_IMAGES_PER_SET) return `Choose up to ${MAX_IMAGES_PER_SET} images at a time.`;
  const total = files.reduce((sum, f) => sum + f.size, 0);
  if (total > MAX_IMAGE_SET_BYTES) return 'Those images add up to more than 250 MB.';
  return null;
}
