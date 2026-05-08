"use client";

import { createContext, useCallback, useContext, useMemo, useReducer } from "react";
import type { ReactNode } from "react";
import { api } from "@/lib/api";
import type { TodoPriority, TodoPriorityRequest } from "@/types";

type PriorityProviderProps = {
  children: ReactNode;
};

type PriorityState = {
  priorities: TodoPriority[];
  loading: boolean;
  error: string | null;
};

type PriorityAction =
  | { type: "SET_PRIORITIES"; payload: TodoPriority[] }
  | { type: "ADD_PRIORITY"; payload: TodoPriority }
  | { type: "REMOVE_PRIORITY"; payload: string }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null };

type PriorityContextValue = PriorityState & {
  fetchPriorities: () => Promise<void>;
  addPriority: (priority: TodoPriorityRequest) => Promise<void>;
  deletePriority: (id: string) => Promise<void>;
};

const PriorityContext = createContext<PriorityContextValue | null>(null);

function priorityReducer(
  state: PriorityState,
  action: PriorityAction,
): PriorityState {
  switch (action.type) {
    case "SET_PRIORITIES":
      return { ...state, priorities: action.payload };
    case "ADD_PRIORITY":
      return { ...state, priorities: [...state.priorities, action.payload] };
    case "REMOVE_PRIORITY":
      return {
        ...state,
        priorities: state.priorities.filter(
          (priority) => priority.id !== action.payload,
        ),
      };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function PriorityProvider({ children }: PriorityProviderProps) {
  const [state, dispatch] = useReducer(priorityReducer, {
    priorities: [],
    loading: false,
    error: null,
  });

  const fetchPriorities = useCallback(async () => {
    dispatch({ type: "SET_LOADING", payload: true });
    dispatch({ type: "SET_ERROR", payload: null });
    try {
      const priorities = await api.get<TodoPriority[]>("/api/v1/TodoPriorities");
      dispatch({ type: "SET_PRIORITIES", payload: priorities });
    } catch {
      dispatch({ type: "SET_ERROR", payload: "Failed to load priorities." });
      throw new Error("Failed to load priorities.");
    } finally {
      dispatch({ type: "SET_LOADING", payload: false });
    }
  }, []);

  const addPriority = useCallback(async (priority: TodoPriorityRequest) => {
    const created = await api.post<TodoPriority>(
      "/api/v1/TodoPriorities",
      priority,
    );
    dispatch({ type: "ADD_PRIORITY", payload: created });
  }, []);

  const deletePriority = useCallback(async (id: string) => {
    await api.delete(`/api/v1/TodoPriorities/${id}`);
    dispatch({ type: "REMOVE_PRIORITY", payload: id });
  }, []);

  const value = useMemo<PriorityContextValue>(
    () => ({
      ...state,
      fetchPriorities,
      addPriority,
      deletePriority,
    }),
    [addPriority, deletePriority, fetchPriorities, state],
  );

  return (
    <PriorityContext.Provider value={value}>
      {children}
    </PriorityContext.Provider>
  );
}

export function usePriority() {
  const context = useContext(PriorityContext);
  if (!context) {
    throw new Error("usePriority must be used within PriorityProvider");
  }
  return context;
}
