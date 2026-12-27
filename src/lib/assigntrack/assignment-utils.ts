import type { Assignment } from "./types";

const HOUR_MS = 36e5;
const DAY_MS = 864e5;

/** Not completed and the deadline has passed. */
export function isOverdue(assignment: Pick<Assignment, "status" | "deadline">): boolean {
  if (assignment.status === "Completed") return false;
  const deadline = new Date(assignment.deadline).getTime();
  return Number.isFinite(deadline) && deadline < Date.now();
}

/** Not completed and due between now and `days` days from now. */
export function isDueWithin(
  assignment: Pick<Assignment, "status" | "deadline">,
  days = 7,
): boolean {
  if (assignment.status === "Completed") return false;
  const now = Date.now();
  const deadline = new Date(assignment.deadline).getTime();
  return Number.isFinite(deadline) && deadline >= now && deadline <= now + days * DAY_MS;
}

export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** Short text such as "Due in 3 days", "2 days overdue" or "Submitted". */
export function dueLabel(assignment: Pick<Assignment, "status" | "deadline">): string {
  if (assignment.status === "Completed") return "Submitted";
  const remaining = new Date(assignment.deadline).getTime() - Date.now();
  if (Number.isNaN(remaining)) return "Scheduled";
  if (remaining < 0) {
    const days = Math.max(1, Math.floor(Math.abs(remaining) / DAY_MS));
    return days === 1 ? "1 day overdue" : `${days} days overdue`;
  }
  const hours = Math.round(remaining / HOUR_MS);
  const days = Math.ceil(remaining / DAY_MS);
  if (hours < 1) return "Due within 1 hour";
  if (hours < 24) return `Due in ${hours}h`;
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
}

/** A local `YYYY-MM-DDTHH:mm` value `daysFromNow` days away, at the given time. */
export function localDateTimeIn(daysFromNow: number, hours = 23, minutes = 59): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hours, minutes, 0, 0);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function initialsOf(fullName: string): string {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export interface PasswordStrength {
  label: "" | "Weak" | "Fair" | "Good" | "Strong";
  score: 0 | 1 | 2 | 3 | 4;
  color: string;
}

export function passwordStrength(password: string): PasswordStrength {
  if (!password) return { label: "", score: 0, color: "bg-slate-200" };
  let points = 0;
  if (password.length >= 6) points++;
  if (password.length >= 10) points++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) points++;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) points++;
  if (points <= 1) return { label: "Weak", score: 1, color: "bg-rose-600" };
  if (points === 2) return { label: "Fair", score: 2, color: "bg-amber-600" };
  if (points === 3) return { label: "Good", score: 3, color: "bg-blue-700" };
  return { label: "Strong", score: 4, color: "bg-emerald-700" };
}

/** Builds the CSV text for a list of assignments. */
export function assignmentsToCsv(assignments: Assignment[]): string {
  const header = ["Title", "Subject", "Status", "Priority", "Deadline", "Description"];
  const quote = (value: string) => `"${String(value).replace(/"/g, '""')}"`;
  const rows = assignments.map((a) =>
    [a.title, a.subject, a.status, a.priority, a.deadline, a.description].map(quote).join(","),
  );
  return [header.join(","), ...rows].join("\r\n");
}

/** Saves text as a file on the visitor's device. */
export function downloadTextFile(
  filename: string,
  content: string,
  mimeType = "text/plain;charset=utf-8",
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAssignmentsCsv(assignments: Assignment[], filename = "assignments.csv") {
  downloadTextFile(filename, assignmentsToCsv(assignments), "text/csv;charset=utf-8;");
}
