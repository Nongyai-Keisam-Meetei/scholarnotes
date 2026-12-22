import { describe, expect, it } from 'vitest';

import { isImageFile, isPdfFile } from '@/lib/drive-files';

describe('file kinds', () => {
  it('recognises PDFs by extension, ignoring case', () => {
    expect(isPdfFile('Week 9 notes.PDF')).toBe(true);
    expect(isPdfFile('slides.pptx')).toBe(false);
    expect(isPdfFile('notes')).toBe(false);
  });

  it('recognises the image types students can upload', () => {
    expect(isImageFile('board.png')).toBe(true);
    expect(isImageFile('board.JPG')).toBe(true);
    expect(isImageFile('board.jpeg')).toBe(true);
    expect(isImageFile('board.pdf')).toBe(false);
    expect(isImageFile('board.png.exe')).toBe(false);
  });
});

import { imageSetProblem } from '@/lib/drive-files';
import { cleanImages } from '@/lib/shared-resources';

describe('image sets', () => {
  const file = (name: string, size = 10) => ({ name, size });

  it('accepts several images and rejects mixed or oversized groups', () => {
    expect(imageSetProblem([file('a.png'), file('b.jpg')])).toBeNull();
    expect(imageSetProblem([file('a.png'), file('b.pdf')])).toMatch(/only images/);
    expect(imageSetProblem(Array.from({ length: 21 }, (_, i) => file(`i${i}.png`)))).toMatch(/up to 20/);
    expect(imageSetProblem([file('a.pdf')])).toBeNull();
  });

  it('drops malformed stored images', () => {
    expect(
      cleanImages([
        { driveFileId: 'abc_1', fileName: 'a.png', size: 5 },
        { driveFileId: '../x', fileName: 'b.png' },
        { driveFileId: 'def', fileName: 'c.exe' },
        'nope',
      ])
    ).toEqual([{ driveFileId: 'abc_1', fileName: 'a.png', size: 5 }]);
    expect(cleanImages('x')).toBeUndefined();
  });
});
