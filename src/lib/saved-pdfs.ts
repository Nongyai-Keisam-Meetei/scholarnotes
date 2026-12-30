import { useEffect, useSyncExternalStore } from 'react';
import { fetchSharedFileBlob, getSharedFile } from './drive-client';
import { trackDownload } from './download-progress';

// PDFs the student saved to a place they chose, so the app can open that copy again. Only
// Chromium browsers (Chrome, Edge) allow this; others get an ordinary download.

type Handle = FileSystemFileHandle & {
  queryPermission(options: { mode: 'read' }): Promise<PermissionState>;
  requestPermission(options: { mode: 'read' }): Promise<PermissionState>;
};
type Picker = (options: {
  suggestedName: string;
  types: { description: string; accept: Record<string, string[]> }[];
}) => Promise<Handle>;

const handles = new Map<string, Handle>();
let ids: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();
const none: ReadonlySet<string> = new Set();
let loaded = false;

function publish() {
  ids = new Set(handles.keys());
  listeners.forEach((listener) => listener());
}

/** Runs one request against the store of file handles. */
function store<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('scholar-saved-pdfs', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('files', mode);
      const request = run(tx.objectStore('files'));
      tx.oncomplete = () => {
        open.result.close();
        resolve(request.result);
      };
      tx.onerror = () => reject(tx.error);
    };
  });
}

async function load() {
  if (loaded) return;
  loaded = true;
  try {
    const [keys, values] = await Promise.all([
      store('readonly', (s) => s.getAllKeys()),
      store('readonly', (s) => s.getAll()),
    ]);
    keys.forEach((key, i) => handles.set(String(key), values[i] as Handle));
    publish();
  } catch (error) {
    console.error(error);
  }
}

/** Drive ids of the PDFs that have a saved copy on this computer. */
export function useSavedPdfs(): ReadonlySet<string> {
  useEffect(() => void load(), []);
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => ids,
    () => none
  );
}

/** Asks where to save, writes the PDF there and remembers it. Call straight from a click. */
export async function savePdf(
  item: { driveFileId?: string | undefined; fileName: string },
  notify: (message: string) => void
): Promise<void> {
  const id = item.driveFileId;
  if (!id) return;
  const picker = (window as unknown as { showSaveFilePicker?: Picker }).showSaveFilePicker;
  if (!picker) {
    notify(`Downloading ${item.fileName}. Open it from your browser's downloads.`);
    return getSharedFile(item, 'download');
  }
  let handle: Handle;
  try {
    handle = await picker({
      suggestedName: item.fileName,
      types: [{ description: 'PDF', accept: { 'application/pdf': ['.pdf'] } }],
    });
  } catch (error) {
    // The student closed the save window.
    if ((error as Error).name === 'AbortError') return;
    throw error;
  }
  const tracker = trackDownload(item.fileName);
  try {
    const blob = await fetchSharedFileBlob(item, 'application/pdf', undefined, tracker.update);
    const writable = await handle.createWritable();
    await writable.write(blob);
    await writable.close();
  } finally {
    tracker.done();
  }
  handles.set(id, handle);
  publish();
  notify(`Saved ${handle.name}.`);
  await store('readwrite', (s) => s.put(handle, id));
}

/** Opens the saved copy in a new tab. */
export async function openSavedPdf(id: string, notify: (message: string) => void): Promise<void> {
  const handle = handles.get(id);
  if (!handle) return;
  const read = { mode: 'read' } as const;
  if (
    (await handle.queryPermission(read)) !== 'granted' &&
    (await handle.requestPermission(read)) !== 'granted'
  ) {
    return notify('Allow access to the file to open it.');
  }
  let file: File;
  try {
    file = await handle.getFile();
  } catch (error) {
    if ((error as Error).name !== 'NotFoundError') throw error;
    handles.delete(id);
    publish();
    notify('That file was moved or deleted. Download it again.');
    return store('readwrite', (s) => s.delete(id)).then(() => undefined);
  }
  const url = URL.createObjectURL(new Blob([file], { type: 'application/pdf' }));
  if (!window.open(url, '_blank')) notify('Your browser blocked the new tab. Click again.');
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
