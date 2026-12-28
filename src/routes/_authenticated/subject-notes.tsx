import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { SubjectNotesView } from "@/components/SubjectNotesView";

export const Route = createFileRoute("/_authenticated/subject-notes")({
  validateSearch: z.object({ subject: z.string().optional(), item: z.string().optional(), topic: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Subject Notes & PDFs — Scholar Notes" },
      { name: "description", content: "Browse notes, slides, books and PDFs for each of your subjects." },
      { property: "og:title", content: "Subject Notes & PDFs — Scholar Notes" },
      { property: "og:description", content: "Browse notes, slides, books and PDFs for each of your subjects." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SubjectNotesView,
});
