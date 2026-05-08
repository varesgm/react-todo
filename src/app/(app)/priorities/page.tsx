"use client";

import { useEffect, useState } from "react";
import { PriorityForm } from "@/components/PriorityForm";
import { usePriority } from "@/context/PriorityContext";

export default function PrioritiesPage() {
  const { deletePriority, error, fetchPriorities, priorities } = usePriority();
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    void fetchPriorities();
  }, [fetchPriorities]);

  const removePriority = async (id: string) => {
    setActionError("");
    try {
      await deletePriority(id);
    } catch {
      setActionError("Failed to delete priority.");
    }
  };

  const pageError = actionError || error;

  return (
    <div className="main-view">
      <div className="page-header mb-4">
        <h1 className="page-title mb-0">Priorities</h1>
        <p className="page-subtitle mb-0">Rank work by urgency</p>
      </div>

      {pageError ? <div className="alert alert-danger mb-3 py-2">{pageError}</div> : null}

      <div className="table-responsive mb-4">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>Name</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {priorities.map((priority) => (
              <tr key={priority.id}>
                <td>
                  <span className="badge-priority">{priority.priorityName}</span>
                </td>
                <td className="text-end">
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => removePriority(priority.id)}
                    type="button"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {priorities.length === 0 ? (
              <tr>
                <td className="text-center py-4" colSpan={2}>
                  <div className="empty-state">No priorities yet.</div>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <PriorityForm />
    </div>
  );
}
