import { Calendar, Clock, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import {
  formatDate,
  formatTime,
  isOverdue,
  localDateTimeIn,
} from "@/lib/assigntrack/assignment-utils";
import type {
  Assignment,
  AssignmentInput,
  AssignmentPriority,
  AssignmentStatus,
} from "@/lib/assigntrack/types";

import { errorBoxClass, fieldClass, labelClass } from "./form-styles";

export type AssignmentModalMode = "create" | "edit" | "view";

const SUGGESTED_SUBJECTS = [
  "Web Engineering",
  "Database Systems",
  "Algorithms",
  "Operating Systems",
  "Software Engineering",
  "Computer Networks",
];

const defaultDeadline = () => localDateTimeIn(3, 23, 59);

interface AssignmentModalProps {
  open: boolean;
  mode: AssignmentModalMode;
  assignment: Assignment | null;
  existingSubjects: string[];
  onClose: () => void;
  onSave: (input: AssignmentInput, assignmentId?: string) => void;
  onSwitchToEdit: (assignment: Assignment) => void;
  onRequestDelete: (assignment: Assignment) => void;
}

export function AssignmentModal({
  open,
  mode,
  assignment,
  existingSubjects,
  onClose,
  onSave,
  onSwitchToEdit,
  onRequestDelete,
}: AssignmentModalProps) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<AssignmentStatus>("Pending");
  const [priority, setPriority] = useState<AssignmentPriority>("Medium");
  const [error, setError] = useState("");

  // Fill the form each time the modal opens or switches between create, edit and view.
  useEffect(() => {
    if (!open) return;
    setError("");
    if ((mode === "edit" || mode === "view") && assignment) {
      setTitle(assignment.title);
      setSubject(assignment.subject);
      setDescription(assignment.description);
      setDeadline(assignment.deadline);
      setStatus(assignment.status);
      setPriority(assignment.priority);
    } else {
      setTitle("");
      setSubject("");
      setDescription("");
      setDeadline(defaultDeadline());
      setStatus("Pending");
      setPriority("Medium");
    }
  }, [open, mode, assignment]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const subjectOptions = Array.from(new Set([...existingSubjects, ...SUGGESTED_SUBJECTS]));
  const overdue = assignment ? isOverdue(assignment) : false;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (title.trim().length < 3) {
      setError("Assignment title must be at least 3 characters.");
    } else if (!subject.trim()) {
      setError("Please enter a subject or course name.");
    } else if (!deadline) {
      setError("Please select a deadline date and time.");
    } else {
      const input: AssignmentInput = { title, subject, description, deadline, status, priority };
      if (mode === "edit" && assignment) onSave(input, assignment.id);
      else onSave(input);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="assignment-modal-title" className="text-lg font-semibold text-slate-900">
            {mode === "create"
              ? "New Assignment"
              : mode === "edit"
                ? "Edit Assignment"
                : "Assignment Details"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 transition-colors p-1 rounded-md"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === "view" && assignment ? (
          <div className="p-6 space-y-5 overflow-y-auto clean-scroll">
            <div>
              <p className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
                <span className="font-medium text-slate-700">{assignment.subject}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    assignment.status === "Completed"
                      ? "text-emerald-700 font-medium"
                      : overdue
                        ? "text-rose-700 font-medium"
                        : assignment.status === "In Progress"
                          ? "text-blue-700 font-medium"
                          : "text-amber-700 font-medium"
                  }
                >
                  {overdue ? "Overdue" : assignment.status}
                </span>
                <span aria-hidden="true">·</span>
                <span>{assignment.priority} priority</span>
              </p>
              <h3 className="mt-2 text-xl font-semibold text-slate-900">{assignment.title}</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-200 text-sm">
              <div className="flex items-center gap-2.5 text-slate-700">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="tabular-nums">{formatDate(assignment.deadline)}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="tabular-nums">{formatTime(assignment.deadline)}</span>
              </div>
            </div>
            <div>
              <h4 className="text-xs font-medium text-slate-500 mb-2">Description</h4>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {assignment.description || "No description provided for this assignment."}
              </p>
            </div>
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onRequestDelete(assignment)}
                className="px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 rounded-lg transition-colors whitespace-nowrap"
              >
                Delete
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchToEdit(assignment)}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  Edit Assignment
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="p-6 space-y-4 overflow-y-auto clean-scroll"
            noValidate
          >
            {error && (
              <div role="alert" className={errorBoxClass}>
                {error}
              </div>
            )}
            <div>
              <label htmlFor="asg-title" className={labelClass}>
                Assignment title
              </label>
              <input
                id="asg-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. PHP Session Auth Lab Report"
                className={fieldClass}
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="asg-subject" className={labelClass}>
                  Subject / Course
                </label>
                <input
                  id="asg-subject"
                  type="text"
                  list="subject-options"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="e.g. Web Engineering"
                  className={fieldClass}
                  required
                />
                <datalist id="subject-options">
                  {subjectOptions.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="asg-deadline" className={labelClass}>
                  Deadline
                </label>
                <input
                  id="asg-deadline"
                  type="datetime-local"
                  value={deadline}
                  onChange={(event) => setDeadline(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="asg-status" className={labelClass}>
                  Status
                </label>
                <select
                  id="asg-status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as AssignmentStatus)}
                  className={fieldClass}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div>
                <label htmlFor="asg-priority" className={labelClass}>
                  Priority
                </label>
                <select
                  id="asg-priority"
                  value={priority}
                  onChange={(event) => setPriority(event.target.value as AssignmentPriority)}
                  className={fieldClass}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="asg-description" className={labelClass}>
                Description
              </label>
              <textarea
                id="asg-description"
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Outline deliverables, submission instructions, or reference links..."
                className={`${fieldClass} resize-none`}
              />
            </div>
            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
              >
                {mode === "create" ? "Save Assignment" : "Update Assignment"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
