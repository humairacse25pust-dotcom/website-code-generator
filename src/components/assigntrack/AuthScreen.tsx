import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CodeXml,
  Database,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { useState, type FormEvent } from "react";

import deskPhoto from "@/assets/auth-campus-desk.jpg.asset.json";
import { passwordStrength } from "@/lib/assigntrack/assignment-utils";
import { DEMO_EMAIL, DEMO_PASSWORD, registerStudent, signIn } from "@/lib/assigntrack/store";
import { SEMESTERS, type Student } from "@/lib/assigntrack/types";

import {
  fieldClass,
  fieldIconClass,
  fieldWithIconAndToggleClass,
  fieldWithIconClass,
  labelClass,
} from "./form-styles";

interface AuthScreenProps {
  onAuthSuccess: (user: Student, message: string) => void;
}

type AuthMode = "login" | "register";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const primaryButtonClass =
  "w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-60 px-4 py-2.5 text-sm font-medium text-white transition-colors";

export function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [photoFailed, setPhotoFailed] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [department, setDepartment] = useState("Computer Science & Engineering");
  const [semester, setSemester] = useState("6th Semester");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const strength = passwordStrength(password);

  function switchMode(next: AuthMode) {
    setMode(next);
    setError("");
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!loginEmail.trim() || !loginPassword) {
      setError("Please enter both your email address and password.");
      return;
    }
    setBusy(true);
    try {
      const result = await signIn(loginEmail, loginPassword);
      if (result.ok) onAuthSuccess(result.user, `Welcome back, ${result.user.fullName}.`);
      else setError(result.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoLogin() {
    setError("");
    setBusy(true);
    try {
      const result = await signIn(DEMO_EMAIL, DEMO_PASSWORD);
      if (result.ok) onAuthSuccess(result.user, "Signed into demo student workspace.");
      else setError(result.error);
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      setError("Please enter a valid university email address.");
    } else if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
    } else if (password !== confirmPassword) {
      setError("Passwords do not match.");
    } else {
      setBusy(true);
      try {
        const result = await registerStudent({
          fullName,
          email,
          studentId,
          department,
          semester,
          password,
        });
        if (result.ok) onAuthSuccess(result.user, "Account created successfully.");
        else setError(result.error);
      } finally {
        setBusy(false);
      }
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-screen">
        <div className="relative lg:col-span-5 bg-slate-900 text-white flex flex-col justify-between overflow-hidden min-h-[280px] lg:min-h-screen">
          {photoFailed ? (
            <div className="absolute inset-0 bg-linear-to-br from-slate-900 via-slate-800 to-blue-950" />
          ) : (
            <img
              src={deskPhoto.url}
              alt="Minimalist university study desk with laptop and grid notebook"
              fetchPriority="high"
              onError={() => setPhotoFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
          )}
          <div className="absolute inset-0 bg-linear-to-t from-slate-950/90 via-slate-900/55 to-slate-950/45" />
          <div className="relative z-10 p-8 lg:p-12">
            <div className="flex items-center gap-2.5 text-white">
              <BookOpen className="w-5 h-5" />
              <span className="text-lg font-semibold tracking-tight whitespace-nowrap">
                AssignTrack
              </span>
            </div>
          </div>
          <div className="relative z-10 p-8 lg:p-12 max-w-lg">
            <p className="text-xs font-medium text-slate-300 mb-3">
              Web Engineering Course Project
            </p>
            <h1 className="text-3xl lg:text-4xl font-semibold tracking-tight leading-tight text-white [text-wrap:balance]">
              Student Task &amp; Assignment Management System
            </h1>
            <p className="mt-4 text-sm lg:text-base text-slate-200 leading-relaxed">
              Organize coursework, track upcoming submission deadlines, update progress, and access
              the complete PHP, MySQL, Bootstrap 5 source pack and ER diagram.
            </p>
            <div className="mt-8 pt-6 border-t border-white/15 flex flex-wrap gap-6 text-sm">
              <Link
                to="/er-diagram"
                className="inline-flex items-center gap-2 text-white hover:text-blue-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Database className="w-4 h-4" />
                <span>View ER Diagram &amp; SQL</span>
              </Link>
              <Link
                to="/source-pack"
                className="inline-flex items-center gap-2 text-white hover:text-blue-200 transition-colors whitespace-nowrap shrink-0"
              >
                <CodeXml className="w-4 h-4" />
                <span>Browse PHP &amp; XAMPP Pack</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center items-center px-6 py-10 sm:px-12 lg:px-16">
          <div className="w-full max-w-md">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  {mode === "login" ? "Sign in to your account" : "Create student account"}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {mode === "login"
                    ? "Enter your credentials to access your personal dashboard."
                    : "Register to start tracking your courses and deadlines."}
                </p>
              </div>
            </div>

            <div
              className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-lg mb-6"
              role="tablist"
              aria-label="Authentication mode"
            >
              {(
                [
                  ["login", "Sign In"],
                  ["register", "Register"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={mode === value}
                  onClick={() => switchMode(value)}
                  className={`py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    mode === value
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                {error}
              </div>
            )}

            {mode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="login-email" className={labelClass}>
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className={fieldIconClass} />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(event) => setLoginEmail(event.target.value)}
                      placeholder="name@university.edu"
                      className={fieldWithIconClass}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="login-password" className={labelClass}>
                    Password
                  </label>
                  <div className="relative">
                    <Lock className={fieldIconClass} />
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(event) => setLoginPassword(event.target.value)}
                      placeholder="Enter your password"
                      className={fieldWithIconAndToggleClass}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={busy} className={primaryButtonClass}>
                  <span>{busy ? "Signing in..." : "Sign In"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div className="relative py-3">
                  <div className="border-t border-slate-200" />
                  <span className="bg-slate-50 px-3 text-xs text-slate-500 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap">
                    Quick preview
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  disabled={busy}
                  className="w-full rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors"
                >
                  Continue with Demo Student Account
                </button>
                <p className="text-xs text-slate-500 text-center font-mono tabular-nums">
                  {DEMO_EMAIL} · {DEMO_PASSWORD}
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4" noValidate>
                <div>
                  <label htmlFor="reg-name" className={labelClass}>
                    Full name
                  </label>
                  <div className="relative">
                    <User className={fieldIconClass} />
                    <input
                      id="reg-name"
                      type="text"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="e.g. Ayesha Rahman"
                      className={fieldWithIconClass}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-email" className={labelClass}>
                      Email address
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="student@university.edu"
                      className={fieldClass}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-student-id" className={labelClass}>
                      Student ID
                    </label>
                    <input
                      id="reg-student-id"
                      type="text"
                      value={studentId}
                      onChange={(event) => setStudentId(event.target.value)}
                      placeholder="CSE-2023-0102"
                      className={`${fieldClass} font-mono`}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-dept" className={labelClass}>
                      Department
                    </label>
                    <input
                      id="reg-dept"
                      type="text"
                      value={department}
                      onChange={(event) => setDepartment(event.target.value)}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-semester" className={labelClass}>
                      Semester
                    </label>
                    <select
                      id="reg-semester"
                      value={semester}
                      onChange={(event) => setSemester(event.target.value)}
                      className={fieldClass}
                    >
                      {SEMESTERS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="reg-password" className={labelClass}>
                      Password
                    </label>
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Min 6 characters"
                      className={fieldClass}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="reg-confirm" className={labelClass}>
                      Confirm password
                    </label>
                    <input
                      id="reg-confirm"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Repeat password"
                      className={fieldClass}
                      required
                    />
                  </div>
                </div>
                {password && (
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1 rounded-full ${
                            step <= strength.score ? strength.color : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-slate-600">
                      Password strength: <span className="font-medium">{strength.label}</span>
                    </p>
                  </div>
                )}
                <button type="submit" disabled={busy} className={primaryButtonClass}>
                  <span>{busy ? "Creating account..." : "Create Account"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            <p className="mt-6 text-xs text-slate-500 leading-relaxed">
              This interactive preview stores your accounts and tasks locally in your browser with
              salted SHA-256 hashing. Download the complete PHP 8 + MySQL XAMPP source code inside
              the workspace for server deployment.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
