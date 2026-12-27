// Brand logo. To change it, replace public/logo.svg (or edit LOGO_SRC below).
const LOGO_SRC = '/icon-192.png';

export function Logo({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <img
      src={LOGO_SRC}
      alt="Scholar Notes"
      className={`${className} object-contain shrink-0`}
      draggable={false}
    />
  );
}
