import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Camera, Check, CloudUpload, X } from 'lucide-react';
import type { ResourceCategory, SubjectCode } from '@/lib/scholar-data';
import { ACCEPTED_FILES, MAX_IMAGES_PER_SET, formatSize, imageSetProblem, isImageFile } from '@/lib/drive-files';
import type { UploadProgress } from '@/lib/upload-progress';
import { CameraCapture } from './CameraCapture';
import { isYouTubeUrl, safeUrl } from '@/lib/links';
import { useScholar } from './ScholarProvider';
import { MAX_TOPIC } from '@/lib/syllabus';
import { SYLLABUS } from '@/lib/syllabus-data';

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
  defaultSubject = '',
  heading = 'Upload class material',
  includeMisc = true,
  onUploaded,
}: UploadMaterialModalProps) {
  const reduceMotion = useReducedMotion();
  const { subjects, uploadResource, shareLink, showToast } = useScholar();
  const [picked, setSubject] = useState<SubjectCode>(defaultSubject);
  // Fall back to the first course, or to "General" while the timetable is empty.
  const subject = subjects.some((s) => s.code === picked) ? picked : (subjects[0]?.code ?? 'General');
  const [category, setCategory] = useState<ResourceCategory | 'video' | 'website'>('notes');
  const [url, setUrl] = useState('');
  const isLink = category === 'video' || category === 'website';
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  // 'sending' and 'done' play the upload animation before the modal closes.
  const [phase, setPhase] = useState<'idle' | 'sending' | 'done'>('idle');
  const [cameraOpen, setCameraOpen] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(
    () => () => {
      timersRef.current.forEach(clearTimeout);
    },
    []
  );

  if (!open) return null;

  const percent = Math.round((progress?.fraction ?? 0) * 100);

  // Photos join images already picked; any other kind of file is replaced.
  const keptImages = selectedFiles.every((file) => isImageFile(file.name)) ? selectedFiles : [];

  const addPhotos = (photos: File[]) => {
    setCameraOpen(false);
    const files = [...keptImages, ...photos];
    const problem = imageSetProblem(files);
    if (problem) showToast(problem);
    else setSelectedFiles(files);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'idle') return;
    if (isLink) {
      const link = safeUrl(url);
      if (!link || (category === 'video' && !isYouTubeUrl(link))) {
        showToast(category === 'video' ? 'Paste a YouTube video link.' : 'Enter a valid web address.');
        return;
      }
    } else if (selectedFiles.length === 0) {
      showToast('Choose a file to upload first.');
      return;
    }
    setPhase('sending');
    setProgress({ filesDone: 0, fileCount: selectedFiles.length, fraction: 0 });
    const id =
      category === 'video' || category === 'website'
        ? await shareLink({ url, subject, title: title.trim(), topic: topic.trim() })
        : await uploadResource({
            files: selectedFiles,
            subject,
            category,
            title: title.trim(),
            topic: topic.trim(),
            onProgress: setProgress,
          });
    setProgress(null);
    if (!id) {
      setPhase('idle');
      return;
    }
    setPhase('done');
    timersRef.current = [
      setTimeout(() => {
        setPhase('idle');
        setTitle('');
        setTopic('');
        setSelectedFiles([]);
        setUrl('');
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
      <motion.form
        initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 32 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 26 }}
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
                  {isLink
                    ? 'Sharing link…'
                    : percent >= 100
                    ? 'Finishing up…'
                    : progress && progress.fileCount > 1
                      ? `Uploading ${Math.min(progress.filesDone + 1, progress.fileCount)} of ${progress.fileCount} to Drive…`
                      : 'Uploading to Drive…'}
                </p>
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    role="progressbar"
                    aria-label="Upload progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                    className="w-56 h-2 rounded-full bg-light-surface-container overflow-hidden"
                  >
                    <motion.div
                      className="h-full bg-light-secondary rounded-full"
                      initial={{ width: '0%' }}
                      animate={{ width: `${percent}%` }}
                      transition={{ type: 'spring', stiffness: 160, damping: 24 }}
                    />
                  </div>
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                    {percent}%
                  </span>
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
              {subjects.length === 0 && <option value="General">General</option>}
              {subjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.sidebarLabel}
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
              onChange={(e) => setCategory(e.target.value as typeof category)}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none"
            >
              <option value="notes">Class Notes (Community)</option>
              <option value="pyq">Previous Year Questions (PYQ)</option>
              <option value="slides">Lecture Slides (PDF)</option>
              <option value="books">Reference Book (PDF)</option>
              <option value="video">YouTube video</option>
              <option value="website">Website link</option>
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

          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Topic (optional)</span>
            {/* Suggests the syllabus topics; anything else can be typed. */}
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              list="upload-topics"
              maxLength={MAX_TOPIC}
              placeholder="e.g., Hashing"
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none"
            />
            <datalist id="upload-topics">
              {(SYLLABUS[subject]?.topics ?? []).map(([name]) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </label>

          {isLink ? (
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                {category === 'video' ? 'YouTube link' : 'Website address'}
              </span>
              <input
                type="text"
                inputMode="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={category === 'video' ? 'https://youtu.be/…' : 'https://…'}
                className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-secondary focus:outline-none"
              />
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Visible to all classmates.
              </span>
            </label>
          ) : (
            <>
          <label className="border border-dashed border-light-outline rounded p-6 text-center bg-light-surface-container-low hover:bg-pale-sky/40 transition-colors cursor-pointer flex flex-col items-center gap-1.5">
            <CloudUpload
              className="w-7 h-7 text-light-secondary"
              aria-hidden="true"
            />
            <span className="font-label text-label-md text-light-on-surface">
              {selectedFiles.length === 0
                ? 'Choose a file or several images'
                : selectedFiles.length === 1
                  ? selectedFiles[0]!.name
                  : `${selectedFiles.length} images selected`}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              PDF, Word, PowerPoint, images or text, up to 100 MB · Pick up to {MAX_IMAGES_PER_SET} images
              to share them together · Visible to all classmates.
            </span>
            <input
              type="file"
              multiple
              accept={ACCEPTED_FILES}
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = '';
                if (files.length === 0) return;
                const problem = imageSetProblem(files);
                if (problem) {
                  showToast(problem);
                  return;
                }
                setSelectedFiles(files);
              }}
            />
          </label>
          <button
            type="button"
            onClick={() => setCameraOpen(true)}
            disabled={keptImages.length >= MAX_IMAGES_PER_SET}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded border border-light-outline-variant text-label-lg font-label text-light-on-surface hover:bg-light-surface-container-low transition-colors disabled:opacity-40"
          >
            <Camera className="w-[18px] h-[18px]" aria-hidden="true" />
            Take from camera
          </button>
          {selectedFiles.length > 1 && (
            <ul className="flex flex-col gap-1 max-h-32 overflow-y-auto scrollbar-thin rounded border border-light-outline-variant bg-light-surface px-3 py-2">
              {selectedFiles.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="flex items-center justify-between gap-2 font-body text-body-sm text-light-on-surface"
                >
                  <span className="truncate">
                    {file.name}{' '}
                    <span className="font-mono text-label-sm text-light-on-surface-variant">
                      {formatSize(file.size)}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => setSelectedFiles((prev) => prev.filter((_, i) => i !== index))}
                    className="shrink-0 w-6 h-6 rounded flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
            </>
          )}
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
      </motion.form>
      {cameraOpen && (
        <CameraCapture
          limit={MAX_IMAGES_PER_SET - keptImages.length}
          onDone={addPhotos}
          onCancel={() => setCameraOpen(false)}
        />
      )}
    </div>
  );
}
