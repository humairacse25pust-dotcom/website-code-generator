import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_FILTERS, filterAssignments } from "@/components/assigntrack/AssignmentsView";
import {
  assignmentsToCsv,
  dueLabel,
  isDueWithin,
  isOverdue,
  passwordStrength,
} from "@/lib/assigntrack/assignment-utils";
import * as store from "@/lib/assigntrack/store";
import type { Assignment } from "@/lib/assigntrack/types";

const NOW = new Date("2026-03-10T12:00:00");

function assignment(overrides: Partial<Assignment>): Assignment {
  return {
    id: "asg_x",
    userId: "usr_x",
    title: "Lab report",
    subject: "Web Engineering",
    description: "",
    deadline: "2026-03-12T12:00",
    status: "Pending",
    priority: "Medium",
    createdAt: NOW.toISOString(),
    updatedAt: NOW.toISOString(),
    ...overrides,
  };
}

describe("deadline rules", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });
  afterEach(() => vi.useRealTimers());

  it("counts an unfinished assignment past its deadline as overdue", () => {
    expect(isOverdue(assignment({ deadline: "2026-03-09T12:00" }))).toBe(true);
    expect(isOverdue(assignment({ deadline: "2026-03-11T12:00" }))).toBe(false);
  });

  it("never counts a completed assignment as overdue or upcoming", () => {
    const done = assignment({ deadline: "2026-03-09T12:00", status: "Completed" });
    expect(isOverdue(done)).toBe(false);
    expect(isDueWithin(assignment({ status: "Completed" }), 7)).toBe(false);
  });

  it("counts only deadlines in the next 7 days as upcoming", () => {
    expect(isDueWithin(assignment({ deadline: "2026-03-16T12:00" }), 7)).toBe(true);
    expect(isDueWithin(assignment({ deadline: "2026-03-18T12:00" }), 7)).toBe(false);
    expect(isDueWithin(assignment({ deadline: "2026-03-09T12:00" }), 7)).toBe(false);
  });

  it("describes how far away a deadline is", () => {
    expect(dueLabel(assignment({ status: "Completed" }))).toBe("Submitted");
    expect(dueLabel(assignment({ deadline: "2026-03-10T12:20" }))).toBe("Due within 1 hour");
    expect(dueLabel(assignment({ deadline: "2026-03-10T17:00" }))).toBe("Due in 5h");
    expect(dueLabel(assignment({ deadline: "2026-03-11T12:00" }))).toBe("Due tomorrow");
    expect(dueLabel(assignment({ deadline: "2026-03-13T12:00" }))).toBe("Due in 3 days");
    expect(dueLabel(assignment({ deadline: "2026-03-10T06:00" }))).toBe("1 day overdue");
    expect(dueLabel(assignment({ deadline: "2026-03-07T12:00" }))).toBe("3 days overdue");
  });

  it("filters by the Overdue tab, subject and search text", () => {
    const list = [
      assignment({ id: "a", title: "Late essay", deadline: "2026-03-08T12:00" }),
      assignment({ id: "b", title: "Query plan", subject: "Database Systems" }),
      assignment({ id: "c", title: "Done lab", deadline: "2026-03-08T12:00", status: "Completed" }),
    ];
    const ids = (changes: Partial<typeof DEFAULT_FILTERS>) =>
      filterAssignments(list, { ...DEFAULT_FILTERS, ...changes }).map((a) => a.id);
    expect(ids({ status: "Overdue" })).toEqual(["a"]);
    expect(ids({ subject: "Database Systems" })).toEqual(["b"]);
    expect(ids({ query: "  QUERY " })).toEqual(["b"]);
    expect(ids({ status: "Completed" })).toEqual(["c"]);
  });
});

describe("password strength", () => {
  it("rates passwords from Weak to Strong", () => {
    expect(passwordStrength("").label).toBe("");
    expect(passwordStrength("abc").label).toBe("Weak");
    expect(passwordStrength("abcdef1").label).toBe("Fair");
    expect(passwordStrength("Abcdef1").label).toBe("Good");
    expect(passwordStrength("Student@12345").label).toBe("Strong");
  });
});

describe("CSV export", () => {
  it("quotes every value and doubles quotes inside it", () => {
    const csv = assignmentsToCsv([assignment({ title: 'The "big" one', description: "a, b" })]);
    const lines = csv.split("\r\n");
    expect(lines[0]).toBe("Title,Subject,Status,Priority,Deadline,Description");
    expect(lines[1]).toBe(
      '"The ""big"" one","Web Engineering","Pending","Medium","2026-03-12T12:00","a, b"',
    );
  });
});

describe("accounts and assignments saved in the browser", () => {
  beforeEach(() => localStorage.clear());

  it("seeds the demo student with 8 assignments and signs in with the demo password", async () => {
    const result = await store.signIn(store.DEMO_EMAIL, store.DEMO_PASSWORD);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.user.fullName).toBe("Nazmul Hossen");
    expect(store.listAssignments(result.user.id)).toHaveLength(8);
    expect(store.currentStudent()?.id).toBe(result.user.id);
  });

  it("rejects a wrong password", async () => {
    const result = await store.signIn(store.DEMO_EMAIL, "wrong-password");
    expect(result).toEqual({ ok: false, error: "Invalid email or password." });
  });

  it("refuses short passwords and duplicate emails when registering", async () => {
    const base = {
      fullName: "Ayesha Rahman",
      email: "ayesha@university.edu",
      studentId: "",
      department: "",
      semester: "",
    };
    expect(await store.registerStudent({ ...base, password: "12345" })).toEqual({
      ok: false,
      error: "Password must be at least 6 characters long.",
    });
    const created = await store.registerStudent({ ...base, password: "secret1" });
    expect(created.ok).toBe(true);
    if (created.ok) expect(created.user.studentId).toBe("Not assigned");
    expect(
      await store.registerStudent({ ...base, email: "AYESHA@university.edu", password: "secret1" }),
    ).toEqual({ ok: false, error: "An account with this email already exists." });
  });

  it("changes the password only when the current one is correct", async () => {
    const signedIn = await store.signIn(store.DEMO_EMAIL, store.DEMO_PASSWORD);
    if (!signedIn.ok) throw new Error("demo sign-in failed");
    const id = signedIn.user.id;
    expect(await store.changePassword(id, "nope", "newsecret")).toEqual({
      ok: false,
      error: "Your current password is incorrect.",
    });
    expect((await store.changePassword(id, store.DEMO_PASSWORD, "newsecret")).ok).toBe(true);
    expect((await store.signIn(store.DEMO_EMAIL, "newsecret")).ok).toBe(true);
    expect((await store.signIn(store.DEMO_EMAIL, store.DEMO_PASSWORD)).ok).toBe(false);
  });

  it("lets a student change or delete only their own assignments", async () => {
    const signedIn = await store.signIn(store.DEMO_EMAIL, store.DEMO_PASSWORD);
    if (!signedIn.ok) throw new Error("demo sign-in failed");
    const mine = store.listAssignments(signedIn.user.id)[0];
    if (!mine) throw new Error("no seeded assignment");
    expect(store.updateAssignment("usr_other", mine.id, { status: "Completed" })).toBeNull();
    expect(store.deleteAssignment("usr_other", mine.id)).toBe(false);
    expect(store.updateAssignment(signedIn.user.id, mine.id, { status: "Completed" })?.status).toBe(
      "Completed",
    );
    expect(store.deleteAssignment(signedIn.user.id, mine.id)).toBe(true);
    expect(store.listAssignments(signedIn.user.id)).toHaveLength(7);
  });
});
