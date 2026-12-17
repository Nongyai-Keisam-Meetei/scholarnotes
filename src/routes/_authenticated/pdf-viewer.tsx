import { createFileRoute } from "@tanstack/react-router";

import { PdfViewerView } from "@/components/PdfViewerView";

export const Route = createFileRoute("/_authenticated/pdf-viewer")({
  head: () => ({
    meta: [
      { title: "PDF Viewer — Scholar Notes" },
      { name: "description", content: "Read lecture PDFs with page navigation, highlights and notes." },
      { property: "og:title", content: "PDF Viewer — Scholar Notes" },
      { property: "og:description", content: "Read lecture PDFs with page navigation, highlights and notes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PdfViewerView,
});
