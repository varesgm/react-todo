import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="text-center" style={{ padding: "4rem 1rem" }}>
      <div style={{ fontSize: "5rem", lineHeight: 1 }}>404</div>
      <h2
        style={{
          color: "var(--primary)",
          fontWeight: 700,
          marginTop: "1rem",
        }}
      >
        Page Not Found
      </h2>
      <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>
        The page you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link className="btn btn-primary" href="/tasks">
        Back to Tasks
      </Link>
    </div>
  );
}
