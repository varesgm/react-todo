"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useCategory } from "@/context/CategoryContext";

export function CategoryForm() {
  const { addCategory, categories } = useCategory();
  const [categoryName, setCategoryName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!categoryName.trim()) return;

    setError("");
    setLoading(true);
    try {
      await addCategory({
        categoryName: categoryName.trim(),
        categorySort: categories.length,
      });
      setCategoryName("");
    } catch {
      setError("Failed to add category.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">Add Category</div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label" htmlFor="categoryName">
                Category Name *
              </label>
              <input
                className="form-control"
                id="categoryName"
                onChange={(event) => setCategoryName(event.target.value)}
                placeholder="e.g. Work"
                required
                type="text"
                value={categoryName}
              />
            </div>
          </div>
          {error ? <div className="alert alert-danger mt-3 py-2">{error}</div> : null}
          <button className="btn btn-primary mt-3" disabled={loading} type="submit">
            {loading ? "Adding..." : "+ Add Category"}
          </button>
        </form>
      </div>
    </div>
  );
}
