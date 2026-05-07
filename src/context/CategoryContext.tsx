"use client";

import { createContext, useCallback, useContext, useMemo, useReducer } from "react";
import type { ReactNode } from "react";
import { api } from "@/lib/api";
import type { TodoCategory, TodoCategoryRequest } from "@/types";

type CategoryProviderProps = {
  children: ReactNode;
};

type CategoryState = {
  categories: TodoCategory[];
};

type CategoryAction =
  | { type: "SET_CATEGORIES"; payload: TodoCategory[] }
  | { type: "ADD_CATEGORY"; payload: TodoCategory }
  | { type: "REMOVE_CATEGORY"; payload: string };

type CategoryContextValue = CategoryState & {
  fetchCategories: () => Promise<void>;
  addCategory: (category: TodoCategoryRequest) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
};

const CategoryContext = createContext<CategoryContextValue | null>(null);

function categoryReducer(
  state: CategoryState,
  action: CategoryAction,
): CategoryState {
  switch (action.type) {
    case "SET_CATEGORIES":
      return { ...state, categories: action.payload };
    case "ADD_CATEGORY":
      return { ...state, categories: [...state.categories, action.payload] };
    case "REMOVE_CATEGORY":
      return {
        ...state,
        categories: state.categories.filter(
          (category) => category.id !== action.payload,
        ),
      };
    default:
      return state;
  }
}

export function CategoryProvider({ children }: CategoryProviderProps) {
  const [state, dispatch] = useReducer(categoryReducer, { categories: [] });

  const fetchCategories = useCallback(async () => {
    const categories = await api.get<TodoCategory[]>("/api/v1/TodoCategories");
    dispatch({ type: "SET_CATEGORIES", payload: categories });
  }, []);

  const addCategory = useCallback(async (category: TodoCategoryRequest) => {
    const created = await api.post<TodoCategory>(
      "/api/v1/TodoCategories",
      category,
    );
    dispatch({ type: "ADD_CATEGORY", payload: created });
  }, []);

  const deleteCategory = useCallback(async (id: string) => {
    await api.delete(`/api/v1/TodoCategories/${id}`);
    dispatch({ type: "REMOVE_CATEGORY", payload: id });
  }, []);

  const value = useMemo<CategoryContextValue>(
    () => ({
      ...state,
      fetchCategories,
      addCategory,
      deleteCategory,
    }),
    [addCategory, deleteCategory, fetchCategories, state],
  );

  return (
    <CategoryContext.Provider value={value}>
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategory() {
  const context = useContext(CategoryContext);
  if (!context) {
    throw new Error("useCategory must be used within CategoryProvider");
  }
  return context;
}
