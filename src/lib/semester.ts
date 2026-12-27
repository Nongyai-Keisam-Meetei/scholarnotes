export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

/** The semester stored on the account, or null if it was never set. */
export function parseSemester(value: unknown): number | null {
  const n = Number(value);
  return SEMESTERS.includes(n) ? n : null;
}
