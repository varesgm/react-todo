# React To-Do — Architecture

## Goal

A To-Do SPA-style app built with **Next.js 15 (App Router) + TypeScript**, talking to the TalTech backend at `https://taltech.akaver.com/`. JWT + refresh-token auth, all shared state via React Context + `useReducer` (no prop drilling), deployed as a Node standalone Docker container on the VPS.

This is a React port of the existing Vue 3 SPA at [`../vue-to-do/`](../vue-to-do/). The Vue project is the reference: same backend endpoints, same auth flow, same UI structure (Active / Done / Archived task tabs + Categories + Priorities). Read [`../vue-to-do/DEFENCE_STUDY_GUIDE.md`](../vue-to-do/DEFENCE_STUDY_GUIDE.md) for background on the design decisions being mirrored.

---

## Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js 15 (App Router) | Matches the TalTech course material (the "react-router" / "react-forms" lectures are actually Next.js App Router). |
| Language | TypeScript | Same as Vue project — shared interfaces port directly. |
| Styling | Bootstrap 5 + custom yellow/black theme | Same theme as Vue project for visual consistency. |
| State | React Context + `useReducer` | Assignment requirement: "Use context and reducers as needed. No property drilling." No external state library. |
| HTTP | `fetch` | Same pattern as Vue project's `api/client.ts`. No axios. |
| Deploy | Node standalone Docker container | `output: 'standalone'` build, runs `node server.js` on port 3000. |

---

## Directory layout

```
react-to-do/
├── Dockerfile                    # Multi-stage: deps → builder → runner (node:20-alpine)
├── docker-compose.yml            # Maps host 83 → container 3000
├── next.config.ts                # output: 'standalone'
├── .env.example                  # NEXT_PUBLIC_API_BASE_URL=https://taltech.akaver.com
├── .env.production               # Build-time prod URL
├── package.json
├── tsconfig.json
├── ARCHITECTURE.md               # This document
├── ai_prompts.md                 # Append-only prompt log
├── agents.md                     # Persistent meta-instructions for Claude
├── README.md                     # Includes deployed proxy URL
└── src/
    ├── app/
    │   ├── layout.tsx            # Root: <AuthProvider>, <AppHeader>, Bootstrap CSS
    │   ├── page.tsx              # Server component → redirect to /tasks
    │   ├── theme.css             # Bootstrap overrides (yellow/black)
    │   ├── not-found.tsx         # 404
    │   ├── (auth)/               # Route group, public
    │   │   ├── login/page.tsx
    │   │   └── register/page.tsx
    │   └── (app)/                # Route group, auth-required
    │       ├── layout.tsx        # Client guard: redirects to /login if !isLoggedIn
    │       ├── tasks/page.tsx    # Active / Done / Archived tabs
    │       ├── categories/page.tsx
    │       ├── priorities/page.tsx
    │       └── about/page.tsx
    ├── components/
    │   ├── AppHeader.tsx         # 'use client' — reads auth context for nav
    │   ├── TaskForm.tsx
    │   ├── TaskList.tsx
    │   ├── CategoryForm.tsx
    │   └── PriorityForm.tsx
    ├── context/
    │   ├── AuthContext.tsx       # Context + reducer; login/register/refresh/logout
    │   ├── TodoContext.tsx       # Context + reducer for tasks
    │   ├── CategoryContext.tsx
    │   └── PriorityContext.tsx
    ├── lib/
    │   ├── api.ts                # fetch wrapper with 401 → refresh → retry
    │   └── storage.ts            # SSR-safe localStorage helpers
    └── types/
        └── index.ts              # TodoTask, TodoCategory, TodoPriority, JWTResponse
```

---

## Auth (Context + Reducer)

`src/context/AuthContext.tsx` is the React equivalent of `vue-to-do/src/stores/auth-store.ts`.

**State shape**
```ts
type AuthState = {
  token: string
  refreshToken: string
  firstName: string
  lastName: string
}
```

**Reducer actions**
- `SET_SESSION` — replaces all four fields (used after login / register / refresh)
- `CLEAR_SESSION` — empties all fields (used by logout)

**Context value exposed to consumers**
```ts
{
  isLoggedIn: boolean        // derived from token !== ''
  firstName: string
  lastName: string
  login(email, password): Promise<void>
  register(email, password, firstName, lastName): Promise<void>
  refresh(): Promise<boolean>
  logout(): void
  getToken(): string
}
```

