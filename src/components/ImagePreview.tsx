import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { fetchSharedFileBlob, imagesOf, loadPreviewBlob } from '@/lib/drive-client';
import { isImageFile, mimeFor } from '@/lib/drive-files';
import { hasSavedImage, loadImage } from '@/lib/image-cache';
import type { ResourceItem, SharedImage } from '@/lib/scholar-data';

// Images already fetched, newest last, so going back to a card is instant.
const MAX_CACHED = 6;
const urlCache = new Map<string, string>();

function remember(fileId: string, url: string) {
  urlCache.delete(fileId);
  urlCache.set(fileId, url);
  while (urlCache.size > MAX_CACHED) {
    const [oldId, oldUrl] = urlCache.entries().next().value as [string, string];
    urlCache.delete(oldId);
    URL.revokeObjectURL(oldUrl);
  }
}

/** The first image of an image note or image set, or null for any other kind of note. */
export function firstImageOf(item: ResourceItem): SharedImage | null {
  const first = imagesOf(item)[0];
  return first && isImageFile(first.fileName) ? first : null;
}

interface ImagePreviewProps {
  item: ResourceItem;
  /** Opens the full-size viewer. */
  onOpen: () => void;
}

/** Shows the first image of a note in the preview pane. */
export function ImagePreview({ item, onOpen }: ImagePreviewProps) {
  const first = firstImageOf(item);
  const fileId = first?.driveFileId;
  const fileName = first?.fileName;
  const extra = imagesOf(item).length - 1;
  const [src, setSrc] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    if (!fileId || !fileName) return;
    const cached = urlCache.get(fileId);
    if (cached) {
      remember(fileId, cached);
      setSrc(cached);
      setStatus('ready');
      return;
    }
    setSrc(null);
    setStatus('loading');
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const type = mimeFor(fileName) ?? 'image/png';
    const loadFull = () =>
      loadImage(fileId, type, () =>
        fetchSharedFileBlob({ driveFileId: fileId, fileName }, type, controller.signal)
      );
    const load = async () => {
      try {
        // A full image already on the device is used as it is. Otherwise the small preview is
        // enough here, with the full image as the fallback when Drive has no preview.
        const blob = (await hasSavedImage(fileId))
          ? await loadFull()
          : await loadPreviewBlob(fileId).catch(() => {
              controller.signal.throwIfAborted();
              return loadFull();
            });
        if (controller.signal.aborted) return;
        const url = URL.createObjectURL(blob);
        remember(fileId, url);
        setSrc(url);
        setStatus('ready');
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
        setStatus('error');
      }
    };
    // Saved images show at once. Otherwise wait a moment, so clicking quickly through the
    // cards doesn't download every image.
    void Promise.all([hasSavedImage(fileId), hasSavedImage(`${fileId}.preview`)]).then((saved) => {
      if (controller.signal.aborted) return;
      timer = setTimeout(load, saved.some(Boolean) ? 0 : 250);
    });
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [fileId, fileName]);

  if (!first) return null;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${item.title} full size`}
      className="group/preview relative block w-full shrink-0 overflow-hidden rounded border border-light-outline-variant bg-light-surface-container-lowest cursor-zoom-in transition-shadow hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary/50"
    >
      {status === 'ready' && src ? (
        <img
          src={src}
          alt={item.title}
          className="mx-auto block max-h-96 w-full object-contain transition-transform duration-200 group-hover/preview:scale-[1.01] motion-reduce:transform-none"
        />
      ) : status === 'error' ? (
        <div className="flex h-40 flex-col items-center justify-center gap-2 px-4 text-center text-light-on-surface-variant">
          <ImageOff className="h-6 w-6" aria-hidden="true" />
          <span className="font-body text-body-sm">
            Couldn't load the preview. Try View or Download.
          </span>
        </div>
      ) : (
        <div role="status" className="h-48 animate-pulse bg-light-surface-container">
          <span className="sr-only">Loading preview</span>
        </div>
      )}
      {extra > 0 && (
        <span className="absolute bottom-2 right-2 rounded-sm bg-light-inverse-surface/80 px-2 py-0.5 font-mono text-label-sm text-light-inverse-on-surface">
          +{extra} more
        </span>
      )}
    </button>
  );
}