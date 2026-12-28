/** One course of the syllabus. Topics are [title, detail]. */
export interface Syllabus {
  prerequisite: string;
  topics: [string, string][];
  texts: string[];
  references: string[];
}

export const MAX_TOPIC = 120;

/** How a ticked topic is stored. */
export const topicKey = (code: string, topic: string) => `${code}|${topic}`;
