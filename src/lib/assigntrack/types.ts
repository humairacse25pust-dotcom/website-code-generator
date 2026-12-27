export type AssignmentStatus = "Pending" | "In Progress" | "Completed";
export type AssignmentPriority = "Low" | "Medium" | "High";

export const ASSIGNMENT_STATUSES: AssignmentStatus[] = ["Pending", "In Progress", "Completed"];
export const ASSIGNMENT_PRIORITIES: AssignmentPriority[] = ["Low", "Medium", "High"];

export const SEMESTERS = [
  "1st Semester",
  "2nd Semester",
  "3rd Semester",
  "4th Semester",
  "5th Semester",
  "6th Semester",
  "7th Semester",
  "8th Semester",
] as const;

/** The signed-in student as the screens see it (no password fields). */
export interface Student {
  id: string;
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  semester: string;
  createdAt: string;
}

/** A student as stored in the browser, including the salted password hash. */
export interface StoredStudent extends Student {
  passwordSalt: string;
  passwordHash: string;
}

export interface Assignment {
  id: string;
  userId: string;
  title: string;
  subject: string;
  description: string;
  /** Local date-time in the `YYYY-MM-DDTHH:mm` form a datetime-local input uses. */
  deadline: string;
  status: AssignmentStatus;
  priority: AssignmentPriority;
  createdAt: string;
  updatedAt: string;
}

export interface AssignmentInput {
  title: string;
  subject: string;
  description: string;
  deadline: string;
  status: AssignmentStatus;
  priority: AssignmentPriority;
}

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: string;
  type: ToastType;
  text: string;
}

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
