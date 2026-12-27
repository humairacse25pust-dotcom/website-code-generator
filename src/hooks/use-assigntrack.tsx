import { useNavigate } from "@tanstack/react-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  AssignmentModal,
  type AssignmentModalMode,
} from "@/components/assigntrack/AssignmentModal";
import { DeleteConfirmModal } from "@/components/assigntrack/DeleteConfirmModal";
import { ToastStack } from "@/components/assigntrack/ToastStack";
import { createId } from "@/lib/assigntrack/crypto";
import * as store from "@/lib/assigntrack/store";
import type {
  Assignment,
  AssignmentInput,
  Student,
  Toast,
  ToastType,
} from "@/lib/assigntrack/types";

interface AssignTrackContextValue {
  /** False until the browser's saved session has been read. */
  ready: boolean;
  user: Student | null;
  assignments: Assignment[];
  notify: (type: ToastType, text: string) => void;
  /** Call after a successful sign-in or registration. */
  completeSignIn: (user: Student, message: string) => void;
  signOut: () => void;
  setUser: (user: Student) => void;
  toggleComplete: (assignment: Assignment) => void;
  openCreate: () => void;
  openView: (assignment: Assignment) => void;
  openEdit: (assignment: Assignment) => void;
  requestDelete: (assignment: Assignment) => void;
}

const AssignTrackContext = createContext<AssignTrackContextValue | null>(null);

const TOAST_LIFETIME_MS = 3600;

export function AssignTrackProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [user, setUserState] = useState<Student | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<AssignmentModalMode>("create");
  const [activeAssignment, setActiveAssignment] = useState<Assignment | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Assignment | null>(null);

  const notify = useCallback((type: ToastType, text: string) => {
    const id = createId("toast");
    setToasts((current) => [...current, { id, type, text }]);
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, TOAST_LIFETIME_MS);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const reload = useCallback((userId: string) => {
    setAssignments(store.listAssignments(userId));
  }, []);

  useEffect(() => {
    let active = true;
    void store.ensureSeeded().then(() => {
      if (!active) return;
      const saved = store.currentStudent();
      setUserState(saved);
      if (saved) setAssignments(store.listAssignments(saved.id));
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const completeSignIn = useCallback(
    (signedIn: Student, message: string) => {
      setUserState(signedIn);
      reload(signedIn.id);
      notify("success", message);
      void navigate({ to: "/dashboard" });
    },
    [navigate, notify, reload],
  );

  const signOut = useCallback(() => {
    store.signOut();
    setUserState(null);
    setAssignments([]);
    setModalOpen(false);
    setPendingDelete(null);
    notify("info", "You have been signed out.");
    void navigate({ to: "/" });
  }, [navigate, notify]);

  const toggleComplete = useCallback(
    (assignment: Assignment) => {
      if (!user) return;
      const next = assignment.status === "Completed" ? "Pending" : "Completed";
      if (store.updateAssignment(user.id, assignment.id, { status: next })) {
        reload(user.id);
        notify(
          "success",
          next === "Completed"
            ? `Marked "${assignment.title}" completed.`
            : `Reopened "${assignment.title}".`,
        );
      }
    },
    [notify, reload, user],
  );

  const openCreate = useCallback(() => {
    setModalMode("create");
    setActiveAssignment(null);
    setModalOpen(true);
  }, []);

  const openView = useCallback((assignment: Assignment) => {
    setModalMode("view");
    setActiveAssignment(assignment);
    setModalOpen(true);
  }, []);

  const openEdit = useCallback((assignment: Assignment) => {
    setModalMode("edit");
    setActiveAssignment(assignment);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => setModalOpen(false), []);

  function saveAssignment(input: AssignmentInput, assignmentId?: string) {
    if (!user) return;
    if (assignmentId) {
      if (store.updateAssignment(user.id, assignmentId, input)) {
        notify("success", "Assignment updated successfully.");
      } else {
        notify("error", "Could not update assignment.");
      }
    } else {
      store.createAssignment(user.id, input);
      notify("success", "New assignment added.");
    }
    reload(user.id);
    setModalOpen(false);
  }

  function confirmDelete(assignment: Assignment) {
    if (!user) return;
    const deleted = store.deleteAssignment(user.id, assignment.id);
    setPendingDelete(null);
    setModalOpen(false);
    if (deleted) {
      reload(user.id);
      notify("success", "Assignment deleted.");
    } else {
      notify("error", "Assignment could not be deleted.");
    }
  }

  const existingSubjects = useMemo(
    () => Array.from(new Set(assignments.map((assignment) => assignment.subject))),
    [assignments],
  );

  const value = useMemo<AssignTrackContextValue>(
    () => ({
      ready,
      user,
      assignments,
      notify,
      completeSignIn,
      signOut,
      setUser: setUserState,
      toggleComplete,
      openCreate,
      openView,
      openEdit,
      requestDelete: setPendingDelete,
    }),
    [
      ready,
      user,
      assignments,
      notify,
      completeSignIn,
      signOut,
      toggleComplete,
      openCreate,
      openView,
      openEdit,
    ],
  );

  return (
    <AssignTrackContext.Provider value={value}>
      {children}
      {user && (
        <>
          <AssignmentModal
            open={modalOpen}
            mode={modalMode}
            assignment={activeAssignment}
            existingSubjects={existingSubjects}
            onClose={closeModal}
            onSave={saveAssignment}
            onSwitchToEdit={openEdit}
            onRequestDelete={setPendingDelete}
          />
          <DeleteConfirmModal
            assignment={pendingDelete}
            onCancel={() => setPendingDelete(null)}
            onConfirm={confirmDelete}
          />
        </>
      )}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </AssignTrackContext.Provider>
  );
}

export function useAssignTrack(): AssignTrackContextValue {
  const context = useContext(AssignTrackContext);
  if (!context) throw new Error("useAssignTrack must be used inside AssignTrackProvider");
  return context;
}
