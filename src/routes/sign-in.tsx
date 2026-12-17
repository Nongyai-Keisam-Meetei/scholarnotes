import { createFileRoute, redirect } from "@tanstack/react-router";

// The sign-in screen moved to /auth; keep the old address working.
export const Route = createFileRoute("/sign-in")({
  beforeLoad: () => {
    throw redirect({ to: "/auth", statusCode: 301 });
  },
});
