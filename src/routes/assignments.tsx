import { createFileRoute } from "@tanstack/react-router";

import {
  AssignmentsView,
  DEFAULT_FILTERS,
  SORT_OPTIONS,
  STATUS_TABS,
  type AssignmentFilters,
  type SortOption,
  type StatusTab,
} from "@/components/assigntrack/AssignmentsView";
import { StudentPage } from "@/components/assigntrack/WorkspaceShell";
import { useAssignTrack } from "@/hooks/use-assigntrack";

/** Filters kept in the address bar; a filter left at its default is not written. */
interface AssignmentsSearch {
  q?: string;
  status?: string;
  subject?: string;
  sort?: string;
}

const text = (value: unknown) => (typeof value === "string" && value ? value : undefined);

export const Route = createFileRoute("/assignments")({
  validateSearch: (search: Record<string, unknown>): AssignmentsSearch => {
    const result: AssignmentsSearch = {};
    const q = text(search["q"]);
    const status = text(search["status"]);
    const subject = text(search["subject"]);
    const sort = text(search["sort"]);
    if (q) result.q = q;
    if (status) result.status = status;
    if (subject) result.subject = subject;
    if (sort) result.sort = sort;
    return result;
  },
  head: () => ({
    meta: [
      { title: "Assignments — AssignTrack" },
      {
        name: "description",
        content:
          "Search, filter, sort, add, edit and delete your assignments, or export them as a CSV file.",
      },
      { property: "og:title", content: "Assignments — AssignTrack" },
      {
        property: "og:description",
        content:
          "Search, filter, sort, add, edit and delete your assignments, or export them as a CSV file.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssignmentsPage,
});

function toFilters(search: AssignmentsSearch): AssignmentFilters {
  const status = STATUS_TABS.find((tab) => tab === search.status) ?? DEFAULT_FILTERS.status;
  const sort =
    SORT_OPTIONS.find((option) => option.value === search.sort)?.value ?? DEFAULT_FILTERS.sort;
  return {
    query: search.q ?? "",
    status,
    subject: search.subject ?? DEFAULT_FILTERS.subject,
    sort,
  };
}

function toSearch(filters: AssignmentFilters): AssignmentsSearch {
  const search: AssignmentsSearch = {};
  if (filters.query) search.q = filters.query;
  if (filters.status !== DEFAULT_FILTERS.status) search.status = filters.status satisfies StatusTab;
  if (filters.subject !== DEFAULT_FILTERS.subject) search.subject = filters.subject;
  if (filters.sort !== DEFAULT_FILTERS.sort) search.sort = filters.sort satisfies SortOption;
  return search;
}

function AssignmentsPage() {
  const { assignments, notify, openCreate, openEdit, openView, requestDelete, toggleComplete } =
    useAssignTrack();
  const filters = toFilters(Route.useSearch());
  const navigate = Route.useNavigate();

  return (
    <StudentPage title="Assignments">
      {() => (
        <AssignmentsView
          assignments={assignments}
          filters={filters}
          onFiltersChange={(changes) =>
            void navigate({
              to: ".",
              search: toSearch({ ...filters, ...changes }),
              replace: true,
            })
          }
          onCreateNew={openCreate}
          onViewAssignment={openView}
          onEditAssignment={openEdit}
          onDeleteAssignment={requestDelete}
          onToggleComplete={toggleComplete}
          onExported={() => notify("success", "Exported assignments to CSV.")}
        />
      )}
    </StudentPage>
  );
}
