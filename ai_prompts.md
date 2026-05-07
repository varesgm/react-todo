# AI Prompts Log

Append-only log of prompts given to Claude/Codex while building this project.
Each entry: a level-2 heading with the date and a short summary, then the prompt text verbatim in a quoted block.

---

## 2026-05-05 — initial planning & agents.md restructure

> Write an REACT/NEXT.JS To-Do app, against https://taltech.akaver.com/ backend.
> Implement JWT and refresh token based security.
> Use context and reducers as needed. No property drilling.
>
> I will be deploying the app into a VPS as a separate docker container.
>
> Main point is to implement decent project base implementation with full-blown security.
>
> Backend swagger is at: https://taltech.akaver.com/swagger/index.html.
> Backend source code is at: https://git2.akaver.com/taltech-public/com.akaver.taltech
> 
> I have a similar To-Do project in 'grvare-js/vue-to-do' using Vue, but now i will be using React and Next.js instead.
>
> Currently I want to implement a plan for the project and describe the architecture of how everything would be set up. Make a new file for the architecture plan.
> I also need a file that records prompts that are used to create the project.
> Modify my agents.md to have meta-instructions for adding the prompt to ai_prompts.md and after completing the instructions, it automatically clears the file excluding the meta-instructions.

## 2026-05-06 — scaffold project shell

> Scaffold the project per ARCHITECTURE.md: create `package.json`, `tsconfig.json`, `next.config.ts`, the directory tree with empty stubs, `Dockerfile`, `docker-compose.yml`, `.env.example`, `.env.production`. No feature code yet.

## 2026-05-07 — implement react app

