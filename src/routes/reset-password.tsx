import { createFileRoute } from "@tanstack/react-router";

import { ResetPasswordView } from "@/components/ResetPasswordView";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — Scholar Notes" },
      { name: "description", content: "Set a new password for your Scholar Notes account." },
      { property: "og:title", content: "Choose a new password — Scholar Notes" },
      { property: "og:description", content: "Set a new password for your Scholar Notes account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordView,
});
