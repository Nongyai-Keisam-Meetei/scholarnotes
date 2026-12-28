/** Where the last press landed. A key press clears it, so keyboard users get a centred grow. */
let tap: { x: number; y: number } | null = null;

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', (e) => (tap = { x: e.clientX, y: e.clientY }), true);
  document.addEventListener('keydown', () => (tap = null), true);
}

/**
 * Ref for a pop-up card: it grows slightly out of the spot that was pressed. Scaling around a
 * point outside the card also drifts it a little from that side, so no separate slide is needed.
 */
export function growFromTap(card: HTMLElement | null) {
  if (!card?.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (tap) {
    const box = card.getBoundingClientRect();
    card.style.transformOrigin = `${tap.x - box.left}px ${tap.y - box.top}px`;
  }
  card.animate([{ transform: 'scale(0.92)' }, { transform: 'scale(1)' }], {
    duration: 240,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  });
}
