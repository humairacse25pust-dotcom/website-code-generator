import { TriangleAlert, X } from "lucide-react";

import type { Assignment } from "@/lib/assigntrack/types";

interface DeleteConfirmModalProps {
  assignment: Assignment | null;
  onCancel: () => void;
  onConfirm: (assignment: Assignment) => void;
}

export function DeleteConfirmModal({ assignment, onCancel, onConfirm }: DeleteConfirmModalProps) {
  if (!assignment) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-lg p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
              <TriangleAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 id="delete-modal-title" className="text-base font-semibold text-slate-900">
                Delete assignment?
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                This will permanently remove{" "}
                <span className="font-medium text-slate-900">{assignment.title}</span> from your
                list. This action cannot be undone.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
            aria-label="Cancel delete"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 bg-white hover:bg-slate-50 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(assignment)}
            className="px-4 py-2 text-sm font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-lg transition-colors"
          >
            Delete Assignment
          </button>
        </div>
      </div>
    </div>
  );
}
