import { createFileRoute } from "@tanstack/react-router";

import { CalendarView } from "@/components/CalendarView";

export const Route = createFileRoute("/_authenticated/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar — Scholar Notes" },
      { name: "description", content: "Plan your term: exams, classes, activities and a study checklist." },
      { property: "og:title", content: "Calendar — Scholar Notes" },
      { property: "og:description", content: "Plan your term: exams, classes, activities and a study checklist." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarView,
});
