import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppSkeleton } from "@/components/AppSkeleton";
import { DownloadToast } from "@/components/DownloadToast";
import { useScholar } from "@/components/ScholarProvider";
import { supabase } from "@/integrations/supabase/client";

// Everything under this folder needs a signed-in student. The session lives in the
// browser, so the gate runs client-side only.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // Runs on every page change, so read the saved session instead of asking the server
    // (getUser) each time. Data stays protected by the database's row-level security.
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth" });
  },
  pendingComponent: AppSkeleton,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { workspaceStatus } = useScholar();

  if (workspaceStatus === "ready") return (
    <>
      <Outlet />
      <DownloadToast />
    </>
  );
  if (workspaceStatus === "loading") return <AppSkeleton />;

  return (
    <div
      role="alert"
      className="min-h-screen flex items-center justify-center bg-light-surface p-6 text-center font-body text-body-md text-light-on-surface-variant"
    >
      We couldn't load your notes. Check your connection and refresh the page.
    </div>
  );
}
