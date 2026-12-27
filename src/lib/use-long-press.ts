import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';

/**
 * Touch-and-hold on a card. Returns a function giving the handlers for one card; pass null for
 * cards that have no long-press action.
 */
export function useLongPress() {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const start = useRef({ x: 0, y: 0 });
  const fired = useRef(false);
  const cancel = () => clearTimeout(timer.current);
  useEffect(() => cancel, []);

  return (action: (() => void) | null) =>
    action
      ? {
          onPointerDown: (e: PointerEvent) => {
            fired.current = false;
            if (e.pointerType !== 'touch') return;
            start.current = { x: e.clientX, y: e.clientY };
            cancel();
            timer.current = setTimeout(() => {
              fired.current = true;
              navigator.vibrate?.(30);
              action();
            }, 500);
          },
          // A scroll is not a press.
          onPointerMove: (e: PointerEvent) => {
            if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 10) cancel();
          },
          onPointerUp: cancel,
          onPointerCancel: cancel,
          // Lifting the finger afterwards must not also tap the card.
          onClickCapture: (e: MouseEvent) => {
            if (!fired.current) return;
            fired.current = false;
            e.preventDefault();
            e.stopPropagation();
          },
          onContextMenu: (e: MouseEvent) => {
            if (window.matchMedia('(pointer: coarse)').matches) e.preventDefault();
          },
        }
      : {};
}
