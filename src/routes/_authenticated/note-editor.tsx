import { createFileRoute } from "@tanstack/react-router";

import { NoteEditorView } from "@/components/NoteEditorView";

export const Route = createFileRoute("/_authenticated/note-editor")({
  head: () => ({
    meta: [
      { title: "Note Editor — Scholar Notes" },
      { name: "description", content: "Write rich-text class notes with LaTeX formulas and code blocks." },
      { property: "og:title", content: "Note Editor — Scholar Notes" },
      { property: "og:description", content: "Write rich-text class notes with LaTeX formulas and code blocks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NoteEditorView,
});
