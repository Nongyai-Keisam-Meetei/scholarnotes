import { createFileRoute } from "@tanstack/react-router";

import { NoticeBoardView } from "@/components/NoticeBoardView";

export const Route = createFileRoute("/_authenticated/notice-board")({
  head: () => ({
    meta: [
      { title: "Notice Board — Scholar Notes" },
      { name: "description", content: "Exam bulletins, class announcements and deadlines for your subjects." },
      { property: "og:title", content: "Notice Board — Scholar Notes" },
      { property: "og:description", content: "Exam bulletins, class announcements and deadlines for your subjects." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NoticeBoardView,
});
