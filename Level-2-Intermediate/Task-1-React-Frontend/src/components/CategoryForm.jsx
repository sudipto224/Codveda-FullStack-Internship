import { useState } from "react";
import { api } from "../services/api";

export default function CategoryForm({ onSuccess }) {
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = {};
    if (!form.name.trim()) e2.name = "Category name is required";
    setErrors(e2);
    if (Object.keys(e2).length > 0) return;

    setLoading(true);
    try {
      await api.createCategory({ name: form.name.trim(), description: form.description.trim() || null });
      onSuccess();
      setForm({ name: "", description: "" });
      setErrors({});
    } catch (err) {
      setErrors(err.data?.errors || { general: err.message || "Failed to create category" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <h3 className="mb-4">Create Category</h3>

      <div className="form-group">
        <label>Category Name</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Enter category name"
        />
        {errors.name && <span className="error-text">{errors.name}</span>}
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={3}
          placeholder="Enter description"
        />
        {errors.general && <span className="error-text">{errors.general}</span>}
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "Adding..." : "Create Category"}
      </button>
    </form>
  );
}
