import { createFileRoute } from "@tanstack/react-router";

import { DashboardView } from "@/components/DashboardView";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Scholar Notes" },
      { name: "description", content: "Today's classes, attendance, pinned subjects and recent files in your Scholar Notes workspace." },
      { property: "og:title", content: "Dashboard — Scholar Notes" },
      { property: "og:description", content: "Today's classes, attendance, pinned subjects and recent files in your Scholar Notes workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardView,
});
