"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { setAuthHandlers } from "@/lib/api";
import { API_BASE_URL } from "@/lib/config";
import { storage } from "@/lib/storage";
import type { JWTResponse } from "@/types";

type AuthProviderProps = {
  children: ReactNode;
};

type AuthState = {
  token: string;
  refreshToken: string;
  firstName: string;
  lastName: string;
  hydrated: boolean;
};

type AuthAction =
  | { type: "SET_SESSION"; payload: JWTResponse }
  | { type: "CLEAR_SESSION" }
  | { type: "HYDRATED" };

type AuthContextValue = {
  isLoggedIn: boolean;
  firstName: string;
  lastName: string;
  hydrated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
  ) => Promise<void>;
  refresh: () => Promise<boolean>;
  logout: () => void;
  getToken: () => string;
};

const STORAGE_KEYS = ["jwt_token", "jwt_refresh", "firstName", "lastName"] as const;

const initialState: AuthState = {
  token: "",
  refreshToken: "",
  firstName: "",
  lastName: "",
  hydrated: false,
};

const AuthContext = createContext<AuthContextValue | null>(null);

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "SET_SESSION":
      return {
        ...state,
        token: action.payload.token,
        refreshToken: action.payload.refreshToken,
        firstName: action.payload.firstName,
        lastName: action.payload.lastName,
      };
    case "CLEAR_SESSION":
      return {
        ...state,
        token: "",
        refreshToken: "",
        firstName: "",
        lastName: "",
      };
    case "HYDRATED":
      return { ...state, hydrated: true };
    default:
      return state;
  }
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const router = useRouter();
  const sessionRef = useRef({ token: "", refreshToken: "" });

  const setSession = useCallback((data: JWTResponse) => {
    sessionRef.current = { token: data.token, refreshToken: data.refreshToken };
    dispatch({ type: "SET_SESSION", payload: data });
    storage.set("jwt_token", data.token);
    storage.set("jwt_refresh", data.refreshToken);
    storage.set("firstName", data.firstName);
    storage.set("lastName", data.lastName);
  }, []);

  const clearSession = useCallback(() => {
    sessionRef.current = { token: "", refreshToken: "" };
    dispatch({ type: "CLEAR_SESSION" });
    STORAGE_KEYS.forEach((key) => storage.remove(key));
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await fetch(`${API_BASE_URL}/api/v1/Account/Login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) throw new Error("Invalid email or password");
      setSession((await res.json()) as JWTResponse);
    },
    [setSession],
  );

  const register = useCallback(
    async (
      email: string,
      password: string,
      firstName: string,
      lastName: string,
    ) => {
      const res = await fetch(`${API_BASE_URL}/api/v1/Account/Register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, firstName, lastName }),
      });

      if (!res.ok) {
        const body = await res.text();
        const message = body.trim().startsWith("<") ? "" : body;
        throw new Error(message || "Registration failed");
      }

      setSession((await res.json()) as JWTResponse);
    },
    [setSession],
  );

  const refresh = useCallback(async () => {
    const { token, refreshToken } = sessionRef.current;
    if (!token || !refreshToken) return false;

    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/Account/RefreshToken`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, refreshToken }),
      });

      if (!res.ok) return false;
      setSession((await res.json()) as JWTResponse);
      return true;
    } catch {
      return false;
    }
  }, [setSession]);

  const logout = clearSession;

  const getToken = useCallback(() => sessionRef.current.token, []);

  useEffect(() => {
    const token = storage.get("jwt_token");
    const refreshToken = storage.get("jwt_refresh");
    const firstName = storage.get("firstName");
    const lastName = storage.get("lastName");

    sessionRef.current = { token, refreshToken };
    if (token) {
      dispatch({
        type: "SET_SESSION",
        payload: { token, refreshToken, firstName, lastName },
      });
    }
    dispatch({ type: "HYDRATED" });
  }, []);

  useEffect(() => {
    setAuthHandlers({
      getToken,
      refresh,
      onUnauthorized: () => {
        logout();
        router.replace("/login");
      },
    });
  }, [getToken, logout, refresh, router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoggedIn: state.token !== "",
      firstName: state.firstName,
      lastName: state.lastName,
      hydrated: state.hydrated,
      login,
      register,
      refresh,
      logout,
      getToken,
    }),
    [getToken, login, logout, refresh, register, state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
