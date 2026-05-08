"use client";

import { useEffect, useState } from "react";
import { CategoryForm } from "@/components/CategoryForm";
import { useCategory } from "@/context/CategoryContext";

export default function CategoriesPage() {
  const { categories, deleteCategory, error, fetchCategories } = useCategory();
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const removeCategory = async (id: string) => {
    setActionError("");
    try {
      await deleteCategory(id);
    } catch {
      setActionError("Failed to delete category.");
    }
  };

  const pageError = actionError || error;

  return (
    <div className="main-view">
      <div className="page-header mb-4">
        <h1 className="page-title mb-0">Categories</h1>
        <p className="page-subtitle mb-0">Group tasks by context or topic</p>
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
            {categories.map((category) => (
              <tr key={category.id}>
                <td>{category.categoryName}</td>
                <td className="text-end">
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => removeCategory(category.id)}
                    type="button"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {categories.length === 0 ? (
              <tr>
                <td className="text-center py-4" colSpan={2}>
                  <div className="empty-state">No categories yet.</div>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      <CategoryForm />
    </div>
  );
}