**Hydration (SSR-safe)**

Initial reducer state is empty strings (so server-rendered HTML matches client first-render and avoids hydration mismatch). A `useEffect` on `AuthProvider` mount reads `localStorage` and dispatches `SET_SESSION` if tokens exist. A loading flag (`hydrated: boolean`) is exposed so route guards can wait for hydration before deciding to redirect.

**Persistence keys** (match Vue project for cross-app compat):
- `jwt_token`
- `jwt_refresh`
- `firstName`
- `lastName`

**Login / Register / Refresh** call the backend directly with `fetch` (no auth header needed):
- `POST /api/v1/Account/Login` body `{ email, password }`
- `POST /api/v1/Account/Register` body `{ email, password, firstName, lastName }`
- `POST /api/v1/Account/RefreshToken` body `{ token, refreshToken }`

All return `JWTResponse = { token, refreshToken, firstName, lastName }`.

---

## API client with refresh interceptor (`src/lib/api.ts`)

Direct port of `vue-to-do/src/api/client.ts`. Same pattern, same edge case handling.

```ts
// pseudocode
let refreshPromise: Promise<boolean> | null = null
let handlers: { getToken(): string; refresh(): Promise<boolean>; onUnauthorized(): void } | null = null

export function setAuthHandlers(h) { handlers = h }

async function request<T>(path, options = {}): Promise<T> {
  const make = () => fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${handlers!.getToken()}`, ...options.headers },
  })
  let res = await make()
  if (res.status === 401) {
    refreshPromise ??= handlers!.refresh().finally(() => { refreshPromise = null })
    const ok = await refreshPromise
    if (!ok) { handlers!.onUnauthorized(); throw new Error('Session expired') }
    res = await make()
  }
  if (!res.ok) throw new Error(`Request failed: ${res.status} — ${await res.text().catch(() => '')}`)
  const text = await res.text()
  return text ? JSON.parse(text) as T : (undefined as T)
}

export const api = {
  get:    <T>(p) => request<T>(p),
  post:   <T>(p, body) => request<T>(p, { method: 'POST',   body: JSON.stringify(body) }),
  put:    <T>(p, body) => request<T>(p, { method: 'PUT',    body: JSON.stringify(body) }),
  delete: <T = void>(p) => request<T>(p, { method: 'DELETE' }),
}
```

**Why `setAuthHandlers` instead of importing the auth context directly?**
The Vue project imports `useAuthStore` and `router` at module scope in `client.ts`. React contexts can't be read outside of components. Solution: `AuthProvider` calls `setAuthHandlers({ getToken, refresh, onUnauthorized: () => { logout(); router.replace('/login') } })` in a `useEffect` on mount. The API module stays framework-agnostic.

**Concurrency**: the module-scoped `refreshPromise` deduplicates simultaneous 401s — if five parallel requests all get 401, they all `await` the same refresh.

---

## Routing & route protection

File-based routing per Next.js App Router conventions (course Week 7.3).

**Route groups**
- `(auth)/` — public: `/login`, `/register`
- `(app)/` — guarded: `/tasks`, `/categories`, `/priorities`, `/about`
- Root `/` redirects to `/tasks` (server component).

**Guard implementation** — `src/app/(app)/layout.tsx`:
```tsx
'use client'
export default function AppLayout({ children }) {
  const { isLoggedIn, hydrated } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  useEffect(() => {
    if (hydrated && !isLoggedIn) router.replace(`/login?redirect=${encodeURIComponent(pathname)}`)
  }, [hydrated, isLoggedIn, pathname, router])
  if (!hydrated) return null
  if (!isLoggedIn) return null
  return <>{children}</>
}
```

**Why a layout-level client guard, not Next.js middleware?**
Middleware runs at the edge and can only read cookies/headers — it can't see `localStorage`. Since the JWT lives in `localStorage` (same as Vue project), the check has to happen client-side. The `(app)` layout wraps every protected page exactly once, so the guard runs on every protected navigation without per-page boilerplate.

**Login redirect-back**: `(auth)/login/page.tsx` reads `?redirect=` from the URL after a successful login and routes there (or `/tasks` by default).

---

## Forms

- **Controlled inputs** with `useState` for each field (login, register, task/category/priority forms).
- **Validation**: client-side password match check on register (mirrors Vue version).
- **Submit handler**: `try / catch / finally`, `setLoading(true)` before, `setLoading(false)` in `finally`. Error stored in local `useState` and rendered as a Bootstrap alert.
- **Server Actions are deliberately not used.** Login and register need to deposit the JWT into client state immediately — round-tripping that via a Server Action and re-reading it client-side adds complexity for no benefit. CRUD forms use the same client-fetch pattern via the `api` client.

---

## Backend endpoints

Identical to the Vue project (see Swagger at https://taltech.akaver.com/swagger/index.html):

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/v1/Account/Login` | Login |
| POST | `/api/v1/Account/Register` | Register |
| POST | `/api/v1/Account/RefreshToken` | Refresh JWT |
| GET / POST / PUT / DELETE | `/api/v1/TodoTasks` | Tasks CRUD |
| GET / POST / DELETE | `/api/v1/TodoCategories` | Categories CRUD |
| GET / POST / DELETE | `/api/v1/TodoPriorities` | Priorities CRUD |

