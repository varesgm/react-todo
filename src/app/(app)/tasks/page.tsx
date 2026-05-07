"use client";

import { useEffect, useMemo, useState } from "react";
import { TaskForm } from "@/components/TaskForm";
import { TaskList } from "@/components/TaskList";
import { useCategory } from "@/context/CategoryContext";
import { usePriority } from "@/context/PriorityContext";
import { useTodo } from "@/context/TodoContext";
import { buildTaskRequest } from "@/lib/tasks";
import type { TodoTask } from "@/types";

type TaskTab = "active" | "done" | "archived";

export default function TasksPage() {
  const { error, fetchTasks, loading, tasks, updateTask, deleteTask } = useTodo();
  const { categories, fetchCategories } = useCategory();
  const { fetchPriorities, priorities } = usePriority();
  const [activeTab, setActiveTab] = useState<TaskTab>("active");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    void Promise.all([fetchTasks(), fetchCategories(), fetchPriorities()]).catch(() => {
      setActionError("Failed to load categories or priorities.");
    });
  }, [fetchCategories, fetchPriorities, fetchTasks]);

  const activeTasks = useMemo(
    () => tasks.filter((task) => !task.isCompleted && !task.isArchived),
    [tasks],
  );
  const doneTasks = useMemo(
    () => tasks.filter((task) => task.isCompleted && !task.isArchived),
    [tasks],
  );
  const archivedTasks = useMemo(
    () => tasks.filter((task) => task.isArchived),
    [tasks],
  );

  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.categoryName])),
    [categories],
  );
  const priorityNames = useMemo(
    () => new Map(priorities.map((priority) => [priority.id, priority.priorityName])),
    [priorities],
  );

  const getCategoryName = (id: string | null) =>
    id ? categoryNames.get(id) ?? null : null;

  const getPriorityName = (id: string | null) =>
    id ? priorityNames.get(id) ?? null : null;

  const markDone = async (task: TodoTask) => {
    setActionError("");
    try {
      await updateTask(task.id, buildTaskRequest(task, { isCompleted: true }));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Failed to mark task as done.");
    }
  };

  const undoDone = async (task: TodoTask) => {
    setActionError("");
    try {
      await updateTask(task.id, buildTaskRequest(task, { isCompleted: false }));
    } catch {
      setActionError("Failed to reopen task.");
    }
  };

  const archiveTask = async (task: TodoTask) => {
    setActionError("");
    try {
      await updateTask(task.id, buildTaskRequest(task, { isArchived: true }));
    } catch (e) {
      setActionError(e instanceof Error ? e.message : "Failed to archive task.");
    }
  };

  const unarchiveTask = async (task: TodoTask) => {
    setActionError("");
    try {
      await updateTask(task.id, buildTaskRequest(task, { isArchived: false }));
    } catch {
      setActionError("Failed to unarchive task.");
    }
  };

  const removeTask = async (id: string) => {
    setActionError("");
    try {
      await deleteTask(id);
    } catch {
      setActionError("Failed to delete task.");
    }
  };

  const tabs = [
    { id: "active" as const, label: "Active", count: activeTasks.length },
    { id: "done" as const, label: "Done", count: doneTasks.length },
    { id: "archived" as const, label: "Archived", count: archivedTasks.length },
  ];

  const currentTasks =
    activeTab === "active"
      ? activeTasks
      : activeTab === "done"
        ? doneTasks
        : archivedTasks;
  const pageError = actionError || error;

  return (
    <div className="main-view">
      <div className="page-header d-flex justify-content-between align-items-end mb-4">
        <div>
          <h1 className="page-title mb-0">My Tasks</h1>
          <p className="page-subtitle mb-0">
            {doneTasks.length} / {activeTasks.length + doneTasks.length} completed
          </p>
        </div>
      </div>

      {pageError ? <div className="alert alert-danger mb-3 py-2">{pageError}</div> : null}

      <ul className="nav nav-tabs mb-4">
        {tabs.map((tab) => (
          <li className="nav-item" key={tab.id}>
            <button
              className={`nav-link${activeTab === tab.id ? " active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
              type="button"
            >
              {tab.label}
              <span className="badge ms-1">{tab.count}</span>
            </button>
          </li>
        ))}
      </ul>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <>
          <TaskList
            getCategoryName={getCategoryName}
            getPriorityName={getPriorityName}
            onArchive={archiveTask}
            onDelete={removeTask}
            onMarkDone={markDone}
            onUndoDone={undoDone}
            onUnarchive={unarchiveTask}
            tasks={currentTasks}
            variant={activeTab}
          />
          {activeTab === "active" ? <TaskForm /> : null}
        </>
      )}
    </div>
  );
}
