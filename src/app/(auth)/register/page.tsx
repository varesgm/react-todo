"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await register(email, password, firstName, lastName);
      router.push("/tasks");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h2 className="auth-title">Create Account</h2>
      <p className="auth-subtitle">Start managing your tasks today.</p>
      <form onSubmit={handleSubmit}>
        <div className="row g-3 mb-3">
          <div className="col-6">
            <label className="form-label" htmlFor="firstName">
              First Name
            </label>
            <input
              className="form-control"
              id="firstName"
              onChange={(event) => setFirstName(event.target.value)}
              placeholder="John"
              required
              type="text"
              value={firstName}
            />
          </div>
          <div className="col-6">
            <label className="form-label" htmlFor="lastName">
              Last Name
            </label>
            <input
              className="form-control"
              id="lastName"
              onChange={(event) => setLastName(event.target.value)}
              placeholder="Doe"
              required
              type="text"
              value={lastName}
            />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">
            Email
          </label>
          <input
            className="form-control"
            id="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            type="email"
            value={email}
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="password">
            Password
          </label>
          <input
            className="form-control"
            id="password"
            minLength={6}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="********"
            required
            type="password"
            value={password}
          />
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="confirmPassword">
            Confirm Password
          </label>
          <input
            className="form-control"
            id="confirmPassword"
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="********"
            required
            type="password"
            value={confirmPassword}
          />
        </div>
        {error ? <div className="alert alert-danger py-2 mb-3">{error}</div> : null}
        <button className="btn btn-primary w-100" disabled={loading} type="submit">
          {loading ? "Creating account..." : "Register"}
        </button>
        <p
          className="text-center mt-3 mb-0"
          style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}
        >
          Already have an account?{" "}
          <Link className="auth-link" href="/login">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
