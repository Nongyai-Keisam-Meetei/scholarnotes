import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { SyllabusView } from "@/components/SyllabusView";

export const Route = createFileRoute("/_authenticated/syllabus")({
  validateSearch: z.object({ subject: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Syllabus — Scholar Notes" },
      { name: "description", content: "Topics, textbooks and references for each subject." },
    ],
  }),
  component: SyllabusView,
});
