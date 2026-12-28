/** A student's own study records, saved privately with their workspace. */
export interface StudyRecord {
  /** Grade point (0 to 10) by subject key. */
  grades: Record<string, number>;
  /** Syllabus topics ticked off. */
  topicsDone: Record<string, true>;
}

export const EMPTY_STUDY: StudyRecord = { grades: {}, topicsDone: {} };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Saved data is read back defensively: anything malformed is dropped. */
export function sanitizeStudy(value: unknown): StudyRecord {
  if (!isObject(value)) return EMPTY_STUDY;
  const grades: Record<string, number> = {};
  if (isObject(value['grades'])) {
    for (const [key, grade] of Object.entries(value['grades']).slice(0, 100)) {
      if (typeof grade === 'number' && grade >= 0 && grade <= 10) grades[key] = grade;
    }
  }
  const topicsDone: Record<string, true> = {};
  if (isObject(value['topicsDone'])) {
    for (const [key, done] of Object.entries(value['topicsDone']).slice(0, 2000)) {
      if (done === true) topicsDone[key] = true;
    }
  }
  return { grades, topicsDone };
}
