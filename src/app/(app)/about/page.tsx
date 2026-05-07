import Link from "next/link";

export default function AboutPage() {
  return (
    <>
      <div className="page-header">
        <h1 className="page-title">About</h1>
        <p className="page-subtitle">
          TodoReact - Next.js 15 + React 19 + TypeScript task manager
        </p>
      </div>
      <div className="card">
        <div className="card-body" style={{ lineHeight: 1.8 }}>
          <p>
            Built with{" "}
            <strong style={{ color: "var(--primary)" }}>
              Next.js 15 + React 19 + TypeScript
            </strong>
            , Context reducers, and Bootstrap 5.
          </p>
          <p>
            Authenticates against{" "}
            <Link
              className="auth-link"
              href="https://taltech.akaver.com"
              target="_blank"
            >
              taltech.akaver.com
            </Link>{" "}
            using JWT with automatic token refresh.
          </p>
          <ul style={{ color: "var(--text-muted)" }}>
            <li>Manage tasks with due dates, categories, and priorities</li>
            <li>Archive completed work to keep your list clean</li>
            <li>Tokens are stored locally and refreshed automatically</li>
          </ul>
        </div>
      </div>
    </>
  );
}
