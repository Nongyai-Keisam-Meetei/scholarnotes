// Light or dark, chosen on the Profile screen. Dark sets the "dark" class on <html>;
// its colours are the html.dark tokens in src/styles.css.
export type ThemeName = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'scholar-theme';

/** "glass" was the old dark theme, so anyone who had it stays dark. */
export function parseTheme(value: unknown): ThemeName {
  return value === 'dark' || value === 'glass' ? 'dark' : 'light';
}

/** Puts the theme on <html> and remembers it so the next visit starts in it. */
export function applyTheme(theme: ThemeName) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked; the theme still applies for this visit.
  }
}

// Runs in <head> before the first paint so dark mode does not flash in late.
export const THEME_BOOT_SCRIPT = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='dark'||t==='glass')document.documentElement.classList.add('dark')}catch(e){}`;
