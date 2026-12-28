import { useSidebarCollapsed } from "@/lib/sidebar";
import { Logo } from "./Logo";

const block = "rounded bg-light-surface-container-high animate-pulse motion-reduce:animate-none";

/** Stands in for the app while the session and saved workspace load on first entry. */
export function AppSkeleton() {
  const [collapsed] = useSidebarCollapsed();
  return (
    <div
      role="status"
      aria-label="Loading your workspace"
      className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface"
    >
      <aside
        className={`hidden lg:flex shrink-0 flex-col gap-6 bg-light-surface-container-low border-r border-light-outline-variant ${
          collapsed ? "w-18 px-3 py-5" : "w-68 p-5"
        }`}
      >
        <div className="flex items-center gap-3">
          <Logo className="w-9 h-9" />
          <span className={collapsed ? "hidden" : "font-headline text-title-md"}>Scholar Notes</span>
        </div>
        <div className="flex flex-col gap-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={`h-10 ${block}`} />
          ))}
        </div>
      </aside>

      <header className="lg:hidden flex items-center gap-2.5 px-4 py-3 bg-light-surface-container-low border-b border-light-outline-variant">
        <Logo className="w-8 h-8" />
        <span className="font-headline text-title-md">Scholar Notes</span>
      </header>

      <div className="flex-1 min-w-0 flex flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Loading your workspace…
        </p>
        <div className={`h-9 w-2/3 max-w-sm ${block}`} />
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`h-28 ${block}`} />
          ))}
        </div>
        <div className={`h-64 ${block}`} />
      </div>
    </div>
  );
}
