import { useState, useEffect } from "react";
import { categoryAPI } from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";

export default function AdminCategories({ onShowToast }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [confirmTarget, setConfirmTarget] = useState(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await categoryAPI.getAll();
      setCategories(res.data.categories || []);
    } catch (err) {
      onShowToast("Failed to load categories", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await categoryAPI.update(editId, form);
        onShowToast("Category updated", "success");
      } else {
        await categoryAPI.create(form);
        onShowToast("Category created", "success");
      }
      setOpen(false);
      setForm({ name: "", description: "" });
      setEditId(null);
      loadCategories();
    } catch (err) {
      onShowToast(err.response?.data?.message || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setDeletingId(confirmTarget);
    try {
      await categoryAPI.remove(confirmTarget);
      onShowToast("Category deleted", "success");
      loadCategories();
    } catch (err) {
      onShowToast("Delete failed", "error");
    } finally {
      setDeletingId(null);
      setConfirmTarget(null);
    }
  };

  return (
    <div className="page">
      <div className="dash-header">
        <div className="dash-title">
          <h1>Category Management</h1>
          <p>Create and manage product categories.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setOpen(true); setEditId(null); setForm({ name: "", description: "" }); }}>Add Category</button>
      </div>

      {loading ? (
        <div className="loading-container" style={{ marginTop: 2 }}><div className="loading-spinner" /></div>
      ) : categories.length === 0 ? (
        <EmptyState message="No categories found." icon="🗂️" />
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>Name</th><th>Description</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>{c.name}</td>
                    <td>{c.description || "-"}</td>
                    <td>
                      <button className="btn btn-outline btn-icon" onClick={() => { setEditId(c.id); setForm({ name: c.name, description: c.description || "" }); setOpen(true); }} title="Edit">✏️</button>
                      <button className="btn btn-outline btn-icon" onClick={() => { setConfirmTarget(c.id); }} title="Delete" style={{ color: "var(--danger)" }}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="modal-overlay" onClick={() => setOpen(false)} style={{ display: open ? "flex" : "none" }}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <h3>{editId ? "Edit Category" : "Add Category"}</h3>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label">Category Name</label>
              <input className="form-control" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" name="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows="3" />
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" type="button" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={!!confirmTarget}
        title="Delete Category"
        message="Are you sure you want to delete this category? Products linked to it cannot be deleted automatically."
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        confirmLabel="Delete"
      />
    </div>
  );
}
