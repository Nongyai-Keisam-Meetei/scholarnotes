import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, CloudUpload, X } from 'lucide-react';
import type { ResourceCategory, SubjectCode } from '@/lib/scholar-data';
import { ACCEPTED_FILES, fileProblem } from '@/lib/drive-files';
import { useScholar } from './ScholarProvider';

interface UploadMaterialModalProps {
  open: boolean;
  onClose: () => void;
  defaultSubject?: SubjectCode;
  heading?: string;
  includeMisc?: boolean;
  onUploaded?: (subject: SubjectCode, resourceId: string) => void;
}

export function UploadMaterialModal({
  open,
  onClose,
  defaultSubject = 'MA1102',
  heading = 'Upload class material',
  includeMisc = true,
  onUploaded,
}: UploadMaterialModalProps) {
  const { subjects, uploadResource, showToast } = useScholar();
  const [subject, setSubject] = useState<SubjectCode>(defaultSubject);
  const [category, setCategory] = useState<ResourceCategory>('notes');
  const [title, setTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  // 'sending' and 'done' play the upload animation before the modal closes.
  const [phase, setPhase] = useState<'idle' | 'sending' | 'done'>('idle');
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout);
    },
    []
  );

  if (!open) return null;

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'idle') return;
    if (!selectedFile) {
      showToast('Choose a file to upload first.');
      return;
    }
    setPhase('sending');
    const id = await uploadResource({
      file: selectedFile,
      subject,
      category,
      title: title.trim(),
    });
    if (!id) {
      setPhase('idle');
      return;
    }
    setPhase('done');
    timersRef.current = [
      setTimeout(() => {
        setPhase('idle');
        setTitle('');
        setSelectedFile(null);
        onClose();
        showToast('Material uploaded and shared with everyone!');
        onUploaded?.(subject, id);
      }, 700),
    ];
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-light-inverse-surface/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upload-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && phase === 'idle') onClose();
      }}
    >
      <form
        onSubmit={handlePublish}
        className="relative overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant rounded w-full max-w-md p-6 flex flex-col gap-5 shadow-lg"
      >
        {phase !== 'idle' && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 z-10 bg-light-surface-container-lowest flex flex-col items-center justify-center gap-4 p-6 text-center"
          >
            {phase === 'sending' ? (
              <>
                <motion.div
                  animate={{ y: [6, -8, 6] }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-14 h-14 rounded-full bg-light-secondary-container text-light-secondary flex items-center justify-center"
                >
                  <CloudUpload className="w-7 h-7" aria-hidden="true" />
                </motion.div>
                <p className="font-title text-title-md text-light-on-surface">
                  Uploading to Drive…
                </p>
                <div className="w-48 h-1.5 rounded-full bg-light-surface-container overflow-hidden">
                  <motion.div
                    className="h-full bg-light-secondary rounded-full"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                </div>
              </>
            ) : (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 16 }}
                  className="w-14 h-14 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center"
                >
                  <Check className="w-7 h-7" aria-hidden="true" />
                </motion.div>
                <p className="font-title text-title-md text-light-on-surface">
                  Uploaded!
                </p>
              </>
            )}
          </motion.div>
        )}
        <div className="flex items-center justify-between">
          <h2
            id="upload-modal-title"
            className="font-headline text-title-lg text-light-on-surface"
          >
            {heading}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            <X className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              Subject
            </span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectCode)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none"
            >
              {subjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.code} · {sub.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              Material type
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ResourceCategory)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none"
            >
              <option value="notes">Class Notes (Community)</option>
              <option value="slides">Lecture Slides (PDF)</option>
              <option value="books">Reference Book (PDF)</option>
              {includeMisc && (
                <option value="misc">Miscellaneous</option>
              )}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">
              Document title (optional)
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Week 10 Problem Set Solutions"
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none"
            />
          </label>

          <label className="border border-dashed border-light-outline rounded p-6 text-center bg-light-surface-container-low hover:bg-pale-sky/40 transition-colors cursor-pointer flex flex-col items-center gap-1.5">
            <CloudUpload
              className="w-7 h-7 text-light-secondary"
              aria-hidden="true"
            />
            <span className="font-label text-label-md text-light-on-surface">
              {selectedFile?.name || 'Choose a file'}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              PDF, Word, PowerPoint, images or text, up to 100 MB · Visible to all classmates.
            </span>
            <input
              type="file"
              accept={ACCEPTED_FILES}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                const problem = fileProblem(file);
                if (problem) {
                  showToast(problem);
                  return;
                }
                setSelectedFile(file);
              }}
            />
          </label>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded border border-light-outline-variant text-label-lg font-label text-light-on-surface hover:bg-light-surface-container-low transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary text-label-lg font-label hover:opacity-90 transition-opacity"
          >
            Publish to subject
          </button>
        </div>
      </form>
    </div>
  );
}