**Entity types** (`src/types/index.ts`):
- `TodoTask` — id, taskName, taskSort, createdDt, dueDt, isCompleted, isArchived, todoCategoryId, todoPriorityId, syncDt
- `TodoCategory` — id, categoryName, categorySort, syncDt, tag
- `TodoPriority` — id, priorityName, prioritySort, syncDt
- `JWTResponse` — token, refreshToken, firstName, lastName

---

## Deployment

### Build mode

`next.config.ts`:
```ts
export default { output: 'standalone' }
```

This produces `.next/standalone/` containing a self-contained `server.js` plus its minimal `node_modules` — no need to ship the full repo to the runner image.

### Dockerfile (3 stages)

1. **`deps`** — `node:20-alpine`, `npm ci` (cached layer when `package-lock.json` is unchanged).
2. **`builder`** — copy source, `ARG NEXT_PUBLIC_API_BASE_URL`, run `npm run build`. The `NEXT_PUBLIC_*` env var is baked into the client bundle at build time.
3. **`runner`** — `node:20-alpine`, copy `.next/standalone`, `.next/static`, `public/` from builder. `EXPOSE 3000`, `CMD ["node", "server.js"]`.

### docker-compose.yml

```yaml
services:
  web:
    build:
      context: .
      args:
        NEXT_PUBLIC_API_BASE_URL: https://taltech.akaver.com
    restart: unless-stopped
    container_name: react-to-do
    ports:
      - "86:3000"
```

### Env vars

`NEXT_PUBLIC_API_BASE_URL=https://taltech.akaver.com` — build-time, baked into the client bundle. No runtime env vars needed on the VPS; rebuilding the image with `docker compose up --build -d` re-bakes from `.env.production`.

### CI

Add `react-to-do/.gitlab-ci.yml` and include it from the root `.gitlab-ci.yml` alongside `task-manager/` and `vue-to-do/`. Mirror the existing deploy stage pattern.

### Public URL

To be added to `README.md` once deployed (e.g. `https://grvare-react-to-do.proxy.itcollege.ee/`).

---

## Mapping from Vue project

| Vue (Pinia / Vue Router) | React (Context + App Router) |
|---|---|
| `src/stores/auth-store.ts` (setup store) | `src/context/AuthContext.tsx` (reducer + provider) |
| `src/stores/todo-store.ts` | `src/context/TodoContext.tsx` |
| `src/stores/category-store.ts` | `src/context/CategoryContext.tsx` |
| `src/stores/priority-store.ts` | `src/context/PriorityContext.tsx` |
| `src/api/client.ts` | `src/lib/api.ts` (+ `setAuthHandlers`) |
| `src/router/index.ts` + `beforeEach` guard | `src/app/(app)/layout.tsx` client guard |
| `src/views/LoginView.vue` | `src/app/(auth)/login/page.tsx` |
| `src/views/MainView.vue` | `src/app/(app)/tasks/page.tsx` (+ split out by entity) |
| `nginx.conf` `try_files` | Not needed — Node server handles routes |
| `vite.config.ts` + `VITE_API_BASE_URL` | `next.config.ts` + `NEXT_PUBLIC_API_BASE_URL` |

---

## Next step

This document is the architecture only. To start building, drop a scaffolding prompt into `agents.md`:

> *Scaffold the project per ARCHITECTURE.md: create `package.json`, `tsconfig.json`, `next.config.ts`, the directory tree with empty stubs, `Dockerfile`, `docker-compose.yml`, `.env.example`, `.env.production`. No feature code yet.*
