"use client";

import type { TodoTask } from "@/types";
import { formatDate, isOverdue } from "@/lib/tasks";

type TaskListProps = {
  tasks: TodoTask[];
  variant: "active" | "done" | "archived";
  onMarkDone: (task: TodoTask) => void;
  onUndoDone: (task: TodoTask) => void;
  onArchive: (task: TodoTask) => void;
  onUnarchive: (task: TodoTask) => void;
  onDelete: (id: string) => void;
  getCategoryName: (id: string | null) => string | null;
  getPriorityName: (id: string | null) => string | null;
};

const emptyText = {
  active: "No active tasks - add one below!",
  done: "No completed tasks yet.",
  archived: "No archived tasks.",
};

export function TaskList({
  tasks,
  variant,
  onMarkDone,
  onUndoDone,
  onArchive,
  onUnarchive,
  onDelete,
  getCategoryName,
  getPriorityName,
}: TaskListProps) {
  if (tasks.length === 0) {
    return <div className="empty-state">{emptyText[variant]}</div>;
  }

  return (
    <div className="mb-4">
      {tasks.map((task) => {
        const categoryName = getCategoryName(task.todoCategoryId);
        const priorityName = getPriorityName(task.todoPriorityId);
        const overdue = isOverdue(task.dueDt, task.isCompleted);

        return (
          <div
            className={`task-item${task.isCompleted ? " completed" : ""}${
              task.isArchived ? " archived" : ""
            }`}
            key={task.id}
          >
            <div className="task-info flex-grow-1">
              <span className="task-name">{task.taskName}</span>
              <div className="d-flex gap-2 flex-wrap mt-1">
                {task.isArchived && task.isCompleted ? (
                  <span className="badge-meta" style={{ color: "#5a5" }}>
                    Completed
                  </span>
                ) : null}
                {task.dueDt ? (
                  <span className={`badge-meta${overdue ? " text-danger" : ""}`}>
                    Due {formatDate(task.dueDt)}
                    {overdue ? " · overdue" : ""}
                  </span>
                ) : null}
                {categoryName ? (
                  <span className="badge-category">{categoryName}</span>
                ) : null}
                {priorityName && variant !== "archived" ? (
                  <span className="badge-priority">{priorityName}</span>
                ) : null}
              </div>
            </div>
            <div className="task-actions d-flex gap-1">
              {variant === "active" ? (
                <>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => onMarkDone(task)}
                    title="Mark as done"
                    type="button"
                  >
                    Done
                  </button>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => onArchive(task)}
                    title="Archive"
                    type="button"
                  >
                    Archive
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onDelete(task.id)}
                    title="Delete"
                    type="button"
                  >
                    Delete
                  </button>
                </>
              ) : null}
              {variant === "done" ? (
                <>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => onUndoDone(task)}
                    title="Reopen"
                    type="button"
                  >
                    Reopen
                  </button>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => onArchive(task)}
                    title="Archive"
                    type="button"
                  >
                    Archive
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onDelete(task.id)}
                    title="Delete"
                    type="button"
                  >
                    Delete
                  </button>
                </>
              ) : null}
              {variant === "archived" ? (
                <>
                  <button
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => onUnarchive(task)}
                    title="Unarchive"
                    type="button"
                  >
                    Restore
                  </button>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onDelete(task.id)}
                    title="Delete permanently"
                    type="button"
                  >
                    Delete
                  </button>
                </>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
