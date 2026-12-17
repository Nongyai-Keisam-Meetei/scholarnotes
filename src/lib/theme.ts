// Looks a student can pick on the Profile screen. Each one is a set of token
// overrides under html[data-theme="…"] in src/styles.css; "standard" sets none.
export const THEME_NAMES = ['standard', 'clay', 'glass'] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export const THEME_STORAGE_KEY = 'scholar-theme';

export function parseTheme(value: unknown): ThemeName {
  return THEME_NAMES.find((name) => name === value) ?? 'standard';
}

/** Puts the theme on <html> and remembers it so the next visit starts in it. */
export function applyTheme(theme: ThemeName) {
  const root = document.documentElement;
  if (theme === 'standard') delete root.dataset['theme'];
  else root.dataset['theme'] = theme;
  try {
    if (theme === 'standard') window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked; the theme still applies for this visit.
  }
}

// Runs in <head> before the first paint so a saved theme does not flash in late.
export const THEME_BOOT_SCRIPT = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='clay'||t==='glass')document.documentElement.dataset.theme=t}catch(e){}`;
