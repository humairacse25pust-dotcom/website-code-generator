import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  CodeXml,
  Database,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Plus,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { useAssignTrack } from "@/hooks/use-assigntrack";
import { initialsOf } from "@/lib/assigntrack/assignment-utils";
import type { Student } from "@/lib/assigntrack/types";

type WorkspacePath = "/dashboard" | "/assignments" | "/profile" | "/er-diagram" | "/source-pack";

interface NavItem {
  to: WorkspacePath;
  label: string;
  icon: LucideIcon;
}

const WORKSPACE_NAV: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/assignments", label: "Assignments", icon: ListChecks },
  { to: "/profile", label: "Profile", icon: User },
];

const DELIVERABLES_NAV: NavItem[] = [
  { to: "/er-diagram", label: "ER Diagram & SQL", icon: Database },
  { to: "/source-pack", label: "PHP & XAMPP Pack", icon: CodeXml },
];

export function LoadingScreen() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-sm text-slate-500">Loading workspace...</p>
    </div>
  );
}

const navLinkBase =
  "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap";

function NavGroup({
  heading,
  items,
  onNavigate,
}: {
  heading: string;
  items: NavItem[];
  onNavigate: () => void;
}) {
  return (
    <div>
      <p className="px-3 mb-2 text-xs font-medium text-slate-500">{heading}</p>
      <div className="space-y-1">
        {items.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className={navLinkBase}
            activeProps={{ className: "bg-blue-50 text-blue-700" }}
            inactiveProps={{ className: "text-slate-600 hover:bg-slate-100 hover:text-slate-900" }}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function Sidebar({
  user,
  onNavigate,
  onSignOut,
}: {
  user: Student;
  onNavigate: () => void;
  onSignOut: () => void;
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-slate-900">
          <BookOpen className="w-5 h-5 text-blue-700" />
          <span className="text-lg font-semibold tracking-tight whitespace-nowrap">
            AssignTrack
          </span>
        </div>
        <button
          type="button"
          onClick={onNavigate}
          className="lg:hidden text-slate-400 hover:text-slate-700 p-1"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <nav
        className="flex-1 px-3 py-5 space-y-6 overflow-y-auto clean-scroll"
        aria-label="Main navigation"
      >
        <NavGroup heading="Workspace" items={WORKSPACE_NAV} onNavigate={onNavigate} />
        <NavGroup heading="Course Deliverables" items={DELIVERABLES_NAV} onNavigate={onNavigate} />
      </nav>
      <div className="p-4 border-t border-slate-200 space-y-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
            {initialsOf(user.fullName) || "ST"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-900 truncate">{user.fullName}</p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition-colors whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}

interface WorkspaceShellProps {
  title: string;
  user: Student;
  children: ReactNode;
}

/** The signed-in layout: sidebar, top bar with "New Assignment", and the page content. */
export function WorkspaceShell({ title, user, children }: WorkspaceShellProps) {
  const { signOut, openCreate } = useAssignTrack();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="hidden lg:flex lg:w-[252px] lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-20">
        <Sidebar user={user} onNavigate={closeMenu} onSignOut={signOut} />
      </aside>
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/40" onClick={closeMenu} aria-hidden="true" />
          <aside className="relative w-[264px] max-w-[85vw] bg-white h-full shadow-xl z-10">
            <Sidebar user={user} onNavigate={closeMenu} onSignOut={signOut} />
          </aside>
        </div>
      )}
      <div className="flex-1 flex flex-col lg:pl-[252px] min-w-0">
        <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500">Workspace</span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="font-semibold text-slate-900 truncate">{title}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 px-3.5 py-2 text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Assignment</span>
            <span className="sm:hidden">New</span>
          </button>
        </header>
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-[1240px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

/** Wraps a page only signed-in students may open; guests are sent to the sign-in page. */
export function StudentPage({
  title,
  children,
}: {
  title: string;
  children: (user: Student) => ReactNode;
}) {
  const { ready, user } = useAssignTrack();
  const navigate = useNavigate();

  useEffect(() => {
    if (ready && !user) void navigate({ to: "/", replace: true });
  }, [ready, user, navigate]);

  if (!ready || !user) return <LoadingScreen />;
  return (
    <WorkspaceShell title={title} user={user}>
      {children(user)}
    </WorkspaceShell>
  );
}

const guestTabBase =
  "px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors";

/** Wraps a course-deliverable page, which guests can open too (with a "Back to Sign In" bar). */
export function DeliverablePage({ title, children }: { title: string; children: ReactNode }) {
  const { ready, user } = useAssignTrack();

  if (!ready) return <LoadingScreen />;
  if (user) {
    return (
      <WorkspaceShell title={title} user={user}>
        {children}
      </WorkspaceShell>
    );
  }
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Sign In</span>
          </Link>
        </div>
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-lg shrink-0">
          {DELIVERABLES_NAV.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={guestTabBase}
              activeProps={{ className: "bg-white text-slate-900 shadow-sm" }}
              inactiveProps={{ className: "text-slate-600 hover:text-slate-900" }}
            >
              {label}
            </Link>
          ))}
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8">{children}</main>
    </div>
  );
}
