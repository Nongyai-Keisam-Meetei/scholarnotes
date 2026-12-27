import { useSyncExternalStore } from 'react';

export interface Download {
  id: number;
  name: string;
  /** 0 to 1. */
  fraction: number;
}

let downloads: Download[] = [];
let nextId = 0;
const listeners = new Set<() => void>();
const empty: Download[] = [];

function publish(next: Download[]) {
  downloads = next;
  listeners.forEach((listener) => listener());
}

/** Lists a download in the toast until `done` is called. */
export function trackDownload(name: string) {
  const id = ++nextId;
  publish([...downloads, { id, name, fraction: 0 }]);
  return {
    update: (fraction: number) =>
      publish(downloads.map((d) => (d.id === id ? { ...d, fraction: Math.min(1, fraction) } : d))),
    done: () => publish(downloads.filter((d) => d.id !== id)),
  };
}

export function useDownloads(): Download[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => downloads,
    () => empty
  );
}
