import { createFileRoute } from "@tanstack/react-router";

import { ErDiagramView } from "@/components/assigntrack/ErDiagramView";
import { DeliverablePage } from "@/components/assigntrack/WorkspaceShell";
import { useAssignTrack } from "@/hooks/use-assigntrack";

export const Route = createFileRoute("/er-diagram")({
  head: () => ({
    meta: [
      { title: "ER Diagram & SQL — AssignTrack" },
      {
        name: "description",
        content:
          "Entity-relationship diagram, keys, normalization notes and the MySQL schema of the student_task_management database.",
      },
      { property: "og:title", content: "ER Diagram & SQL — AssignTrack" },
      {
        property: "og:description",
        content:
          "Entity-relationship diagram, keys, normalization notes and the MySQL schema of the student_task_management database.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ErDiagramPage,
});

function ErDiagramPage() {
  const { notify } = useAssignTrack();
  return (
    <DeliverablePage title="ER Diagram & SQL">
      <ErDiagramView onNotify={notify} />
    </DeliverablePage>
  );
}
