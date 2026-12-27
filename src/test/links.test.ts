import { describe, expect, it } from 'vitest';

import { isYouTubeUrl, safeUrl } from '@/lib/links';

describe('shared links', () => {
  it('only lets real web addresses through', () => {
    expect(safeUrl('visualgo.net')).toBe('https://visualgo.net/');
    expect(safeUrl('javascript:alert(1)')).toBeNull();
    expect(safeUrl('data:text/html,hi')).toBeNull();
    expect(safeUrl('not a link')).toBeNull();
  });

  it('recognises YouTube without being fooled by look-alikes', () => {
    expect(isYouTubeUrl('https://www.youtube.com/watch?v=abc')).toBe(true);
    expect(isYouTubeUrl('https://notyoutube.com/watch')).toBe(false);
  });
});
