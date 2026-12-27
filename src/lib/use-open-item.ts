import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';

/**
 * Handles "?item=…" from search: once the item is there, show it, scroll to its card, then drop
 * the parameter so choosing the same result again works.
 */
export function useOpenItem<T extends { id: string }>(
  itemId: string | undefined,
  items: T[],
  show: (item: T) => void
) {
  const navigate = useNavigate();
  useEffect(() => {
    // Shared items can arrive after the page does, so this waits until the item is listed.
    const item = items.find((entry) => entry.id === itemId);
    if (!item) return;
    show(item);
    // After the list has redrawn. Not cancelled: clearing the parameter re-runs this effect.
    setTimeout(() => {
      document
        .querySelector(`[data-item-id="${CSS.escape(item.id)}"]`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 150);
    void navigate({
      to: '.',
      search: (prev) => ({ ...prev, item: undefined }),
      replace: true,
      resetScroll: false,
    });
  }, [itemId, items, show, navigate]);
}
