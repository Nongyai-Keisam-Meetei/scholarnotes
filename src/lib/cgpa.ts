// Credits for every graded subject, from the curriculum. Elective slots are generic, since any
// elective of a slot carries the same credits.
export interface GradedSubject {
  key: string;
  label: string;
  credits: number;
}

const row = (key: string, label: string, credits: number): GradedSubject => ({ key, label, credits });
const elective = (n: string) => row(`DEC-${n}`, `Department Elective ${n}`, 3);

export const GRADED: Record<number, GradedSubject[]> = {
  1: [
    row('CH1101', 'Engineering Chemistry', 4), row('ME1101', 'Engineering Mechanics', 4),
    row('ME1102', 'Engineering Drawing', 3), row('MA1101', 'Engineering Mathematics-I', 3),
    row('PH1101', 'Engineering Physics-I', 4), row('HS1101', 'Communication Skills', 3),
  ],
  2: [
    row('CS1201', 'Introduction to Computing', 5), row('EE1201', 'Basic Electrical Engineering', 4),
    row('MA1201', 'Engineering Mathematics-II', 3), row('EC1201', 'Basic Electronics Circuits', 4),
    row('CE1201', 'Environmental Engineering', 3), row('ME1201', 'Engineering Workshop', 3),
  ],
  3: [
    row('MA2301', 'Engineering Mathematics III', 3), row('CS2301', 'Data Structures', 4.5),
    row('CS2302', 'Discrete Structures', 3), row('CS2303', 'Digital Logic Design', 4.5),
    row('HS2301', 'Managerial Economics & Financial Accounting', 3), row('CS2304', 'Programming in Python', 4),
  ],
  4: [
    row('CS2401', 'Formal Languages and Automata Theory', 4), row('CS2402', 'Design and Analysis of Algorithms', 4.5),
    row('CS2403', 'Computer Organization and Architecture', 4), row('MA2401', 'Probability and Random Processes', 3),
    row('CS2404', 'Object Oriented Programming', 4.5),
  ],
  5: [
    row('MA3501', 'Optimization Techniques', 3), row('CS3501', 'Software Engineering', 3),
    row('CS3502', 'Operating Systems', 4.5), row('CS3503', 'Compiler Design', 4.5),
    row('CS3504', 'Data Communication', 3), elective('I'),
  ],
  6: [
    row('CS3601', 'Database Management Systems', 4.5), row('CS3602', 'Computer Networks', 4.5),
    row('CS3603', 'Artificial Intelligence', 3), elective('II'), elective('III'), row('CS3639', 'Minor Project', 2),
  ],
  7: [
    row('CS4701', 'Computer Graphics', 4.5), row('CS4702', 'Machine Learning', 4.5), elective('IV'),
    row('OEC-I', 'Open Elective I', 3), row('CS4739', 'Project - I', 4), row('CS4738', 'Internship', 2),
  ],
  8: [
    elective('V'), row('OEC-II', 'Open Elective II', 3), row('CS4835', 'Seminar', 1), row('CS4839', 'Project - II', 6),
  ],
};

/** Grade point average of the subjects that have a grade point, or null when none has. */
export function gradeAverage(subjects: GradedSubject[], grades: Record<string, number>) {
  let points = 0;
  let credits = 0;
  for (const s of subjects) {
    const grade = grades[s.key];
    if (grade === undefined) continue;
    points += grade * s.credits;
    credits += s.credits;
  }
  return credits ? { value: points / credits, credits } : null;
}
