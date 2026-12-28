// B.Tech Computer Science & Engineering, NIT Manipur: curriculum applicable from 2024.
import type { Course } from './scholar-data';
import { normalizeCode } from './weekly-schedule';

type Subject = Pick<Course, 'code' | 'name'>;

/** "CS2301 Data Structures" becomes its code and name. */
const list = (...lines: string[]): Subject[] =>
  lines.map((line) => ({ code: line.slice(0, line.indexOf(' ')), name: line.slice(line.indexOf(' ') + 1) }));

/** Subjects everyone takes in each semester. */
export const SEMESTER_SUBJECTS: Record<number, Subject[]> = {
  1: list(
    'CH1101 Engineering Chemistry',
    'ME1101 Engineering Mechanics',
    'ME1102 Engineering Drawing',
    'MA1101 Engineering Mathematics-I',
    'PH1101 Engineering Physics-I',
    'HS1101 Communication Skills',
    'IC1191 Induction Programme',
    'IC1192 Extra Academic Activity-I',
  ),
  2: list(
    'CS1201 Introduction to Computing',
    'EE1201 Basic Electrical Engineering',
    'MA1201 Engineering Mathematics-II',
    'EC1201 Basic Electronics Circuits',
    'CE1201 Environmental Engineering',
    'ME1201 Engineering Workshop',
    'IC1291 Extra Academic Activity-II',
  ),
  3: list(
    'MA2301 Engineering Mathematics III',
    'CS2301 Data Structures',
    'CS2302 Discrete Structures',
    'CS2303 Digital Logic Design',
    'HS2301 Managerial Economics & Financial Accounting',
    'CS2304 Programming in Python',
    'SA2391 NCC/NSO',
  ),
  4: list(
    'CS2401 Formal Languages and Automata Theory',
    'CS2402 Design and Analysis of Algorithms',
    'CS2403 Computer Organization and Architecture',
    'MA2401 Probability and Random Processes',
    'CS2404 Object Oriented Programming',
    'SA2491 NCC/NSO',
  ),
  5: list(
    'MA3501 Optimization Techniques',
    'CS3501 Software Engineering',
    'CS3502 Operating Systems',
    'CS3503 Compiler Design',
    'CS3504 Data Communication',
  ),
  6: list(
    'CS3601 Database Management Systems',
    'CS3602 Computer Networks',
    'CS3603 Artificial Intelligence',
    'CS3639 Minor Project',
  ),
  7: list(
    'CS4701 Computer Graphics',
    'CS4702 Machine Learning',
    'CS4739 Project - I',
    'CS4738 Internship',
  ),
  8: list(
    'CS4835 Seminar',
    'CS4839 Project - II',
  ),
};

/** Electives to pick from. SWAYAM/NPTEL courses are added by hand. */
export const SEMESTER_ELECTIVES: Record<number, Subject[]> = {
  5: list(
    'CS3571 Digital Image Processing',
    'CS3572 Computational Geometry',
    'CS3573 Computational Systems Biology',
    'CS3574 Multimedia Systems',
    'CS3575 Logic in Computer Science',
  ),
  6: list(
    'CS3671 Human Computer Interaction',
    'CS3672 Algorithmic Game Theory',
    'CS3673 Graph Theory',
    'CS3674 Pattern Recognition',
    'CS3675 Learning with Kernels',
    'CS3676 Advanced Computer Architecture',
    'CS3677 Formal Methods for System Verification',
    'CS3678 Distributed Systems',
    'CS3679 Computational Number Theory & Cryptography',
    'CS3681 Wireless Sensor Networks',
    'CS3682 Parallel Algorithms',
    'CS3683 Functional & Logic Programming',
    'CS3684 Semantics for Programming Languages',
    'CS3685 Steganography',
    'CS3686 Data Mining',
    'CS3687 Optimization Methods',
    'CS3688 Information Transmission & Security',
  ),
  7: list(
    'CS4771 Speech Processing',
    'CS4772 Information Storage and Retrieval',
    'CS4773 Natural Language Processing',
    'CS4774 Principles of Robotics',
    'CS4775 Internet of Things',
    'CS4776 Digital Watermarking',
    'CS4777 Big Data',
    'CS4778 Intelligent Systems and Interfaces',
    'CS4779 Web Development Technologies',
    'CS4781 Advanced Operating Systems',
    'CS4782 Computer and Network Security',
    'CS4700 Ethical Hacking',
    'CS4753 Machine Learning (Open Elective)',
    'CS4752 The Joy of Computing using Python (Open Elective)',
  ),
  8: list(
    'CS4852 Artificial Intelligence (Open Elective)',
  ),
};

/**
 * The enrolled list for a semester. A subject already listed under the same code or name is kept
 * as it is, so faculty names and timetable codes (ME1149 for Engineering Drawing) survive.
 */
export function coursesForSemester(semester: number, current: Course[]): Course[] {
  return (SEMESTER_SUBJECTS[semester] ?? []).map(
    (subject) =>
      current.find(
        (c) =>
          normalizeCode(c.code) === subject.code || c.name.toLowerCase() === subject.name.toLowerCase()
      ) ?? { ...subject, faculty: '' }
  );
}

/** Whether every subject of the semester is already listed. */
export function hasSemesterSubjects(semester: number, current: Course[]): boolean {
  const kept = coursesForSemester(semester, current);
  return kept.every((course) => current.includes(course));
}
