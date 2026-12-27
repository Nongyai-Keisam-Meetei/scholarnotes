// Light or dark, chosen on the Profile screen. Dark sets the "dark" class on <html>;
// its colours are the html.dark tokens in src/styles.css.
export type ThemeName = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'scholar-theme';

/** "glass" was the old dark theme, so anyone who had it stays dark. */
export function parseTheme(value: unknown): ThemeName {
  return value === 'dark' || value === 'glass' ? 'dark' : 'light';
}

/** The phone's status bar colour: the same as the app's top bar in each theme. */
export const BAR_COLORS: Record<ThemeName, string> = { light: '#f4f2ee', dark: '#14161a' };

function setBarColor(color: string) {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.content = color;
}

/** Puts the theme on <html> and remembers it so the next visit starts in it. */
export function applyTheme(theme: ThemeName) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  setBarColor(BAR_COLORS[theme]);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked; the theme still applies for this visit.
  }
}

// Runs in <head> before the first paint so dark mode does not flash in late.
export const THEME_BOOT_SCRIPT = `var d=false;try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');d=t==='dark'||t==='glass'}catch(e){}if(d)document.documentElement.classList.add('dark');var m=document.querySelector('meta[name="theme-color"]');if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m)}m.content=d?'${BAR_COLORS.dark}':'${BAR_COLORS.light}';`;
