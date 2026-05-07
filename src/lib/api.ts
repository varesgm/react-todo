import { API_BASE_URL } from "@/lib/config";

type AuthHandlers = {
  getToken: () => string;
  refresh: () => Promise<boolean>;
  onUnauthorized: () => void;
};

let refreshPromise: Promise<boolean> | null = null;
let handlers: AuthHandlers | null = null;

export function setAuthHandlers(nextHandlers: AuthHandlers) {
  handlers = nextHandlers;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const makeRequest = () => {
    const token = handlers?.getToken();
    return fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers as Record<string, string>),
      },
    });
  };

  let res = await makeRequest();

  if (res.status === 401 && handlers) {
    refreshPromise ??= handlers.refresh().finally(() => {
      refreshPromise = null;
    });

    const refreshed = await refreshPromise;
    if (!refreshed) {
      handlers.onUnauthorized();
      throw new Error("Session expired");
    }

    res = await makeRequest();
  }

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Request failed: ${res.status} — ${body}`);
  }

  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: <T = void>(path: string) =>
    request<T>(path, { method: "DELETE" }),
};
