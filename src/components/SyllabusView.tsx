import { useDeferredValue, useState } from 'react';
import { Link, useSearch } from '@tanstack/react-router';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { AppShell } from './AppShell';
import { Dropdown } from './Dropdown';
import { EmptyState } from './EmptyState';
import { useScholar } from './ScholarProvider';
import { SEMESTER_ELECTIVES, SEMESTER_SUBJECTS } from '@/lib/curriculum';
import { topicKey } from '@/lib/syllabus';
import { SYLLABUS } from '@/lib/syllabus-data';
import { normalizeCode } from '@/lib/weekly-schedule';

const card = 'rounded border border-light-outline-variant bg-light-surface-container-lowest p-4 sm:p-5';
const heading = 'font-headline text-title-md text-light-on-surface';
const enter = 'animate-in fade-in-0 duration-200 motion-reduce:animate-none';

/** A topic's description as separate points, split at semicolons and sentence ends. */
const points = (detail: string) =>
  detail
    .split(/;\s*|\.\s+(?=[A-Z])/)
    .map((part) => part.trim().replace(/\.$/, ''))
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1));

export function SyllabusView() {
  const { courses, resources, study, toggleTopic, semester } = useScholar();
  const search = useSearch({ from: '/_authenticated/syllabus' });
  const all = [...Object.values(SEMESTER_SUBJECTS), ...Object.values(SEMESTER_ELECTIVES)].flat();
  const mine = courses.map((c) => ({ code: normalizeCode(c.code), name: c.name || c.code }));
  // The heading and picker are drawn first; the long topic list follows, so taps aren't held up.
  const ready = useDeferredValue(true, false);
  const [picked, setPicked] = useState<string | null>(null);
  const code =
    picked ?? search.subject ?? mine.find((c) => SYLLABUS[c.code])?.code ?? mine[0]?.code ?? all[0]!.code;
  const name = mine.find((c) => c.code === code)?.name ?? all.find((c) => c.code === code)?.name ?? code;
  const syllabus = SYLLABUS[code];
  const option = (c: { code: string; name: string }) => ({ value: c.code, label: `${c.code} · ${c.name}` });
  const others = all.filter((c) => !mine.some((m) => m.code === c.code));
  const groups = [
    // A linked subject that is in neither list still has to show as the chosen one.
    ...(mine.some((c) => c.code === code) || all.some((c) => c.code === code)
      ? []
      : [{ options: [{ value: code, label: code }] }]),
    ...(mine.length > 0
      ? [{ label: semester ? `My subjects (semester ${semester})` : 'My subjects', options: mine.map(option) }]
      : []),
    { label: 'All subjects', options: others.map(option) },
  ];
  const done = syllabus?.topics.filter(([topic]) => study.topicsDone[topicKey(code, topic)]).length ?? 0;

  return (
    <AppShell activeNav="syllabus">
      <Link
        to="/subject-notes"
        search={{ subject: code }}
        className="self-start inline-flex items-center gap-1.5 rounded border border-light-outline-variant px-3 py-2 font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Back to notes
      </Link>

      <header className={`flex flex-col gap-1 border-b border-light-outline-variant pb-6`}>
        <p className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">
          B.Tech CSE · 2024 curriculum
        </p>
        <h1 className="font-headline text-headline-lg text-light-on-surface">Syllabus</h1>
      </header>

      <div>
      <Dropdown
        label="Subject"
        value={code}
        onChange={setPicked}
        groups={groups}
        className="w-full max-w-xl"
      />
      </div>

      {!ready ? null : !syllabus ? (
        <EmptyState
          icon={BookOpen}
          title="No syllabus for this subject yet"
          body={`${name} has no detailed syllabus in the curriculum document.`}
        />
      ) : (
        <div key={code} className={`${enter} grid grid-cols-1 lg:grid-cols-12 gap-4 items-start`}>
          <section aria-label="Topics" className={`${card} lg:col-span-8 flex flex-col gap-2`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className={heading}>{name}</h2>
              <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                {done} of {syllabus.topics.length} topics done
              </span>
            </div>
            {syllabus.prerequisite && (
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Prerequisite: {syllabus.prerequisite}
              </p>
            )}
            <ul className="flex flex-col divide-y divide-light-outline-variant">
              {syllabus.topics.map(([topic, detail]) => {
                const tagged = resources.filter((r) => r.subject === code && r.topic === topic).length;
                return (
                  <li key={topic} className="flex items-start gap-3 py-3">
                    <input
                      type="checkbox"
                      aria-label={`Done: ${topic}`}
                      checked={Boolean(study.topicsDone[topicKey(code, topic)])}
                      onChange={() => toggleTopic(topicKey(code, topic))}
                      className="mt-1 h-5 w-5 shrink-0 accent-light-secondary"
                    />
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface">{topic}</p>
                      {detail && (
                        <ul className="mt-2 mb-1 flex max-w-prose list-disc flex-col gap-1.5 pl-4 font-body text-body-md leading-relaxed text-light-on-surface marker:text-light-secondary">
                          {points(detail).map((point, i) => (
                            <li key={i}>{point}</li>
                          ))}
                        </ul>
                      )}
                      {tagged > 0 && (
                        <Link
                          to="/subject-notes"
                          search={{ subject: code, topic }}
                          className="font-label text-label-md text-light-secondary hover:underline"
                        >
                          {tagged} {tagged === 1 ? 'note' : 'notes'}
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
          {syllabus.texts.length + syllabus.references.length > 0 && (
          <section aria-label="Books" className={`${card} lg:col-span-4 flex flex-col gap-3`}>
            {[
              { title: 'Textbooks', books: syllabus.texts },
              { title: 'References', books: syllabus.references },
            ].map(
              ({ title, books }) =>
                books.length > 0 && (
                  <div key={title} className="flex flex-col gap-1.5">
                    <h2 className={heading}>{title}</h2>
                    <ol className="list-decimal pl-5 flex flex-col gap-1.5 font-body text-body-sm text-light-on-surface">
                      {books.map((book) => (
                        <li key={book}>{book}</li>
                      ))}
                    </ol>
                  </div>
                )
            )}
          </section>
          )}
        </div>
      )}
    </AppShell>
  );
}
