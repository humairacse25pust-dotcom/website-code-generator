import { createFileRoute } from "@tanstack/react-router";

import { ProfileView } from "@/components/assigntrack/ProfileView";
import { StudentPage } from "@/components/assigntrack/WorkspaceShell";
import { useAssignTrack } from "@/hooks/use-assigntrack";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — AssignTrack" },
      {
        name: "description",
        content:
          "Review your academic details, update your account information or change your password.",
      },
      { property: "og:title", content: "Profile — AssignTrack" },
      {
        property: "og:description",
        content:
          "Review your academic details, update your account information or change your password.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { assignments, notify, setUser } = useAssignTrack();
  const completedCount = assignments.filter((a) => a.status === "Completed").length;
  return (
    <StudentPage title="Profile">
      {(user) => (
        <ProfileView
          user={user}
          assignmentCount={assignments.length}
          completedCount={completedCount}
          onUserUpdated={(updated, message) => {
            setUser(updated);
            notify("success", message);
          }}
          onNotify={notify}
        />
      )}
    </StudentPage>
  );
}
