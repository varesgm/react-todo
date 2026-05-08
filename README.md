# React To-Do

Next.js 15 + React 19 task manager app built against the TalTech To-Do backend.

**Live app (against https://taltech.akaver.com/):** https://grvare-react-to-do.proxy.itcollege.ee/

**Live app (against https://grvare-express-js.proxy.itcollege.ee/):** https://grvare-react-express.proxy.itcollege.ee/

---

## Features

- Register and log in with email and password
- JWT authentication with refresh-token retry after `401 Unauthorized`
- Persistent login across page reloads via `localStorage`
- Create, complete, reopen, archive, restore, and delete tasks
- Assign due dates, categories, and priorities to tasks
- Manage categories and priorities on dedicated pages
- Overdue task highlighting
- Light/dark theme toggle stored locally
- Protected app routes with redirect back to the originally requested page

---

## Tech Stack

| | |
|---|---|
| Framework | Next.js 15 App Router |
| UI | React 19 |
| Language | TypeScript |
| State | React Context + `useReducer` |
| Styling | Bootstrap 5 + custom yellow/black theme |
| Backend | https://taltech.akaver.com by default, configurable with `NEXT_PUBLIC_API_BASE_URL` |
| Deploy | Docker container running `next start` |

---

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Install dependencies

```bash
npm install
```

### Configure environment

The app defaults to `https://taltech.akaver.com` if no environment variable is set.
To use another backend, copy `.env.example` or create a local env file:

```env
NEXT_PUBLIC_API_BASE_URL=https://your-api-host.example
```

`NEXT_PUBLIC_API_BASE_URL` is read by Next.js at build time for production builds.

### Run in development

```bash
npm run dev
```

Open http://localhost:3000.

### Build for production

```bash
npm run build
npm start
```

### Other scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Create a production build |
| `npm start` | Run the production server |
| `npm run lint` | Run ESLint |
| `npm run clean` | Remove `.next/` |

---

## Docker

The Dockerfile uses a multi-stage Node build: install dependencies, build the Next.js app, then run `next start` on port `3000`.

Build and run the Compose services:

```bash
docker compose up --build -d
```

The compose file defines two deployments:

| Service | Backend | Local URL |
|---|---|---|
| `web` | `https://taltech.akaver.com` | http://localhost:86 |
| `web-grvare` | `https://grvare-express-js.proxy.itcollege.ee` | http://localhost:90 |

To stop:

```bash
docker compose down
```

The VPS deployment uses GitLab CI from `main`:

```bash
docker compose -p react-to-do up --build --remove-orphans --detach
```

---

## Project Structure

```text
src/
├── app/
│   ├── (app)/             # Auth-required pages: tasks, categories, priorities, about
│   ├── (auth)/            # Public login/register pages
│   ├── layout.tsx         # Root layout with AuthProvider and AppHeader
│   ├── page.tsx           # Redirects / to /tasks
│   ├── not-found.tsx
│   ├── globals.css
│   └── theme.css          # Bootstrap theme overrides
├── components/
│   ├── AppHeader.tsx      # Navbar, user info, logout, theme toggle
│   ├── TaskForm.tsx
│   ├── TaskList.tsx
│   ├── CategoryForm.tsx
│   └── PriorityForm.tsx
├── context/
│   ├── AuthContext.tsx    # JWT login, register, refresh, logout
│   ├── TodoContext.tsx    # Task CRUD reducer/context
│   ├── CategoryContext.tsx
│   └── PriorityContext.tsx
├── lib/
│   ├── api.ts             # Fetch wrapper with auth header + refresh retry
│   ├── config.ts          # API base URL
│   ├── storage.ts         # SSR-safe localStorage helpers
│   ├── tasks.ts           # Date/task request helpers
│   └── theme.ts           # Theme storage key/helpers
└── types/
    └── index.ts           # TypeScript interfaces for API entities
```

---

## Routing

Next.js route groups keep public and protected screens separate:

| Route | Auth required | Description |
|---|---|---|
| `/` | No | Redirects to `/tasks` |
| `/login` | No | Login form |
| `/register` | No | Registration form |
| `/tasks` | Yes | Active / Done / Archived task tabs |
| `/categories` | Yes | Category management |
| `/priorities` | Yes | Priority management |
| `/about` | Yes | Project summary |

`src/app/(app)/layout.tsx` waits for auth hydration, redirects anonymous users to `/login?redirect=...`, and wraps protected pages with the task/category/priority providers.

---

## Security

Authentication is handled with a JWT and refresh token issued by the backend.

- The JWT is sent as a `Bearer` token on API requests
- The refresh token is used only when the API returns `401 Unauthorized`
- Tokens and user names are stored in `localStorage`
- `src/lib/api.ts` deduplicates simultaneous refresh attempts with one shared promise
- If refresh fails, the session is cleared and the user is sent back to `/login`

---

## Extra Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) explains implementation decisions in more detail
- [ai_prompts.md](ai_prompts.md) contains the AI prompt log used while building the project
