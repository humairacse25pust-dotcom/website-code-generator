// Accounts and assignments live in this browser's localStorage. Every function here
// must run in the browser (an effect or an event handler), never during server rendering.

import { localDateTimeIn } from "./assignment-utils";
import { createId, createSalt, hashPassword, verifyPassword } from "./crypto";
import type {
  Assignment,
  AssignmentInput,
  AssignmentPriority,
  AssignmentStatus,
  Result,
  StoredStudent,
  Student,
} from "./types";

const USERS_KEY = "assigntrack_users_v1";
const ASSIGNMENTS_KEY = "assigntrack_assignments_v1";
const SESSION_KEY = "assigntrack_session_user_id_v1";
const SEEDED_KEY = "assigntrack_seeded_v1";

export const DEMO_EMAIL = "demo@university.edu";
export const DEMO_PASSWORD = "Student@123";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toStudent(stored: StoredStudent): Student {
  return {
    id: stored.id,
    fullName: stored.fullName,
    email: stored.email,
    studentId: stored.studentId,
    department: stored.department,
    semester: stored.semester,
    createdAt: stored.createdAt,
  };
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

const readUsers = () => read<StoredStudent[]>(USERS_KEY, []);
const readAssignments = () => read<Assignment[]>(ASSIGNMENTS_KEY, []);

interface SeedAssignment {
  title: string;
  subject: string;
  description: string;
  days: number;
  hours: number;
  minutes: number;
  status: AssignmentStatus;
  priority: AssignmentPriority;
}

const DEMO_ASSIGNMENTS: SeedAssignment[] = [
  {
    title: "REST API Authentication Module",
    subject: "Web Engineering",
    description:
      "Implement session-based registration, login, CSRF tokens, and prepared statement CRUD endpoints using PHP 8 and MySQL.",
    days: 1,
    hours: 23,
    minutes: 59,
    status: "In Progress",
    priority: "High",
  },
  {
    title: "ER Diagram & 3NF Normalization Report",
    subject: "Database Systems",
    description:
      "Design normalized relational tables with primary keys, foreign key constraints, and submit the SQL schema export from phpMyAdmin.",
    days: 3,
    hours: 17,
    minutes: 0,
    status: "Pending",
    priority: "High",
  },
  {
    title: "Responsive Dashboard Grid Layout",
    subject: "Web Engineering",
    description:
      "Build mobile-first sidebar navigation, KPI summary strip, and accessible form validation using HTML5, CSS3, Bootstrap 5, and JavaScript.",
    days: -2,
    hours: 23,
    minutes: 59,
    status: "Completed",
    priority: "Medium",
  },
  {
    title: "Dijkstra Shortest Path Implementation",
    subject: "Algorithms",
    description:
      "Implement graph traversal with a min-priority queue in C++ and analyze time complexity across sparse and dense test graphs.",
    days: -1,
    hours: 18,
    minutes: 0,
    status: "Pending",
    priority: "High",
  },
  {
    title: "CPU Scheduling Simulation Lab",
    subject: "Operating Systems",
    description:
      "Compare Round Robin, FCFS, and Shortest Job First scheduling algorithms with turnaround and waiting time charts.",
    days: 6,
    hours: 20,
    minutes: 0,
    status: "In Progress",
    priority: "Medium",
  },
  {
    title: "SRS Document & Use Case Modeling",
    subject: "Software Engineering",
    description:
      "Draft functional and non-functional requirements, actor use-case diagram, and test matrix for the Student Task Management System.",
    days: 9,
    hours: 23,
    minutes: 59,
    status: "Pending",
    priority: "Low",
  },
  {
    title: "TCP vs UDP Packet Trace Analysis",
    subject: "Computer Networks",
    description:
      "Inspect handshake sequences, retransmission flags, and latency profiles using Wireshark capture logs from the lab server.",
    days: -5,
    hours: 23,
    minutes: 59,
    status: "Completed",
    priority: "Medium",
  },
  {
    title: "SQL Indexing & Query Execution Plan",
    subject: "Database Systems",
    description:
      "Benchmark EXPLAIN output before and after adding composite indexes on foreign keys and deadline columns.",
    days: 12,
    hours: 16,
    minutes: 0,
    status: "Completed",
    priority: "Low",
  },
];

/** Creates the demo student and sample assignments the first time the app runs in a browser. */
export async function ensureSeeded(): Promise<void> {
  if (localStorage.getItem(SEEDED_KEY) === "true") return;
  if (readUsers().length === 0) {
    const salt = createSalt();
    const passwordHash = await hashPassword(DEMO_PASSWORD, salt);
    const userId = "usr_demo_student";
    const now = new Date().toISOString();
    const demoStudent: StoredStudent = {
      id: userId,
      fullName: "Nazmul Hossen",
      email: DEMO_EMAIL,
      studentId: "CSE-2023-0418",
      department: "Computer Science & Engineering",
      semester: "6th Semester",
      passwordSalt: salt,
      passwordHash,
      createdAt: now,
    };
    const assignments: Assignment[] = DEMO_ASSIGNMENTS.map((seed, index) => ({
      id: `asg_${String(index + 1).padStart(2, "0")}`,
      userId,
      title: seed.title,
      subject: seed.subject,
      description: seed.description,
      deadline: localDateTimeIn(seed.days, seed.hours, seed.minutes),
      status: seed.status,
      priority: seed.priority,
      createdAt: now,
      updatedAt: now,
    }));
    write(USERS_KEY, [demoStudent]);
    write(ASSIGNMENTS_KEY, assignments);
  }
  localStorage.setItem(SEEDED_KEY, "true");
}

export interface RegisterInput {
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  semester: string;
  password: string;
}

export async function registerStudent(input: RegisterInput): Promise<Result<{ user: Student }>> {
  await ensureSeeded();
  const users = readUsers();
  const email = input.email.trim().toLowerCase();
  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    return { ok: false, error: "Please enter your full name (at least 2 characters)." };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (input.password.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters long." };
  }
  if (users.some((user) => user.email.toLowerCase() === email)) {
    return { ok: false, error: "An account with this email already exists." };
  }
  const salt = createSalt();
  const passwordHash = await hashPassword(input.password, salt);
  const stored: StoredStudent = {
    id: createId("usr"),
    fullName: input.fullName.trim(),
    email,
    studentId: input.studentId.trim() || "Not assigned",
    department: input.department.trim() || "General Studies",
    semester: input.semester.trim() || "1st Semester",
    passwordSalt: salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  users.push(stored);
  write(USERS_KEY, users);
  localStorage.setItem(SESSION_KEY, stored.id);
  return { ok: true, user: toStudent(stored) };
}

export async function signIn(email: string, password: string): Promise<Result<{ user: Student }>> {
  await ensureSeeded();
  const normalized = email.trim().toLowerCase();
  const stored = readUsers().find((user) => user.email.toLowerCase() === normalized);
  if (!stored || !(await verifyPassword(password, stored.passwordSalt, stored.passwordHash))) {
    return { ok: false, error: "Invalid email or password." };
  }
  localStorage.setItem(SESSION_KEY, stored.id);
  return { ok: true, user: toStudent(stored) };
}

export function signOut(): void {
  localStorage.removeItem(SESSION_KEY);
}

/** The student whose session is saved in this browser, if any. */
export function currentStudent(): Student | null {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  const stored = readUsers().find((user) => user.id === id);
  return stored ? toStudent(stored) : null;
}

export interface ProfileInput {
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  semester: string;
}

export function updateProfile(userId: string, input: ProfileInput): Result<{ user: Student }> {
  const users = readUsers();
  const index = users.findIndex((user) => user.id === userId);
  const existing = users[index];
  if (!existing) return { ok: false, error: "Account not found." };
  const email = input.email.trim().toLowerCase();
  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    return { ok: false, error: "Full name must be at least 2 characters." };
  }
  if (!EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "Please provide a valid email address." };
  }
  if (users.some((user) => user.id !== userId && user.email.toLowerCase() === email)) {
    return { ok: false, error: "That email address is already registered to another account." };
  }
  const updated: StoredStudent = {
    ...existing,
    fullName: input.fullName.trim(),
    email,
    studentId: input.studentId.trim() || "Not assigned",
    department: input.department.trim() || "General Studies",
    semester: input.semester.trim() || "1st Semester",
  };
  users[index] = updated;
  write(USERS_KEY, users);
  return { ok: true, user: toStudent(updated) };
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
): Promise<Result> {
  const users = readUsers();
  const index = users.findIndex((user) => user.id === userId);
  const existing = users[index];
  if (!existing) return { ok: false, error: "Account not found." };
  if (!(await verifyPassword(currentPassword, existing.passwordSalt, existing.passwordHash))) {
    return { ok: false, error: "Your current password is incorrect." };
  }
  if (newPassword.length < 6) {
    return { ok: false, error: "New password must be at least 6 characters long." };
  }
  const salt = createSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  users[index] = { ...existing, passwordSalt: salt, passwordHash };
  write(USERS_KEY, users);
  return { ok: true };
}

