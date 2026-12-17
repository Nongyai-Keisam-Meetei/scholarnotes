import { createFileRoute } from "@tanstack/react-router";

import { AuthView } from "@/components/AuthView";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — Scholar Notes" },
      { name: "description", content: "Sign in or create your Scholar Notes account to keep your class notes, attendance and calendar on every device." },
      { property: "og:title", content: "Sign in — Scholar Notes" },
      { property: "og:description", content: "Sign in or create your Scholar Notes account to keep your class notes, attendance and calendar on every device." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthView,
});
