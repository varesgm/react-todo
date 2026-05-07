"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { useCategory } from "@/context/CategoryContext";
import { usePriority } from "@/context/PriorityContext";
import { useTodo } from "@/context/TodoContext";
import { dateInputToIso } from "@/lib/tasks";
import type { TodoTaskRequest } from "@/types";

export function TaskForm() {
  const { categories } = useCategory();
  const { priorities } = usePriority();
  const { addTask, tasks } = useTodo();
  const [taskName, setTaskName] = useState("");
  const [dueDt, setDueDt] = useState("");
  const [todoCategoryId, setTodoCategoryId] = useState("");
  const [todoPriorityId, setTodoPriorityId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!taskName.trim()) return;

    setError("");
    setLoading(true);
    try {
      const request: TodoTaskRequest = {
        taskName: taskName.trim(),
        taskSort: tasks.length,
        createdDt: new Date().toISOString(),
        dueDt: dateInputToIso(dueDt),
        isCompleted: false,
        isArchived: false,
        todoCategoryId: todoCategoryId || null,
        todoPriorityId: todoPriorityId || null,
      };
      await addTask(request);
      setTaskName("");
      setDueDt("");
      setTodoCategoryId("");
      setTodoPriorityId("");
    } catch {
      setError("Failed to add task.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">Add Task</div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label" htmlFor="taskName">
                Task Name *
              </label>
              <input
                className="form-control"
                id="taskName"
                onChange={(event) => setTaskName(event.target.value)}
                placeholder="What needs to be done?"
                required
                type="text"
                value={taskName}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label" htmlFor="dueDt">
                Due Date
              </label>
              <input
                className="form-control"
                id="dueDt"
                onChange={(event) => setDueDt(event.target.value)}
                type="date"
                value={dueDt}
              />
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label" htmlFor="todoCategoryId">
                Category
              </label>
              <select
                className="form-select"
                id="todoCategoryId"
                onChange={(event) => setTodoCategoryId(event.target.value)}
                value={todoCategoryId}
              >
                <option value="">- None -</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.categoryName}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 col-md-6">
              <label className="form-label" htmlFor="todoPriorityId">
                Priority
              </label>
              <select
                className="form-select"
                id="todoPriorityId"
                onChange={(event) => setTodoPriorityId(event.target.value)}
                value={todoPriorityId}
              >
                <option value="">- None -</option>
                {priorities.map((priority) => (
                  <option key={priority.id} value={priority.id}>
                    {priority.priorityName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {error ? <div className="alert alert-danger mt-3 py-2">{error}</div> : null}
          <button className="btn btn-primary mt-3" disabled={loading} type="submit">
            {loading ? "Adding..." : "+ Add Task"}
          </button>
        </form>
      </div>
    </div>
  );
}
