import { createFileRoute } from "@tanstack/react-router";

import { SourcePackView } from "@/components/assigntrack/SourcePackView";
import { DeliverablePage } from "@/components/assigntrack/WorkspaceShell";
import { useAssignTrack } from "@/hooks/use-assigntrack";

export const Route = createFileRoute("/source-pack")({
  head: () => ({
    meta: [
      { title: "PHP & XAMPP Pack — AssignTrack" },
      {
        name: "description",
        content:
          "Browse, copy and download the PHP 8, MySQL and Bootstrap 5 source files, with a step-by-step XAMPP setup guide.",
      },
      { property: "og:title", content: "PHP & XAMPP Pack — AssignTrack" },
      {
        property: "og:description",
        content:
          "Browse, copy and download the PHP 8, MySQL and Bootstrap 5 source files, with a step-by-step XAMPP setup guide.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SourcePackPage,
});

function SourcePackPage() {
  const { notify } = useAssignTrack();
  return (
    <DeliverablePage title="PHP & XAMPP Pack">
      <SourcePackView onNotify={notify} />
    </DeliverablePage>
  );
}
