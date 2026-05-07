import { storage } from "@/lib/storage";

export type ThemeMode = "dark" | "light";

export const THEME_STORAGE_KEY = "todo_theme";

export function getStoredTheme(): ThemeMode {
  return storage.get(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
}
