import { useState } from 'react';

const STORAGE_KEY = 'scholar-sidebar-collapsed';

function stored(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

/** Whether the desktop side nav is folded to icons, remembered across pages and visits. */
export function useSidebarCollapsed(): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState(stored);
  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    } catch {
      // Storage can be blocked; the choice still holds on this page.
    }
  };
  return [collapsed, toggle];
}
