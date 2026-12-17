import { useState } from 'react';
import { Link, useSearch } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { ArrowLeft, Download, FileUp, LoaderCircle, Sparkles } from 'lucide-react';

import { triggerFileDownload } from '@/lib/scholar-data';
import {
  MAX_TEXT_CHARS,
  MIN_TEXT_CHARS,
  noteToGuideText,
  studyGuideToText,
  uploadKind,
  uploadProblem,
  type StudyGuide,
  type StudyGuideInput,
} from '@/lib/study-guide';
import { generateStudyGuide } from '@/lib/study-guide.functions';
import type { SubjectFilter } from '@/lib/library-filters';

import { AppShell } from './AppShell';
import { useScholar } from './ScholarProvider';

type Source = 'library' | 'upload';

const fieldClass =
  'w-full min-w-0 px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none';

async function fileToBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

export function StudyGuideView() {
  const search = useSearch({ from: '/_authenticated/study-guide' });
  const { subjects, resources } = useScholar();

  const preselected = resources.find((r) => r.id === search.note) ?? null;
  const [source, setSource] = useState<Source>('library');
  const [subject, setSubject] = useState<SubjectFilter>(preselected?.subject ?? 'all');
  const [noteId, setNoteId] = useState<string>(preselected?.id ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [guide, setGuide] = useState<StudyGuide | null>(null);

  const subjectNotes = resources.filter((r) => subject === 'all' || r.subject === subject);
  const selectedNote = subjectNotes.find((r) => r.id === noteId) ?? null;

  const generate = useServerFn(generateStudyGuide);
  const mutation = useMutation({
    mutationFn: (input: StudyGuideInput) => generate({ data: input }),
    onSuccess: (result) => {
      if (result.error !== null) {
        setProblem(result.error);
        return;
      }
      setGuide(result.guide);
    },
    onError: () => setProblem("We couldn't create the study guide. Check your connection and try again."),
  });

  const chooseFile = (picked: File | null) => {
    setFile(picked);
    setProblem(picked ? uploadProblem(picked) : null);
  };

  const canCreate =
    !mutation.isPending &&
    (source === 'library' ? selectedNote !== null : file !== null && uploadProblem(file) === null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreate) return;
    setProblem(null);
    setGuide(null);

    if (source === 'library' && selectedNote) {
      mutation.mutate({ kind: 'text', title: selectedNote.title, text: noteToGuideText(selectedNote) });
      return;
    }
    if (!file) return;
    const title = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'My notes';
    if (uploadKind(file.name) === 'pdf') {
      mutation.mutate({ kind: 'pdf', title, fileName: file.name, base64: await fileToBase64(file) });
      return;
    }
    const text = (await file.text()).trim().slice(0, MAX_TEXT_CHARS);
    if (text.length < MIN_TEXT_CHARS) {
      setProblem('That file has too little text to build a guide from.');
      return;
    }
    mutation.mutate({ kind: 'text', title, text });
  };

  const sourceTabs: { key: Source; label: string }[] = [
    { key: 'library', label: 'From the library' },
    { key: 'upload', label: 'Upload a file' },
  ];

  return (
    <AppShell activeNav="subject-notes">
      <header className="flex flex-col gap-3 border-b border-light-outline-variant pb-6">
        <Link
          to="/subject-notes"
          className="inline-flex items-center gap-1.5 self-start font-label text-label-md text-light-secondary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to library
        </Link>
        <div className="flex flex-col gap-1 min-w-0">
          <p className="font-mono text-label-sm text-light-on-surface-variant uppercase tracking-wider">
            AI study helper
          </p>
          <h1 className="font-headline text-headline-lg text-light-on-surface">Study guide</h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl">
            Pick notes from the library or upload your own, and get the key concepts and a set of
            practice questions to revise from.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          aria-label="Choose notes"
          className="lg:col-span-5 min-w-0 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-4"
        >
          <div role="tablist" aria-label="Where the notes come from" className="flex flex-wrap gap-2">
            {sourceTabs.map((tab) => {
              const selected = source === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => {
                    setSource(tab.key);
                    setProblem(tab.key === 'upload' && file ? uploadProblem(file) : null);
                  }}
                  className={`px-3 py-1.5 rounded border whitespace-nowrap transition-colors duration-100 ${
                    selected
                      ? 'border-light-secondary bg-light-secondary-container text-light-secondary'
                      : 'border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="font-label text-label-md">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {source === 'library' ? (
            <>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Subject</span>
                <select
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value as SubjectFilter);
                    setNoteId('');
                  }}
                  className={fieldClass}
                >
                  <option value="all">All subjects</option>
                  {subjects.map((s) => (
                    <option key={s.code} value={s.code}>
                      {s.code} · {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Note</span>
                <select value={noteId} onChange={(e) => setNoteId(e.target.value)} className={fieldClass}>
                  <option value="">Choose a note…</option>
                  {subjectNotes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </label>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                The library keeps a summary of each note, not the whole file, so the guide is built
                from that summary. For a guide from a full document, upload the file.
              </p>
            </>
          ) : (
            <>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Notes file</span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,.markdown,.csv,.tex,application/pdf,text/plain"
                  onChange={(e) => chooseFile(e.target.files?.[0] ?? null)}
                  className={`${fieldClass} file:mr-3 file:rounded file:border-0 file:bg-light-secondary-container file:text-light-on-secondary-container file:px-3 file:py-1 file:font-label`}
                />
              </label>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                PDF or text file, up to 5 MB. The file is only read to write your guide; it is not
                added to the library.
              </p>
            </>
          )}

          {problem && (
            <p role="alert" className="rounded bg-light-error-container text-light-on-error-container px-3 py-2 font-body text-body-sm">
              {problem}
            </p>
          )}

          <button
            type="submit"
            disabled={!canCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 transition-opacity duration-100 disabled:opacity-50"
          >
            {mutation.isPending ? (
              <LoaderCircle className="w-[18px] h-[18px] animate-spin" aria-hidden="true" />
            ) : source === 'upload' ? (
              <FileUp className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Sparkles className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
            <span className="font-label text-label-lg">
              {mutation.isPending ? 'Writing your guide…' : 'Create study guide'}
            </span>
          </button>
        </form>

        <section
          aria-label="Study guide"
          aria-live="polite"
          className="lg:col-span-7 min-w-0 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-5"
        >
          {mutation.isPending ? (
            <div role="status" className="py-10 flex flex-col items-center gap-3 text-center">
              <LoaderCircle className="w-6 h-6 animate-spin text-light-secondary" aria-hidden="true" />
              <p className="font-body text-body-md text-light-on-surface-variant">
                Reading your notes and writing the guide. This can take up to a minute.
              </p>
            </div>
          ) : guide ? (
            <>
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 border-b border-light-outline-variant pb-4">
                <div className="flex flex-col gap-2 min-w-0">
                  <h2 className="font-headline text-title-lg text-light-on-surface">{guide.title}</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">{guide.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => triggerFileDownload('Study_Guide.txt', studyGuideToText(guide))}
                  aria-label="Download study guide"
                  title="Download"
                  className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low shrink-0"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-title text-title-md text-light-on-surface">Key concepts</h3>
                <dl className="flex flex-col gap-3">
                  {guide.keyConcepts.map((concept, i) => (
                    <div key={i} className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-1">
                      <dt className="font-label text-label-lg text-light-on-surface">{concept.term}</dt>
                      <dd className="font-body text-body-md text-light-on-surface-variant">{concept.explanation}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-title text-title-md text-light-on-surface">Practice questions</h3>
                <ol className="flex flex-col gap-3">
                  {guide.practiceQuestions.map((item, i) => (
                    <li key={i} className="rounded border border-light-outline-variant p-3 flex flex-col gap-2">
                      <p className="font-body text-body-md text-light-on-surface">
                        <span className="font-mono text-label-sm text-light-secondary mr-2">Q{i + 1}</span>
                        {item.question}
                      </p>
                      <details>
                        <summary className="cursor-pointer font-label text-label-md text-light-secondary">
                          Show answer
                        </summary>
                        <p className="mt-2 font-body text-body-md text-light-on-surface-variant">{item.answer}</p>
                      </details>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          ) : (
            <p className="py-10 text-center font-body text-body-md text-light-on-surface-variant">
              Your study guide will appear here.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
