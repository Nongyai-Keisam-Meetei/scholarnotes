import { useEffect } from 'react';

// Where a tap should be felt: navigation, switches, month buttons, and the floating upload button.
const TARGETS = 'nav a, nav button, [role="switch"], [data-haptic], button[aria-label="Upload material"]';

/** A tiny buzz on touch screens. Android supports this; iPhone browsers don't. */
export function Haptics() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest(TARGETS)) return;
      if (window.matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(10);
    };
    // Capture, so it still fires when a component stops the click from travelling further.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);
  return null;
}
