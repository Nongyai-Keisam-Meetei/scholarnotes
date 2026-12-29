import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { PersistentShell } from "@/components/AppShell";
import { AppSkeleton } from "@/components/AppSkeleton";
import { DownloadToast } from "@/components/DownloadToast";
import { OfflineSupport } from "@/components/OfflineSupport";
import { Haptics } from "@/components/Haptics";
import { ReminderAction } from "@/components/ReminderAction";
import { useScholar } from "@/components/ScholarProvider";
import { supabase } from "@/integrations/supabase/client";
import { isOffline, storedUser } from "@/lib/offline";

// Everything under this folder needs a signed-in student. The session lives in the
// browser, so the gate runs client-side only.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    // Runs on every page change, so read the saved session instead of asking the server
    // (getUser) each time. Data stays protected by the database's row-level security.
    // A device that is signed in opens at once: renewing an old session needs the network, and
    // the auth listener sends the student to sign in if that fails.
    if (storedUser()) return;
    const { data } = await supabase.auth.getSession();
    // Offline, an expired session can't be renewed, so the saved sign-in is accepted
    // for viewing what is already on the device.
    if (!data.session && !(isOffline() && storedUser())) throw redirect({ to: "/auth" });
  },
  pendingComponent: AppSkeleton,
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { workspaceStatus } = useScholar();

  if (workspaceStatus === "ready") return (
    <>
      <PersistentShell>
        <Outlet />
      </PersistentShell>
      <DownloadToast />
      <Haptics />
      <ReminderAction />
      <OfflineSupport />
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
