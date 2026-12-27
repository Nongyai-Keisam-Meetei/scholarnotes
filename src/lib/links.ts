/** A web address safe to open, or null. Only http and https get through (never javascript: and the like). */
export function safeUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text || /\s/.test(text)) return null;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
    const web = url.protocol === 'https:' || url.protocol === 'http:';
    return web && url.hostname.includes('.') ? url.href : null;
  } catch {
    return null;
  }
}

export function isYouTubeUrl(value: string): boolean {
  const url = safeUrl(value);
  return url !== null && /(^|\.)(youtube\.com|youtu\.be)$/.test(new URL(url).hostname);
}
