import type { TodoTask, TodoTaskRequest } from "@/types";

export function formatDate(dt: string | null) {
  if (!dt) return null;
  return new Date(dt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function isOverdue(dueDt: string | null, isCompleted: boolean) {
  if (!dueDt || isCompleted) return false;
  return new Date(dueDt) < new Date();
}

export function dateInputToIso(dateInput: string) {
  if (!dateInput) return null;
  const [year, month, day] = dateInput.split("-").map(Number);
  return new Date(year, month - 1, day).toISOString();
}

export function buildTaskRequest(
  task: TodoTask,
  overrides: Partial<TodoTaskRequest>,
): TodoTaskRequest {
  const request: TodoTaskRequest = {
    id: task.id,
    taskName: task.taskName ?? "",
    taskSort: task.taskSort,
    createdDt: task.createdDt,
    dueDt: task.dueDt,
    isCompleted: task.isCompleted,
    isArchived: task.isArchived,
    todoCategoryId: task.todoCategoryId || null,
    todoPriorityId: task.todoPriorityId || null,
    ...overrides,
  };

  if (task.syncDt) request.syncDt = task.syncDt;
  return request;
}
