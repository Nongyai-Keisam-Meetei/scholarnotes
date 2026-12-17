import { createFileRoute } from "@tanstack/react-router";

import { ProfileView } from "@/components/ProfileView";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Scholar Notes" },
      { name: "description", content: "Your Scholar Notes profile, enrolled subjects and preferences." },
      { property: "og:title", content: "Profile — Scholar Notes" },
      { property: "og:description", content: "Your Scholar Notes profile, enrolled subjects and preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfileView,
});
