import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { AuthScreen } from "@/components/assigntrack/AuthScreen";
import { LoadingScreen } from "@/components/assigntrack/WorkspaceShell";
import { useAssignTrack } from "@/hooks/use-assigntrack";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AssignTrack — Student Task & Assignment Management System" },
      {
        name: "description",
        content:
          "Sign in to organize coursework, track submission deadlines and update progress on every assignment.",
      },
      {
        property: "og:title",
        content: "AssignTrack — Student Task & Assignment Management System",
      },
      {
        property: "og:description",
        content:
          "Sign in to organize coursework, track submission deadlines and update progress on every assignment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { ready, user, completeSignIn } = useAssignTrack();
  const navigate = useNavigate();

  // A student who is already signed in goes straight to the dashboard.
  useEffect(() => {
    if (ready && user) void navigate({ to: "/dashboard", replace: true });
  }, [ready, user, navigate]);

  if (!ready || user) return <LoadingScreen />;
  return <AuthScreen onAuthSuccess={completeSignIn} />;
}
