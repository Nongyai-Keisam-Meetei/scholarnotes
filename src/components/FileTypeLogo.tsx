import { File as FileIcon, Globe, Play } from 'lucide-react';
import type { ResourceKind } from '@/lib/library-filters';

const TILE =
  'flex flex-col items-center justify-center gap-1 w-14 h-14 rounded-2xl shrink-0 transition-transform duration-150 group-hover:scale-105 motion-reduce:transform-none';

/** A page with a folded corner, cut off at the bottom so a label can sit under it. */
function PageTop() {
  return (
    <svg viewBox="0 0 20 13" className="h-[18px] w-6" fill="none" aria-hidden="true">
      <path d="M3 1h7.5L17 7.5V11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1z" fill="currentColor" />
      <path
        d="M10.5 1v5a1.5 1.5 0 0 0 1.5 1.5h5"
        stroke="white"
        strokeOpacity="0.85"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A whole page with two lines of text, for notes and documents. */
function PageWithText() {
  return (
    <svg viewBox="0 0 20 24" className="h-7 w-6" fill="none" aria-hidden="true">
      <path
        d="M3 1h9l6 6v14a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z"
        fill="currentColor"
      />
      <path
        d="M12 1v4.5A1.5 1.5 0 0 0 13.5 7H18"
        stroke="white"
        strokeOpacity="0.85"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M6 13.5h8M6 17.5h5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** The logo tile on a library card: PDF, PPT, JPG, a document, a video, a website or any other file. */
export function FileTypeLogo({ kind }: { kind: ResourceKind }) {
  switch (kind) {
    case 'pdf':
      return (
        <span className={`${TILE} bg-red-500/10 text-red-500`} title="PDF">
          <PageTop />
          <span aria-hidden="true" className="font-sans text-[11px] font-extrabold tracking-tight leading-none">
            PDF
          </span>
          <span className="sr-only">PDF</span>
        </span>
      );
    case 'slides':
      return (
        <span className={`${TILE} bg-orange-500/10 text-orange-500`} title="Slides">
          <PageTop />
          <span aria-hidden="true" className="font-sans text-[11px] font-extrabold tracking-tight leading-none">
            PPT
          </span>
          <span className="sr-only">Slides</span>
        </span>
      );
    case 'note':
      return (
        <span className={`${TILE} bg-blue-500/10 text-blue-500`} title="Note">
          <PageWithText />
          <span className="sr-only">Note</span>
        </span>
      );
    case 'image':
      return (
        <span className={`${TILE} bg-emerald-500/10 text-emerald-600`} title="Image">
          <PageTop />
          <span aria-hidden="true" className="font-sans text-[11px] font-extrabold tracking-tight leading-none">
            JPG
          </span>
          <span className="sr-only">Image</span>
        </span>
      );
    case 'youtube':
      return (
        <span className={`${TILE} bg-red-500/10 text-red-600`} title="YouTube video">
          <span className="flex h-7 w-10 items-center justify-center rounded-lg bg-red-600 text-white">
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          </span>
          <span className="sr-only">YouTube video</span>
        </span>
      );
    case 'link':
      return (
        <span className={`${TILE} bg-teal-500/10 text-teal-500`} title="Website">
          <Globe className="h-7 w-7" aria-hidden="true" />
          <span className="sr-only">Website</span>
        </span>
      );
    default:
      return (
        <span className={`${TILE} bg-slate-500/10 text-slate-500`} title="File">
          <FileIcon className="h-7 w-7" aria-hidden="true" />
          <span className="sr-only">File</span>
        </span>
      );
  }
}