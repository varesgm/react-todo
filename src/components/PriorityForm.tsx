"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { usePriority } from "@/context/PriorityContext";

export function PriorityForm() {
  const { addPriority, priorities } = usePriority();
  const [priorityName, setPriorityName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!priorityName.trim()) return;

    setError("");
    setLoading(true);
    try {
      await addPriority({
        priorityName: priorityName.trim(),
        prioritySort: priorities.length,
      });
      setPriorityName("");
    } catch {
      setError("Failed to add priority.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">Add Priority</div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="col-12 col-md-6">
            <label className="form-label" htmlFor="priorityName">
              Priority Name *
            </label>
            <input
              className="form-control"
              id="priorityName"
              onChange={(event) => setPriorityName(event.target.value)}
              placeholder="e.g. High"
              required
              type="text"
              value={priorityName}
            />
          </div>
          {error ? <div className="alert alert-danger mt-3 py-2">{error}</div> : null}
          <button className="btn btn-primary mt-3" disabled={loading} type="submit">
            {loading ? "Adding..." : "+ Add Priority"}
          </button>
        </form>
      </div>
    </div>
  );
}