/** A student's assignments, soonest deadline first. */
export function listAssignments(userId: string): Assignment[] {
  return readAssignments()
    .filter((assignment) => assignment.userId === userId)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
}

export function createAssignment(userId: string, input: AssignmentInput): Assignment {
  const all = readAssignments();
  const now = new Date().toISOString();
  const assignment: Assignment = {
    id: createId("asg"),
    userId,
    title: input.title.trim(),
    subject: input.subject.trim(),
    description: input.description.trim(),
    deadline: input.deadline,
    status: input.status,
    priority: input.priority,
    createdAt: now,
    updatedAt: now,
  };
  all.push(assignment);
  write(ASSIGNMENTS_KEY, all);
  return assignment;
}

/** Updates one of the student's own assignments; returns null when it is not theirs. */
export function updateAssignment(
  userId: string,
  assignmentId: string,
  changes: Partial<AssignmentInput>,
): Assignment | null {
  const all = readAssignments();
  const index = all.findIndex((a) => a.id === assignmentId && a.userId === userId);
  const existing = all[index];
  if (!existing) return null;
  const updated: Assignment = {
    ...existing,
    ...(changes.title === undefined ? {} : { title: changes.title.trim() }),
    ...(changes.subject === undefined ? {} : { subject: changes.subject.trim() }),
    ...(changes.description === undefined ? {} : { description: changes.description.trim() }),
    ...(changes.deadline === undefined ? {} : { deadline: changes.deadline }),
    ...(changes.status === undefined ? {} : { status: changes.status }),
    ...(changes.priority === undefined ? {} : { priority: changes.priority }),
    updatedAt: new Date().toISOString(),
  };
  all[index] = updated;
  write(ASSIGNMENTS_KEY, all);
  return updated;
}

/** Deletes one of the student's own assignments; returns false when nothing was removed. */
export function deleteAssignment(userId: string, assignmentId: string): boolean {
  const all = readAssignments();
  const remaining = all.filter((a) => a.id !== assignmentId || a.userId !== userId);
  if (remaining.length === all.length) return false;
  write(ASSIGNMENTS_KEY, remaining);
  return true;
}
