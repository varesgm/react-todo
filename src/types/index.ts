export type JWTResponse = {
  token: string;
  refreshToken: string;
  firstName: string;
  lastName: string;
};

export type TodoTask = {
  id: string;
  taskName: string | null;
  taskSort: number;
  createdDt: string;
  dueDt: string | null;
  isCompleted: boolean;
  isArchived: boolean;
  todoCategoryId: string | null;
  todoPriorityId: string | null;
  syncDt: string | null;
};

export type TodoTaskRequest = {
  id?: string;
  taskName: string;
  taskSort: number;
  createdDt: string;
  dueDt: string | null;
  isCompleted: boolean;
  isArchived: boolean;
  todoCategoryId: string | null;
  todoPriorityId: string | null;
  syncDt?: string;
};

export type TodoCategory = {
  id: string;
  categoryName: string | null;
  categorySort: number;
  syncDt: string | null;
};

export type TodoCategoryRequest = {
  categoryName: string;
  categorySort: number;
};

export type TodoPriority = {
  id: string;
  priorityName: string | null;
  prioritySort: number;
  syncDt: string | null;
};

export type TodoPriorityRequest = {
  priorityName: string;
  prioritySort: number;
};
