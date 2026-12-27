import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Plus } from "lucide-react";

import { dueLabel, formatDate, isDueWithin, isOverdue } from "@/lib/assigntrack/assignment-utils";
import type { Assignment, Student } from "@/lib/assigntrack/types";

interface DashboardViewProps {
  user: Student;
  assignments: Assignment[];
  onCreateNew: () => void;
  onToggleComplete: (assignment: Assignment) => void;
  onViewAssignment: (assignment: Assignment) => void;
}

interface SubjectProgress {
  name: string;
  total: number;
  completed: number;
  pending: number;
}

function subjectProgress(assignments: Assignment[]): SubjectProgress[] {
  const bySubject = new Map<string, SubjectProgress>();
  for (const assignment of assignments) {
    const entry = bySubject.get(assignment.subject) ?? {
      name: assignment.subject,
      total: 0,
      completed: 0,
      pending: 0,
    };
    entry.total += 1;
    if (assignment.status === "Completed") entry.completed += 1;
    else entry.pending += 1;
    bySubject.set(assignment.subject, entry);
  }
  return Array.from(bySubject.values()).sort((a, b) => b.pending - a.pending || b.total - a.total);
}

export function DashboardView({
  user,
  assignments,
  onCreateNew,
  onToggleComplete,
  onViewAssignment,
}: DashboardViewProps) {
  const total = assignments.length;
  const completed = assignments.filter((a) => a.status === "Completed").length;
  const pending = total - completed;
  const overdue = assignments.filter(isOverdue).length;
  const upcoming = assignments.filter((a) => isDueWithin(a, 7)).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const nextDeadlines = assignments
    .filter((a) => a.status !== "Completed")
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 5);
  const subjects = subjectProgress(assignments);
  const firstName = user.fullName.split(" ")[0] ?? user.fullName;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {user.department} · {user.semester} · Student ID{" "}
            <span className="font-mono tabular-nums">{user.studentId}</span>
          </p>
        </div>
        <Link
          to="/assignments"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>Manage all assignments</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <section
        aria-label="Assignment summary metrics"
        className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-white divide-y lg:divide-y-0 lg:divide-x divide-slate-200"
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Total Assignments</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {total}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Across {subjects.length} {subjects.length === 1 ? "subject" : "subjects"}
          </p>
        </div>
        <div className="p-5 sm:p-6 border-l border-slate-200 lg:border-l-0">
          <p className="text-xs font-medium text-slate-500">Pending Tasks</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-amber-700 tabular-nums">
            {pending}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {overdue > 0 ? `${overdue} overdue` : "None overdue"}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Completed</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-emerald-700 tabular-nums">
            {completed}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {completionRate}% completion rate
          </p>
        </div>
        <div className="p-5 sm:p-6 border-l border-slate-200 lg:border-l-0">
          <p className="text-xs font-medium text-slate-500">Upcoming (7 Days)</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {upcoming}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {upcoming === 1 ? "Deadline this week" : "Deadlines this week"}
          </p>
        </div>
      </section>

      {total === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-slate-900">No assignments yet</h2>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            Add your first assignment, lab report, or project deadline to track progress and stay
            ahead of submissions.
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 px-4 py-2.5 text-sm font-medium text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add First Assignment</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Upcoming Deadlines</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Check off completed submissions directly from this list.
                </p>
              </div>
              <Link
                to="/assignments"
                className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
              >
                View all
              </Link>
            </div>
            {nextDeadlines.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-slate-900">All caught up</p>
                <p className="text-xs text-slate-500 mt-1">
                  Every assignment in your list is marked completed.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {nextDeadlines.map((assignment) => (
                  <li
                    key={assignment.id}
                    className="px-6 py-4 flex items-start sm:items-center gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleComplete(assignment)}
                      className="group mt-0.5 sm:mt-0 w-5 h-5 rounded border border-slate-300 hover:border-emerald-700 hover:bg-emerald-50 flex items-center justify-center shrink-0 transition-colors"
                      aria-label={`Mark ${assignment.title} as completed`}
                      title="Mark completed"
                    >
                      <Check className="w-3.5 h-3.5 text-transparent group-hover:text-emerald-700" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => onViewAssignment(assignment)}
                        className="text-left text-sm font-medium text-slate-900 hover:text-blue-700 transition-colors truncate block w-full"
                      >
                        {assignment.title}
                      </button>
                      <p className="mt-0.5 text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
                        <span>{assignment.subject}</span>
                        <span aria-hidden="true">·</span>
                        <span>{assignment.status}</span>
                        <span aria-hidden="true">·</span>
                        <span>{assignment.priority} priority</span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p
                        className={`text-xs font-medium tabular-nums ${
                          isOverdue(assignment) ? "text-rose-700" : "text-amber-700"
                        }`}
                      >
                        {dueLabel(assignment)}
                      </p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                        {formatDate(assignment.deadline)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="xl:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">Completion by Subject</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Overall progress across your enrolled courses.
              </p>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <div className="flex items-baseline justify-between text-sm mb-2">
                  <span className="font-medium text-slate-800">Semester Progress</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    {completed}/{total} completed ({completionRate}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-700 rounded-full transition-all duration-300"
                    style={{ width: `${completionRate}%` }}
                  />
                </div>
              </div>
              <div className="border-t border-slate-100 pt-4 space-y-4">
                {subjects.map((subject) => {
                  const percent = Math.round((subject.completed / subject.total) * 100);
                  return (
                    <div key={subject.name}>
                      <div className="flex items-baseline justify-between gap-2 text-xs mb-1.5">
                        <span className="font-medium text-slate-800 truncate">{subject.name}</span>
                        <span className="font-mono text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                          {subject.completed}/{subject.total} · {percent}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            percent === 100 ? "bg-emerald-700" : "bg-slate-700"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
