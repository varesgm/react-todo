"use client";

import { createContext, useCallback, useContext, useMemo, useReducer } from "react";
import type { ReactNode } from "react";
import { api } from "@/lib/api";
import type { TodoTask, TodoTaskRequest } from "@/types";

type TodoProviderProps = {
  children: ReactNode;
};

type TodoState = {
  tasks: TodoTask[];
  loading: boolean;
  error: string | null;
};

type TodoAction =
  | { type: "SET_TASKS"; payload: TodoTask[] }
  | { type: "ADD_TASK"; payload: TodoTask }
  | { type: "UPDATE_TASK"; payload: TodoTask }
  | { type: "REMOVE_TASK"; payload: string }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null };

type TodoContextValue = TodoState & {
  fetchTasks: () => Promise<void>;
  addTask: (task: TodoTaskRequest) => Promise<void>;
  updateTask: (id: string, task: TodoTaskRequest) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
};

const TodoContext = createContext<TodoContextValue | null>(null);

const initialState: TodoState = {
  tasks: [],
  loading: false,
  error: null,
};

function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case "SET_TASKS":
      return { ...state, tasks: action.payload };
    case "ADD_TASK":
      return { ...state, tasks: [...state.tasks, action.payload] };
    case "UPDATE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.id ? action.payload : task,
        ),
      };
    case "REMOVE_TASK":
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function TodoProvider({ children }: TodoProviderProps) {
  const [state, dispatch] = useReducer(todoReducer, initialState);

  const fetchTasks = useCallback(async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });
    try {
      const tasks = await api.get<TodoTask[]>("/api/v1/TodoTasks");
      dispatch({ type: "SET_TASKS", payload: tasks });
    } catch {
      dispatch({ type: "SET_ERROR", payload: "Failed to load tasks." });
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  const addTask = useCallback(async (task: TodoTaskRequest) => {
    const created = await api.post<TodoTask>("/api/v1/TodoTasks", task);
    dispatch({ type: "ADD_TASK", payload: created });
  }, []);

  const updateTask = useCallback(async (id: string, task: TodoTaskRequest) => {
    const updated = await api.put<TodoTask>(`/api/v1/TodoTasks/${id}`, task);
    dispatch({ type: "UPDATE_TASK", payload: updated });
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    await api.delete(`/api/v1/TodoTasks/${id}`);
    dispatch({ type: "REMOVE_TASK", payload: id });
  }, []);

  const value = useMemo<TodoContextValue>(
    () => ({
      ...state,
      fetchTasks,
      addTask,
      updateTask,
      deleteTask,
    }),
    [addTask, deleteTask, fetchTasks, state, updateTask],
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
}

export function useTodo() {
  const context = useContext(TodoContext);
  if (!context) throw new Error("useTodo must be used within TodoProvider");
  return context;
}
