import { useDownloads } from '@/lib/download-progress';

/** Small progress cards at the top of the screen while files are downloading. */
export function DownloadToast() {
  const downloads = useDownloads();
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-[calc(0.5rem+env(safe-area-inset-top))] z-[70] flex flex-col items-center gap-2 px-4"
    >
      {downloads.map(({ id, name, fraction }) => (
        <div
          key={id}
          className="w-full max-w-xs rounded-lg bg-light-inverse-surface px-3 py-2 text-light-inverse-on-surface shadow-lg"
        >
          <div className="flex justify-between gap-3 font-label text-label-md">
            <span className="truncate">{name}</span>
            <span className="tabular-nums">{Math.round(fraction * 100)}%</span>
          </div>
          <progress
            value={fraction}
            aria-label={`Downloading ${name}`}
            className="mt-1.5 block h-1 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-white/20 [&::-webkit-progress-value]:bg-white [&::-moz-progress-bar]:bg-white"
          />
        </div>
      ))}
    </div>
  );
}
