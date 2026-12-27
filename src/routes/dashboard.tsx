import { createFileRoute } from "@tanstack/react-router";

import { DashboardView } from "@/components/assigntrack/DashboardView";
import { StudentPage } from "@/components/assigntrack/WorkspaceShell";
import { useAssignTrack } from "@/hooks/use-assigntrack";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — AssignTrack" },
      {
        name: "description",
        content: "Your assignment totals, upcoming deadlines and completion progress by subject.",
      },
      { property: "og:title", content: "Dashboard — AssignTrack" },
      {
        property: "og:description",
        content: "Your assignment totals, upcoming deadlines and completion progress by subject.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { assignments, openCreate, openView, toggleComplete } = useAssignTrack();
  return (
    <StudentPage title="Dashboard">
      {(user) => (
        <DashboardView
          user={user}
          assignments={assignments}
          onCreateNew={openCreate}
          onToggleComplete={toggleComplete}
          onViewAssignment={openView}
        />
      )}
    </StudentPage>
  );
}
