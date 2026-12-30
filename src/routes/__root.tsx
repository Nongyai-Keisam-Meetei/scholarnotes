import { THEME_BOOT_SCRIPT } from "@/lib/theme";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import { ScholarProvider, useScholar } from "../components/ScholarProvider";
import appCss from "../styles.css?url";

import SplashScreen from "../components/SplashScreen";


function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Scholar Notes — Collaborative Study Workspace" },
      { name: "description", content:
          "Collaborative university study workspace for subject notes, PDFs, rich-text LaTeX editing, notice board bulletins, calendar planning, and class attendance tracking." },
      { property: "og:title", content: "Scholar Notes — Collaborative Study Workspace" },
      { property: "og:description", content:
          "Collaborative university study workspace for subject notes, PDFs, rich-text LaTeX editing, notice board bulletins, calendar planning, and class attendance tracking." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [{ children: THEME_BOOT_SCRIPT }],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/icon-192.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=Space+Mono:wght@400;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased selection:bg-pale-sky selection:text-light-on-surface">
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const MIN_SPLASH_DURATION = 1200;
/** A stalled network shouldn't trap anyone on the splash: the page's own loading state takes over. */
const MAX_SPLASH_DURATION = 8000;

/** Stays up until there is something real to show, so no other loading screen appears after it. */
function Splash() {
  const { workspaceStatus } = useScholar();
  const needsWorkspace = useRouterState({
    select: (state) => state.matches.some((match) => match.routeId.startsWith("/_authenticated")),
  });
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const timers = [MIN_SPLASH_DURATION, MAX_SPLASH_DURATION].map((ms) =>
      window.setTimeout(() => setElapsed(ms), ms),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const ready = !needsWorkspace || workspaceStatus !== "loading";
  useEffect(() => {
    // Once gone it stays gone, even if the workspace reloads after a later sign-in.
    if (elapsed >= MAX_SPLASH_DURATION || (elapsed >= MIN_SPLASH_DURATION && ready)) setDone(true);
  }, [elapsed, ready]);

  return done ? null : <SplashScreen />;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // Registered for visitors too: install and packaging tools only see the signed-out site.
  useEffect(() => {
    if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(console.error);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ScholarProvider>
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
        <Splash />
      </ScholarProvider>
    </QueryClientProvider>
  );
}
