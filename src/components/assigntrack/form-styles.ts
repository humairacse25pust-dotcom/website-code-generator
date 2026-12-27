// Class names shared by the forms, so every field and label looks the same.

export const labelClass = "block text-sm font-medium text-slate-700 mb-1.5";

const fieldBase =
  "w-full rounded-lg border border-slate-300 bg-white py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/15";

export const fieldClass = `${fieldBase} px-3.5`;
export const fieldWithIconClass = `${fieldBase} pl-10 pr-3.5`;
export const fieldWithIconAndToggleClass = `${fieldBase} pl-10 pr-10`;
export const fieldIconClass =
  "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none";

export const errorBoxClass =
  "rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800";
