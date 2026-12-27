import { CircleAlert, CircleCheck, Info, X } from "lucide-react";

import type { Toast } from "@/lib/assigntrack/types";

interface ToastStackProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;
  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === "success" ? CircleCheck : toast.type === "error" ? CircleAlert : Info;
        const tone =
          toast.type === "success"
            ? "text-emerald-700"
            : toast.type === "error"
              ? "text-rose-700"
              : "text-blue-700";
        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 bg-white border border-slate-200 rounded-lg px-4 py-3 shadow-sm text-sm text-slate-900"
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${tone}`} />
            <p className="flex-1 leading-snug">{toast.text}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-slate-400 hover:text-slate-700 transition-colors shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