> Implement the React/Next.js To-Do app in this directory, porting the Vue 3 SPA at `../vue-to-do/` feature-for-feature against the TalTech backend at `https://taltech.akaver.com/`. JWT + refresh-token auth, Context + `useReducer` for shared state (no prop drilling), Bootstrap 5 + the Vue project's full dark/yellow theme. Project is already scaffolded (Next.js 15, React 19, TypeScript, Bootstrap, Dockerfile, types, empty-stub components/contexts/pages). Design is locked in by `ARCHITECTURE.md` — read it first, then execute the steps below.
> 
> **Assignment text (verbatim, from the user):**
> 
> > Write an REACT/NEXT.JS app, against https://taltech.akaver.com/ backend, ToDo entities. Implement JWT and refresh token based security. Use context and reducers as needed. No property drilling.
> > Swagger: https://taltech.akaver.com/swagger/index.html.
> >
> > Deploy app into your VPS as separate docker container. List your full path to public url in repository README.
> >
> > Main point here to is implement decent project base implementation with full-blown security. Later you can reuse most of it in your personal project.
> 
> ### Implementation steps
> 
> 1. **Theme** — Replace `src/app/theme.css` with the **full Vue dark theme** from `../vue-to-do/src/assets/theme.css` (367 lines, copied verbatim: `--primary` `#F5C400`, `--bg` `#111`, Bootstrap btn/nav/card/form/table/tabs overrides, `.task-item` states, `.badge-category` / `.badge-priority` / `.badge-meta`, `.auth-container` / `.auth-card`, `.empty-state`, `.page-header`, scrollbar, dark `<option>` fix). Add a `.app-navbar .nav-link.active` rule mirroring Vue's `.router-link-active` (Next.js doesn't add that class — `AppHeader.tsx` will toggle it via `usePathname()`). Trim `src/app/globals.css` to `html, body { min-height: 100% }` and `body { padding-top: 80px }` (compensates for the fixed navbar; matches Vue `App.vue`).
> 
> 2. **`src/lib/storage.ts`** — Tiny SSR-safe wrapper:
>    ```ts
>    export const storage = {
>      get: (k: string) => (typeof window === 'undefined' ? '' : localStorage.getItem(k) ?? ''),
>      set: (k: string, v: string) => { if (typeof window !== 'undefined') localStorage.setItem(k, v) },
>      remove: (k: string) => { if (typeof window !== 'undefined') localStorage.removeItem(k) },
>    }
>    ```
> 
> 3. **`src/lib/api.ts`** — Direct port of `../vue-to-do/src/api/client.ts`:
>    - `BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? ''`
>    - Module-scoped `refreshPromise: Promise<boolean> | null` deduplicates concurrent 401s.
>    - Module-scoped `handlers: { getToken, refresh, onUnauthorized } | null` + exported `setAuthHandlers(h)`.
>    - `request<T>(path, options)`: fetch with `Authorization: Bearer ${getToken()}` → on 401, await shared `refreshPromise = handlers.refresh()`, on success retry once, on failure call `handlers.onUnauthorized()` and throw `Session expired`.
>    - Export `api = { get, post, put, delete }` matching Vue signatures.
>    - **Why `setAuthHandlers` instead of importing context:** React contexts can't be read at module scope; `AuthProvider` registers the handlers via `useEffect`.
> 
> 4. **`src/context/AuthContext.tsx`** (`'use client'`) — Port `../vue-to-do/src/stores/auth-store.ts` using `useReducer`:
>    - State `{ token, refreshToken, firstName, lastName, hydrated }`. Initial: empty strings + `hydrated: false` (avoids SSR hydration mismatch).
>    - Actions: `SET_SESSION`, `CLEAR_SESSION`, `HYDRATED`.
>    - `useEffect` on mount: read `jwt_token` / `jwt_refresh` / `firstName` / `lastName` from `storage.get()`, dispatch `SET_SESSION` if `jwt_token` present, then dispatch `HYDRATED`. Then call `setAuthHandlers({ getToken, refresh, onUnauthorized })` where `onUnauthorized = () => { logout(); router.replace('/login') }`. Use a `useRef` mirroring `state.token` so `getToken` reads the latest value (handlers register only once).
>    - Methods (POST to `/api/v1/Account/Login` | `Register` | `RefreshToken`, then `dispatch SET_SESSION` + write four `storage.set` keys): `login(email, password)`, `register(email, password, firstName, lastName)`, `refresh(): Promise<boolean>`, `logout()` (dispatch CLEAR + remove four keys).
>    - Context value: `{ isLoggedIn: state.token !== '', firstName, lastName, hydrated, login, register, refresh, logout, getToken }`.
>    - Export `useAuth()` hook (with null check).
>    - Persistence keys reused verbatim from Vue: `jwt_token`, `jwt_refresh`, `firstName`, `lastName`.
> 
> 5. **`src/app/(app)/layout.tsx`** (`'use client'`) — Replace stub. Wrap children in `<TodoProvider>` + `<CategoryProvider>` + `<PriorityProvider>` (so they only mount for authenticated users, fetching after token is available). Use `useAuth()` + `useRouter()` + `usePathname()`; in `useEffect` redirect to `/login?redirect=<encoded path>` if `hydrated && !isLoggedIn`. Render `null` while `!hydrated` or `!isLoggedIn` (no flicker). Middleware would not work — JWT is in localStorage.
> 
> 6. **`src/components/AppHeader.tsx`** (`'use client'`) — Port `../vue-to-do/src/components/AppHeader.vue`:
>    - Fixed-top Bootstrap navbar with `.app-navbar` class, brand "To-Do" → `/`.
>    - If `isLoggedIn`: nav links `Tasks` (`/tasks`), `Categories` (`/categories`), `Priorities` (`/priorities`), `About` (`/about`); right side shows `firstName lastName` + Logout button. Use `usePathname()` to add `active` class to the current link (replaces Vue's `router-link-active`).
>    - If not logged in: Login + Register buttons.
>    - Logout: `logout()` then `router.push('/login')`.
>    - While `!hydrated` return `null` (avoids the brief Login/Register flash before localStorage is read).
> 
> 7. **Auth pages** (all `'use client'`):
>    - **`src/app/(auth)/layout.tsx`** *(new)* — If `isLoggedIn && hydrated`, redirect to `/tasks` (mirrors Vue guard). Otherwise wrap children in `<div className="auth-container">` for centered card layout.
>    - **`src/app/(auth)/login/page.tsx`** — Port `../vue-to-do/src/views/LoginView.vue`. Email + password controlled inputs, error alert, loading state, on submit: `login()` → read `?redirect=` via `useSearchParams()` → `router.push(redirect ?? '/tasks')`. Wrap the page in `<Suspense>` for `useSearchParams` (Next 15 requirement). Bottom link to `/register`.
>    - **`src/app/(auth)/register/page.tsx`** — Port `../vue-to-do/src/views/RegisterView.vue`. Email, password, confirm password, firstName, lastName. Client-side password-match validation. On success → `router.push('/tasks')`.
> 
> 8. **CRUD contexts** (each `'use client'`, `useReducer`-based, exporting a `useTodo()` / `useCategory()` / `usePriority()` hook):
>    - **`src/context/TodoContext.tsx`** — Port `../vue-to-do/src/stores/todo-store.ts`. State `{ tasks: TodoTask[], loading, error }`. Actions: `SET_TASKS`, `ADD_TASK`, `UPDATE_TASK`, `REMOVE_TASK`, `SET_LOADING`, `SET_ERROR`. Methods: `fetchTasks`, `addTask`, `updateTask(id, task)`, `deleteTask(id)`. Add `TodoTaskRequest` to `src/types/index.ts` mirroring the Vue project's shape.
>    - **`src/context/CategoryContext.tsx`** — Port `category-store.ts`. `fetchCategories`, `addCategory`, `deleteCategory`.
>    - **`src/context/PriorityContext.tsx`** — Port `priority-store.ts`. `fetchPriorities`, `addPriority`, `deletePriority`.
> 
> 9. **Tasks page + components** — Port `../vue-to-do/src/views/MainView.vue` task-related sections (lines 192-385):
>    - **`src/components/TaskList.tsx`** — Renders one task array. Props `{ tasks, variant: 'active'|'done'|'archived', onMarkDone, onUndoDone, onArchive, onUnarchive, onDelete, getCategoryName, getPriorityName }`. Renders `.task-item` rows with `.completed`/`.archived` modifier classes, badge-meta date with overdue red, badge-category, badge-priority, per-variant action buttons.
>    - **`src/components/TaskForm.tsx`** — Controlled inputs for taskName, dueDt, todoCategoryId, todoPriorityId. Reads categories + priorities from contexts to populate selects. On submit: `taskSort: tasks.length`, `createdDt: new Date().toISOString()`, `dueDt: ISO or null`, `isCompleted: false`, `isArchived: false` → `addTask(request)`.
>    - **`src/app/(app)/tasks/page.tsx`** — `'use client'`. `useEffect` on mount: `Promise.all([fetchTasks(), fetchCategories(), fetchPriorities()])`. Page header "My Tasks" + "{done} / {done+active} completed" subtitle. 3-tab nav (Active / Done / Archived) with count badges (Categories/Priorities are now their own routes per ARCHITECTURE). Active tab: `<TaskList variant="active">` + `<TaskForm>`. Done tab: `<TaskList variant="done">`. Archived tab: `<TaskList variant="archived">`. Helpers: `formatDate(dt)` using `toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })`, `isOverdue(dueDt, isCompleted)`, `buildTaskRequest(task, overrides)`, `getCategoryName(id)`, `getPriorityName(id)` — extract to `src/lib/format.ts` if reused outside the page.
> 
> 10. **Categories + Priorities pages**:
>     - **`src/components/CategoryForm.tsx`** — Controlled form with categoryName + tag, calls `addCategory({ categoryName, categorySort: categories.length, tag: tag.trim() || null })`.
>     - **`src/components/PriorityForm.tsx`** — Controlled form with priorityName, calls `addPriority({ priorityName, prioritySort: priorities.length })`.
>     - **`src/app/(app)/categories/page.tsx`** — Port the Categories tab of MainView. Table (Name, Tag badge, Delete) + `<CategoryForm>`. Empty state row when zero categories.
>     - **`src/app/(app)/priorities/page.tsx`** — Port the Priorities tab of MainView. Table (priority badge, Delete) + `<PriorityForm>`.
> 
> 11. **About + 404 + favicon**:
>     - **`src/app/(app)/about/page.tsx`** — Port `../vue-to-do/src/views/AboutView.vue`, but say "Next.js 15 + React 19 + TypeScript" instead of "Vue 3".
>     - **`src/app/not-found.tsx`** — Port `../vue-to-do/src/views/NotFoundView.vue`: centered 404 with link back to `/tasks`.
>     - **`public/favicon.ico`** — Copy `../vue-to-do/public/favicon.ico` verbatim. Delete the boilerplate `next.svg` / `vercel.svg` / `file.svg` / `globe.svg` / `window.svg` from `public/`.
>     - Verify `src/app/layout.tsx` metadata description reads "Next.js to-do app for the TalTech backend." (already correct per scaffold).
> 
> ### Verification
> 
> Run from `/Users/grex/code/TalTech/js_cweb/grvare-js/react-to-do`:
> 
> 1. `npm run build` — must compile with 0 TypeScript errors. Confirms imports / types / Suspense boundaries.
> 2. `npm run lint` — should be clean.
> 3. `npm run dev`, open `http://localhost:3000`:
>    - Unauthenticated `/` → redirect `/tasks` → guard redirects `/login?redirect=%2Ftasks`. Header shows Login + Register only.
>    - Register a new user → JWT lands in localStorage → header switches to authenticated state → land on `/tasks`.
>    - Add a task with category + priority + future due date. Mark Done → moves to Done tab. Archive → Archived. Restore → Active. Delete → gone.
>    - Add overdue task (past due) → "overdue" badge in red.
>    - Categories page: add, see in selects on Tasks, delete.
>    - Priorities page: add, see in selects, delete.
>    - Logout → header reverts; navigation to `/tasks` redirects to login.
>    - **Refresh-token flow:** DevTools → Application → set `jwt_token` to garbage but leave `jwt_refresh` valid → reload `/tasks`. First API call 401s, refresh kicks in, request retries, page renders. Confirm only one `/RefreshToken` call when multiple list fetches run in parallel.
>    - **Visuals:** dark charcoal bg, yellow accents, fixed navbar with yellow border-bottom, task items hover yellow border, badges styled, forms have yellow focus ring.
> 
> ### Out of scope (do not do)
> 
> - `.gitlab-ci.yml` for the react-to-do subproject. Defer until the user asks to deploy.
> - Updating root `README.md` with the deployed proxy URL — defer until after deploy.
> - Tests. Vue version has none and the assignment doesn't require them.
