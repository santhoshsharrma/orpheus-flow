import { createFileRoute, redirect } from "@tanstack/react-router";

// Old recorder path; kept so earlier links keep working.
export const Route = createFileRoute("/app")({
  beforeLoad: () => {
    throw redirect({ to: "/try", statusCode: 301 });
  },
});
