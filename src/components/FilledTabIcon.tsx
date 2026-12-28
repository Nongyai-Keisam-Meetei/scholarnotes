import type { ActiveNav } from "./AppShell";

/**
 * Solid versions of the bottom-bar icons. Lucide icons are drawn as outlines, and filling them
 * in hides their inner lines (the calendar turns into a plain square), so these are drawn apart.
 */
const SHAPES: Partial<Record<ActiveNav, React.ReactNode>> = {
  dashboard: (
    <>
      <rect x="2" y="2" width="9" height="11" rx="2" />
      <rect x="13" y="2" width="9" height="7" rx="2" />
      <rect x="13" y="11" width="9" height="11" rx="2" />
      <rect x="2" y="15" width="9" height="7" rx="2" />
    </>
  ),
  "subject-notes": (
    <>
      <path d="M2 17V5a2 2 0 0 1 2-2h4.5a2 2 0 0 1 1.7.9L11 5h7a2 2 0 0 1 2 2v1H8a3 3 0 0 0-2.7 1.7z" />
      <path d="M8 9.5h13a1.5 1.5 0 0 1 1.45 1.9l-1.9 7.3A3 3 0 0 1 17.65 21H4a1.6 1.6 0 0 1-1.3-2.4l3.5-7.9A2 2 0 0 1 8 9.500z" />
    </>
  ),
  "notice-board": (
    <>
      <path d="M21 3.5a1 1 0 0 1 1 1v13a1 1 0 0 1-1.6.8C17.5 16.1 14.6 15 11 15V7c3.600 0 6.500-1.100 9.400-3.3a1 1 0 0 1 .6-.2z" />
      <path d="M4 7h5.500v8H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z" />
      <path d="M5 16h4.500l.9 4.2A1.500 1.500 0 0 1 8.900 22H7.700a1.500 1.500 0 0 1-1.500-1.200z" />
    </>
  ),
  calendar: (
    <>
      <path d="M7 1a1 1 0 0 1 1 1v1h8V2a1 1 0 1 1 2 0v1h1a3 3 0 0 1 3 3v2.500H2V6a3 3 0 0 1 3-3h1V2a1 1 0 0 1 1-1z" />
      <path d="M2 10.500h20V19a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="7.500" r="5.500" />
      <path d="M12 14.500c-5 0-9 3.200-9 7a.5.5 0 0 0 .5.5h17a.5.5 0 0 0 .5-.5c0-3.800-4-7-9-7z" />
    </>
  ),
};

export function FilledTabIcon({ tab }: { tab: ActiveNav }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-[18px] h-[18px] shrink-0"
      aria-hidden="true"
    >
      {SHAPES[tab]}
    </svg>
  );
}
