import { Check, Download, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo } from "react";

import {
  dueLabel,
  exportAssignmentsCsv,
  formatDate,
  isOverdue,
} from "@/lib/assigntrack/assignment-utils";
import type { Assignment } from "@/lib/assigntrack/types";

export const STATUS_TABS = ["All", "Pending", "In Progress", "Completed", "Overdue"] as const;
export type StatusTab = (typeof STATUS_TABS)[number];

export const SORT_OPTIONS = [
  { value: "deadline-asc", label: "Deadline (Soonest)" },
  { value: "deadline-desc", label: "Deadline (Latest)" },
  { value: "title-asc", label: "Title (A–Z)" },
  { value: "updated-desc", label: "Recently Updated" },
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export interface AssignmentFilters {
  query: string;
  status: StatusTab;
  /** A subject name, or "All". */
  subject: string;
  sort: SortOption;
}

export const DEFAULT_FILTERS: AssignmentFilters = {
  query: "",
  status: "All",
  subject: "All",
  sort: "deadline-asc",
};

/** Applies the search text, subject, status tab and sort order to a list of assignments. */
export function filterAssignments(
  assignments: Assignment[],
  filters: AssignmentFilters,
): Assignment[] {
  const query = filters.query.trim().toLowerCase();
  const time = (value: string) => new Date(value).getTime();
  return assignments
    .filter((assignment) => {
      if (filters.subject !== "All" && assignment.subject !== filters.subject) return false;
      if (filters.status === "Overdue") {
        if (!isOverdue(assignment)) return false;
      } else if (filters.status !== "All" && assignment.status !== filters.status) {
        return false;
      }
      if (!query) return true;
      return `${assignment.title} ${assignment.subject} ${assignment.description}`
        .toLowerCase()
        .includes(query);
    })
    .sort((a, b) => {
      switch (filters.sort) {
        case "deadline-desc":
          return time(b.deadline) - time(a.deadline);
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "updated-desc":
          return time(b.updatedAt) - time(a.updatedAt);
        default:
          return time(a.deadline) - time(b.deadline);
      }
    });
}

function statusTone(assignment: Assignment, overdue: boolean): string {
  if (assignment.status === "Completed") return "text-emerald-700";
  if (overdue) return "text-rose-700";
  return assignment.status === "In Progress" ? "text-blue-700" : "text-amber-700";
}

interface AssignmentsViewProps {
  assignments: Assignment[];
  filters: AssignmentFilters;
  onFiltersChange: (changes: Partial<AssignmentFilters>) => void;
  onCreateNew: () => void;
  onViewAssignment: (assignment: Assignment) => void;
  onEditAssignment: (assignment: Assignment) => void;
  onDeleteAssignment: (assignment: Assignment) => void;
  onToggleComplete: (assignment: Assignment) => void;
  onExported: () => void;
}

const selectClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:outline-none focus:border-blue-700";

export function AssignmentsView({
  assignments,
  filters,
  onFiltersChange,
  onCreateNew,
  onViewAssignment,
  onEditAssignment,
  onDeleteAssignment,
  onToggleComplete,
  onExported,
}: AssignmentsViewProps) {
  const subjects = useMemo(
    () => Array.from(new Set(assignments.map((a) => a.subject))).sort((a, b) => a.localeCompare(b)),
    [assignments],
  );
  const visible = useMemo(() => filterAssignments(assignments, filters), [assignments, filters]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Assignments</h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            Showing {visible.length} of {assignments.length}{" "}
            {assignments.length === 1 ? "assignment" : "assignments"}
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              exportAssignmentsCsv(visible);
              onExported();
            }}
            disabled={visible.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 px-3.5 py-2 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Assignment</span>
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={filters.query}
              onChange={(event) => onFiltersChange({ query: event.target.value })}
              placeholder="Search by title, subject, or description..."
              aria-label="Search assignments"
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
            />
          </div>
          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
            <select
              value={filters.subject}
              onChange={(event) => onFiltersChange({ subject: event.target.value })}
              aria-label="Filter by subject"
              className={selectClass}
            >
              <option value="All">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
            <select
              value={filters.sort}
              onChange={(event) => onFiltersChange({ sort: event.target.value as SortOption })}
              aria-label="Sort assignments"
              className={selectClass}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
          role="tablist"
          aria-label="Filter by status"
        >
          {STATUS_TABS.map((tab) => {
            const selected = filters.status === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onFiltersChange({ status: tab })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selected
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {visible.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <h2 className="text-base font-semibold text-slate-900">
              {assignments.length === 0 ? "No assignments added yet" : "No matching assignments"}
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              {assignments.length === 0
                ? "Click Add Assignment to create your first task."
                : "Try adjusting your search text, subject filter, or status tab."}
            </p>
            {assignments.length === 0 ? (
              <button
                type="button"
                onClick={onCreateNew}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 px-4 py-2 text-sm font-medium text-white transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Assignment</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onFiltersChange({ query: "", status: "All", subject: "All" })}
                className="mt-5 inline-flex items-center rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition-colors"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto clean-scroll">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium text-slate-500">
                    <th className="py-3 pl-5 pr-2 w-10">Done</th>
                    <th className="py-3 px-3">Title</th>
                    <th className="py-3 px-3">Subject</th>
                    <th className="py-3 px-3">Deadline</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Priority</th>
                    <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {visible.map((assignment) => {
                    const done = assignment.status === "Completed";
                    const overdue = isOverdue(assignment);
                    return (
                      <tr key={assignment.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 pl-5 pr-2">
                          <button
                            type="button"
                            onClick={() => onToggleComplete(assignment)}
                            className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                              done
                                ? "bg-emerald-700 border-emerald-700 text-white"
                                : "border-slate-300 hover:border-emerald-700 text-transparent"
                            }`}
                            aria-label={
                              done
                                ? `Reopen ${assignment.title}`
                                : `Mark ${assignment.title} as completed`
                            }
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </td>
                        <td className="py-3 px-3 max-w-xs">
                          <button
                            type="button"
                            onClick={() => onViewAssignment(assignment)}
                            className={`text-left font-medium hover:text-blue-700 transition-colors truncate block w-full ${
                              done ? "text-slate-500 line-through" : "text-slate-900"
                            }`}
                          >
                            {assignment.title}
                          </button>
                        </td>
                        <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                          {assignment.subject}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-mono text-xs text-slate-700 tabular-nums">
                            {formatDate(assignment.deadline)}
                          </div>
                          <div
                            className={`text-xs tabular-nums ${
                              done ? "text-slate-400" : overdue ? "text-rose-700" : "text-slate-500"
                            }`}
                          >
                            {dueLabel(assignment)}
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`text-xs font-medium ${statusTone(assignment, overdue)}`}
                          >
                            {overdue ? "Overdue" : assignment.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-xs text-slate-600">
                          {assignment.priority}
                        </td>
                        <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onViewAssignment(assignment)}
                              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                              aria-label={`View ${assignment.title}`}
                              title="View details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditAssignment(assignment)}
                              className="p-1.5 rounded-md text-slate-500 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                              aria-label={`Edit ${assignment.title}`}
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteAssignment(assignment)}
                              className="p-1.5 rounded-md text-slate-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                              aria-label={`Delete ${assignment.title}`}
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className="md:hidden divide-y divide-slate-100">
              {visible.map((assignment) => {
                const done = assignment.status === "Completed";
                const overdue = isOverdue(assignment);
                return (
                  <li key={assignment.id} className="p-4 space-y-2.5">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(assignment)}
                        className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                          done
                            ? "bg-emerald-700 border-emerald-700 text-white"
                            : "border-slate-300 text-transparent"
                        }`}
                        aria-label={`Toggle ${assignment.title} completion`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <div className="flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => onViewAssignment(assignment)}
                          className={`text-left text-sm font-medium block w-full ${
                            done ? "text-slate-500 line-through" : "text-slate-900"
                          }`}
                        >
                          {assignment.title}
                        </button>
                        <p className="mt-1 text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                          <span>{assignment.subject}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatDate(assignment.deadline)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={`font-medium ${statusTone(assignment, overdue)}`}>
                            {overdue ? "Overdue" : assignment.status}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="pl-8 flex items-center gap-4 text-xs font-medium">
                      <button
                        type="button"
                        onClick={() => onViewAssignment(assignment)}
                        className="text-slate-600 hover:text-slate-900"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditAssignment(assignment)}
                        className="text-blue-700 hover:text-blue-800"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAssignment(assignment)}
                        className="text-rose-700 hover:text-rose-800"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
