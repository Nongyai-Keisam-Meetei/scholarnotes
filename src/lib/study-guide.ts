import { z } from 'zod';

import type { ResourceItem } from './scholar-data';

/** Largest file a student can upload for a study guide. */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
/** Longest note text sent to the model; longer text files are cut to this length. */
export const MAX_TEXT_CHARS = 120_000;
/** Shortest note text worth turning into a guide. */
export const MIN_TEXT_CHARS = 20;

export interface StudyGuide {
  title: string;
  summary: string;
  keyConcepts: { term: string; explanation: string }[];
  practiceQuestions: { question: string; answer: string }[];
}

export const studyGuideSchema = z.object({
  title: z.string(),
  summary: z.string(),
  keyConcepts: z.array(z.object({ term: z.string(), explanation: z.string() })).min(1),
  practiceQuestions: z.array(z.object({ question: z.string(), answer: z.string() })).min(1),
});

const title = z.string().trim().min(1).max(200);

export const studyGuideInputSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('text'),
    title,
    text: z.string().trim().min(MIN_TEXT_CHARS).max(MAX_TEXT_CHARS),
  }),
  z.object({
    kind: z.literal('pdf'),
    title,
    fileName: z.string().trim().min(1).max(200),
    // Base64 is 4 characters for every 3 bytes.
    base64: z
      .string()
      .min(1)
      .max(Math.ceil(MAX_UPLOAD_BYTES / 3) * 4),
  }),
]);

export type StudyGuideInput = z.infer<typeof studyGuideInputSchema>;

export type StudyGuideResult = { guide: StudyGuide; error: null } | { guide: null; error: string };

const TEXT_EXTENSIONS = ['txt', 'md', 'markdown', 'csv', 'tex'];

/** Which uploads the guide can read: PDFs and plain-text notes. */
export function uploadKind(fileName: string): 'pdf' | 'text' | null {
  const extension = fileName.split('.').pop()?.toLowerCase() ?? '';
  if (extension === 'pdf') return 'pdf';
  return TEXT_EXTENSIONS.includes(extension) ? 'text' : null;
}

/** Explains why an upload is refused, or returns null when it can be used. */
export function uploadProblem(file: { name: string; size: number }): string | null {
  if (!uploadKind(file.name)) return 'Choose a PDF or a text file (.txt or .md).';
  if (file.size === 0) return 'That file is empty.';
  if (file.size > MAX_UPLOAD_BYTES) return 'That file is larger than 5 MB. Choose a smaller one.';
  return null;
}

/** Everything the library stores about a note, as text the model can study. */
export function noteToGuideText(item: ResourceItem): string {
  return [
    `Title: ${item.title}`,
    `Subject: ${item.subject}`,
    `Type: ${item.badgeLabel}`,
    '',
    item.previewBody,
    item.formula ? `\nFormula:\n${item.formula}` : '',
    item.codeSnippet ? `\nCode (${item.codeLanguage || 'Python'}):\n${item.codeSnippet}` : '',
  ]
    .filter((part) => part !== '')
    .join('\n');
}

export function studyGuideToText(guide: StudyGuide): string {
  return [
    guide.title,
    '',
    guide.summary,
    '',
    'KEY CONCEPTS',
    ...guide.keyConcepts.map((c, i) => `${i + 1}. ${c.term}: ${c.explanation}`),
    '',
    'PRACTICE QUESTIONS',
    ...guide.practiceQuestions.map((q, i) => `${i + 1}. ${q.question}\n   Answer: ${q.answer}`),
  ].join('\n');
}
