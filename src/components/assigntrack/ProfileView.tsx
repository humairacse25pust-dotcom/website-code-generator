import { useEffect, useState, type FormEvent } from "react";

import { initialsOf } from "@/lib/assigntrack/assignment-utils";
import { changePassword, updateProfile } from "@/lib/assigntrack/store";
import { SEMESTERS, type Student, type ToastType } from "@/lib/assigntrack/types";

import { errorBoxClass, fieldClass, labelClass } from "./form-styles";

interface ProfileViewProps {
  user: Student;
  assignmentCount: number;
  completedCount: number;
  onUserUpdated: (user: Student, message: string) => void;
  onNotify: (type: ToastType, text: string) => void;
}

export function ProfileView({
  user,
  assignmentCount,
  completedCount,
  onUserUpdated,
  onNotify,
}: ProfileViewProps) {
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [studentId, setStudentId] = useState(user.studentId);
  const [department, setDepartment] = useState(user.department);
  const [semester, setSemester] = useState(user.semester);
  const [profileError, setProfileError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    setFullName(user.fullName);
    setEmail(user.email);
    setStudentId(user.studentId);
    setDepartment(user.department);
    setSemester(user.semester);
  }, [user]);

  const initials = initialsOf(user.fullName);
  const memberSince = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  // Keep a semester saved outside the standard list selectable.
  const semesterOptions: string[] = SEMESTERS.includes(semester as (typeof SEMESTERS)[number])
    ? [...SEMESTERS]
    : [semester, ...SEMESTERS];

  function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileError("");
    const result = updateProfile(user.id, { fullName, email, studentId, department, semester });
    if (result.ok) onUserUpdated(result.user, "Profile details updated.");
    else setProfileError(result.error);
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");
    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
    } else if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
    } else if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
    } else {
      setUpdatingPassword(true);
      try {
        const result = await changePassword(user.id, currentPassword, newPassword);
        if (result.ok) {
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
          onNotify("success", "Password changed successfully.");
        } else {
          setPasswordError(result.error);
        }
      } finally {
        setUpdatingPassword(false);
      }
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Student Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Review your academic details, update account info, or change your password.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="w-16 h-16 rounded-xl bg-slate-900 text-white flex items-center justify-center text-xl font-semibold shrink-0">
          {initials || "ST"}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-semibold text-slate-900 truncate">{user.fullName}</h2>
          <p className="text-sm text-slate-600 truncate">{user.email}</p>
          <p className="mt-1 text-xs text-slate-500 flex flex-wrap items-center gap-1.5">
            <span className="font-mono tabular-nums">{user.studentId}</span>
            <span aria-hidden="true">·</span>
            <span>{user.department}</span>
            <span aria-hidden="true">·</span>
            <span>Member since {memberSince}</span>
          </p>
        </div>
        <div className="flex items-center gap-6 sm:border-l sm:border-slate-200 sm:pl-6 shrink-0">
          <div>
            <p className="text-xs text-slate-500">Tasks</p>
            <p className="text-xl font-semibold text-slate-900 tabular-nums">{assignmentCount}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Completed</p>
            <p className="text-xl font-semibold text-emerald-700 tabular-nums">{completedCount}</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Academic Information</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes appear immediately across your dashboard.
            </p>
          </div>
          <form onSubmit={handleProfileSubmit} className="p-6 space-y-4" noValidate>
            {profileError && (
              <div role="alert" className={errorBoxClass}>
                {profileError}
              </div>
            )}
            <div>
              <label htmlFor="prof-name" className={labelClass}>
                Full name
              </label>
              <input
                id="prof-name"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className={fieldClass}
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-email" className={labelClass}>
                  Email address
                </label>
                <input
                  id="prof-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={fieldClass}
                  required
                />
              </div>
              <div>
                <label htmlFor="prof-id" className={labelClass}>
                  Student ID
                </label>
                <input
                  id="prof-id"
                  type="text"
                  value={studentId}
                  onChange={(event) => setStudentId(event.target.value)}
                  className={`${fieldClass} font-mono`}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-dept" className={labelClass}>
                  Department
                </label>
                <input
                  id="prof-dept"
                  type="text"
                  value={department}
                  onChange={(event) => setDepartment(event.target.value)}
                  className={fieldClass}
                />
              </div>
              <div>
                <label htmlFor="prof-semester" className={labelClass}>
                  Semester
                </label>
                <select
                  id="prof-semester"
                  value={semester}
                  onChange={(event) => setSemester(event.target.value)}
                  className={fieldClass}
                >
                  {semesterOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
              >
                Save Changes
              </button>
            </div>
          </form>
        </section>

        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Requires your current password for verification.
            </p>
          </div>
          <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4" noValidate>
            {passwordError && (
              <div role="alert" className={errorBoxClass}>
                {passwordError}
              </div>
            )}
            <div>
              <label htmlFor="pw-current" className={labelClass}>
                Current password
              </label>
              <input
                id="pw-current"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label htmlFor="pw-new" className={labelClass}>
                New password
              </label>
              <input
                id="pw-new"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Min 6 characters"
                className={fieldClass}
                required
              />
            </div>
            <div>
              <label htmlFor="pw-confirm" className={labelClass}>
                Confirm new password
              </label>
              <input
                id="pw-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className={fieldClass}
                required
              />
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={updatingPassword}
                className="px-4 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                {updatingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
