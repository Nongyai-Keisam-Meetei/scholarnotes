import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { StudyGuideView } from "@/components/StudyGuideView";

export const Route = createFileRoute("/_authenticated/study-guide")({
  validateSearch: z.object({ note: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "AI Study Guide — Scholar Notes" },
      { name: "description", content: "Turn your class notes into a concise study guide with key concepts and practice questions." },
      { property: "og:title", content: "AI Study Guide — Scholar Notes" },
      { property: "og:description", content: "Turn your class notes into a concise study guide with key concepts and practice questions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudyGuideView,
});
