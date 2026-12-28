import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileArchive,
  Maximize,
  Minus,
  Plus,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { downloadSharedZip, fetchSharedFileBlob, imagesOf, loadPreviewBlob } from '@/lib/drive-client';
import { mimeFor } from '@/lib/drive-files';
import { hasSavedImage, loadImage } from '@/lib/image-cache';
import type { ResourceItem } from '@/lib/scholar-data';
import { useScholar } from './ScholarProvider';

const MIN_ZOOM = 1;
const MAX_ZOOM = 5;

const toolButton =
  'inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low transition-colors disabled:opacity-40 disabled:pointer-events-none';

interface ImageViewerModalProps {
  /** The image note to show; null keeps the viewer closed. */
  item: ResourceItem | null;
  onClose: () => void;
}

export function ImageViewerModal({ item, onClose }: ImageViewerModalProps) {
  const { showToast } = useScholar();
  const [index, setIndex] = useState(0);
  const [src, setSrc] = useState<string | null>(null);
  // Shown while the full image (`src`) is still downloading.
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [zoom, setZoom] = useState(1);
  const [zipping, setZipping] = useState(false);
  // Images already fetched for this note, so paging back and forth is instant.
  const cacheRef = useRef(new Map<number, string>());

  const itemId = item?.id;
  const images = item ? imagesOf(item) : [];
  const count = images.length;
  const current = images[index];
  const currentId = current?.driveFileId;
  const currentName = current?.fileName;

  // A new note starts at its first image; closing or switching drops the cached images.
  useEffect(() => {
    setIndex(0);
    return () => {
      for (const url of cacheRef.current.values()) URL.revokeObjectURL(url);
      cacheRef.current = new Map();
    };
  }, [itemId]);

  useEffect(() => {
    if (!itemId || !currentId || !currentName) return;
    let cancelled = false;
    const cache = cacheRef.current;
    setZoom(1);

    const load = async (position: number, fileId: string, fileName: string) => {
      const cached = cache.get(position);
      if (cached) return cached;
      const type = mimeFor(fileName) ?? 'image/png';
      const blob = await loadImage(fileId, type, () =>
        fetchSharedFileBlob({ driveFileId: fileId, fileName }, type)
      );
      const url = URL.createObjectURL(blob);
      // The viewer may have moved on to another note while this was downloading.
      if (cacheRef.current !== cache) {
        URL.revokeObjectURL(url);
        return null;
      }
      cache.set(position, url);
      return url;
    };

    const cachedNow = cache.get(index);
    let previewUrl: string | null = null;
    let fullShown = Boolean(cachedNow);
    setPreview(null);
    if (cachedNow) {
      setSrc(cachedNow);
      setStatus('ready');
    } else {
      setSrc(null);
      setStatus('loading');
      void hasSavedImage(currentId).then(async (saved) => {
        if (saved || cancelled) return;
        const blob = await loadPreviewBlob(currentId).catch(() => null);
        if (!blob || cancelled || fullShown) return;
        previewUrl = URL.createObjectURL(blob);
        setPreview(previewUrl);
        setStatus('ready');
      });
    }

    load(index, currentId, currentName)
      .then((url) => {
        if (cancelled || !url) return;
        fullShown = true;
        setSrc(url);
        setStatus('ready');
        // Fetch the next image quietly so "next" feels instant.
        const next = imagesOf(item!)[index + 1];
        if (next) load(index + 1, next.driveFileId, next.fileName).catch(() => undefined);
      })
      .catch((error) => {
        console.error(error);
        // A preview already on screen stays there.
        if (!cancelled && !previewUrl) setStatus('error');
      });
    return () => {
      cancelled = true;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemId, index, currentId, currentName]);

  const changeZoom = (delta: number) =>
    setZoom((z) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round((z + delta) * 100) / 100)));

  const go = (delta: number) => setIndex((i) => Math.min(count - 1, Math.max(0, i + delta)));

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === '+' || e.key === '=') changeZoom(0.5);
    else if (e.key === '-') changeZoom(-0.5);
    else if (e.key === '0') setZoom(1);
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  };

  const handleZip = async () => {
    if (!item || zipping) return;
    setZipping(true);
    try {
      await downloadSharedZip(item);
    } catch (error) {
      console.error(error);
      showToast("Couldn't build the zip. Some images may have been deleted.");
    } finally {
      setZipping(false);
    }
  };

  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        onKeyDown={handleKeyDown}
        className="max-w-5xl w-[calc(100vw-1.5rem)] h-[85vh] p-0 gap-0 flex flex-col overflow-hidden rounded border-light-outline-variant bg-light-surface-container-lowest"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-light-outline-variant py-3 pl-4 pr-12 shrink-0">
          <div className="flex flex-col min-w-0">
            <DialogTitle className="font-title text-title-md text-light-on-surface truncate">
              {item?.title}
            </DialogTitle>
            <DialogDescription className="font-mono text-label-sm text-light-on-surface-variant truncate">
              {count > 1 ? `${index + 1} of ${count} · ` : ''}
              {currentName}
            </DialogDescription>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => changeZoom(-0.5)}
              disabled={status !== 'ready' || zoom <= MIN_ZOOM}
              className={toolButton}
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span
              aria-live="polite"
              className="font-mono text-label-sm text-light-on-surface-variant w-11 text-center"
            >
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => changeZoom(0.5)}
              disabled={status !== 'ready' || zoom >= MAX_ZOOM}
              className={toolButton}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Fit to window"
              onClick={() => setZoom(1)}
              disabled={status !== 'ready' || zoom === 1}
              className={toolButton}
            >
              <Maximize className="w-4 h-4" aria-hidden="true" />
            </button>
            <a
              aria-label="Open image in a new tab"
              href={src ?? undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!src}
              className={`${toolButton} ${src ? '' : 'opacity-40 pointer-events-none'}`}
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              aria-label="Download this image"
              href={src ?? undefined}
              download={currentName}
              aria-disabled={!src}
              className={`${toolButton} ${src ? '' : 'opacity-40 pointer-events-none'}`}
            >
              <Download className="w-4 h-4" aria-hidden="true" />
            </a>
            {count > 1 && (
              <button
                type="button"
                onClick={handleZip}
                disabled={zipping}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded border border-light-outline-variant text-label-md font-label text-light-on-surface hover:bg-light-surface-container-low transition-colors disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap"
              >
                <FileArchive className="w-4 h-4" aria-hidden="true" />
                {zipping ? 'Zipping...' : 'Download all (.zip)'}
              </button>
            )}
          </div>
        </div>

        <div className="relative flex-1 min-h-0">
          <div className="absolute inset-0 overflow-auto bg-light-surface-container-low scrollbar-thin">
            {status === 'loading' && (
              <div
                role="status"
                className="h-full flex items-center justify-center font-body text-body-md text-light-on-surface-variant"
              >
                Loading image...
              </div>
            )}
            {status === 'error' && (
              <div
                role="alert"
                className="h-full flex items-center justify-center text-center p-6 font-body text-body-md text-light-error"
              >
                Couldn&apos;t load this image. It may have been deleted.
              </div>
            )}
            {status === 'ready' && (src ?? preview) && (
              <div
                className={`min-h-full flex ${zoom === 1 ? 'h-full items-center justify-center p-3' : 'p-3'}`}
              >
                <img
                  src={src ?? preview ?? undefined}
                  alt={currentName ?? item?.title ?? 'Shared image'}
                  draggable={false}
                  onDoubleClick={() => setZoom((z) => (z === 1 ? 2 : 1))}
                  style={
                    zoom === 1
                      ? { maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }
                      : { width: `${zoom * 100}%`, maxWidth: 'none', height: 'auto', margin: 'auto' }
                  }
                  className="select-none cursor-zoom-in"
                />
              </div>
            )}
          </div>
          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => go(-1)}
                disabled={index === 0}
                className={`${toolButton} absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-light-surface-container-lowest shadow`}
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => go(1)}
                disabled={index === count - 1}
                className={`${toolButton} absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-light-surface-container-lowest shadow`}
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
