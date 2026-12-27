import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface CameraCaptureProps {
  /** How many more photos may be taken. */
  limit: number;
  onDone: (photos: File[]) => void;
  onCancel: () => void;
}

const pill = 'min-w-20 px-4 py-2 rounded-full border border-white/40 text-label-lg font-label';

/** A full-screen camera that keeps shooting until the student taps Done. */
export function CameraCapture({ limit, onDone, onCancel }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let closed = false;
    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1440 } },
        });
        // Closed while the permission prompt was open: release the camera straight away.
        if (closed) return stream.getTracks().forEach((track) => track.stop());
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (error) {
        console.error(error);
        if (!closed) setFailed(true);
      }
    };
    void start();
    return () => {
      closed = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const previews = useMemo(() => photos.map((photo) => URL.createObjectURL(photo)), [photos]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const full = photos.length >= limit;

  const shoot = () => {
    const video = videoRef.current;
    if (!video || full) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
        setPhotos((prev) => (prev.length < limit ? [...prev, file] : prev));
      },
      'image/jpeg',
      0.85
    );
  };

  return (
    <div
      role="dialog"
      aria-label="Camera"
      className="fixed inset-0 z-[60] flex flex-col bg-black text-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
    >
      {failed ? (
        <p role="alert" className="flex-1 flex items-center justify-center p-6 text-center">
          Couldn't open the camera. Allow camera access in your browser settings, or choose photos
          from your files instead.
        </p>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedMetadata={() => setReady(true)}
          className="flex-1 min-h-0 w-full object-contain"
        />
      )}

      {photos.length > 0 && (
        <ul className="flex gap-2 overflow-x-auto px-4 py-2">
          {previews.map((url, index) => (
            <li key={url} className="relative shrink-0">
              <img src={url} alt={`Photo ${index + 1}`} className="h-14 w-14 rounded-md object-cover" />
              <button
                type="button"
                aria-label={`Delete photo ${index + 1}`}
                onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== index))}
                className="absolute top-0 right-0 rounded-full bg-black/70 p-1"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between p-4">
        <button type="button" onClick={onCancel} className={pill}>
          Cancel
        </button>
        <button
          type="button"
          onClick={shoot}
          disabled={!ready || failed || full}
          aria-label="Take photo"
          className="h-18 w-18 rounded-full border-4 border-white/50 bg-white bg-clip-padding active:scale-90 transition-transform disabled:opacity-40"
        />
        <button
          type="button"
          onClick={() => onDone(photos)}
          disabled={photos.length === 0}
          className={`${pill} disabled:opacity-40`}
        >
          Done ({photos.length})
        </button>
      </div>
    </div>
  );
}
