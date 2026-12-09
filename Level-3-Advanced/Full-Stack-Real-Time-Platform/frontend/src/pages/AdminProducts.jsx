import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { productAPI, categoryAPI } from "../services/api";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";

export default function AdminProducts({ onShowToast }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", stock: "", categoryId: "" });
  const [confirmTarget, setConfirmTarget] = useState(null);

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, [page, search, categoryFilter]);

  const loadCategories = async () => {
    try {
      const res = await categoryAPI.getAll();
      setCategories(res.data.categories || []);
    } catch (err) {
      toast("Failed to load categories", "error");
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAll({ page, limit, search, categoryId: categoryFilter || undefined });
      setProducts(res.data.products || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      toast("Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editId) {
        await productAPI.update(editId, { ...form, price: Number(form.price), stock: Number(form.stock), categoryId: Number(form.categoryId) });
        toast("Product updated", "success");
      } else {
        await productAPI.create({ ...form, price: Number(form.price), stock: Number(form.stock), categoryId: Number(form.categoryId) });
        toast("Product created", "success");
      }
      setOpen(false);
      resetForm();
      loadProducts();
    } catch (err) {
      toast(err.response?.data?.message || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => setForm({ name: "", description: "", price: "", stock: "", categoryId: "" });
  const setEditIdNull = () => setEditId(null);

  const handleDelete = async () => {
    if (!confirmTarget) return;
    setDeletingId(confirmTarget);
    try {
      await productAPI.remove(confirmTarget);
      toast("Product deleted", "success");
      loadProducts();
    } catch (err) {
      toast("Delete failed", "error");
    } finally {
      setDeletingId(null);
      setConfirmTarget(null);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="page">
      <div className="dash-header">
        <div className="dash-title">
          <h1>Product Management</h1>
          <p>Create, edit, and manage products and inventory.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setOpen(true); setEditId(null); resetForm(); }}>Add Product</button>
      </div>

      <div className="controls">
        <div className="search-box">
          <input className="form-control" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search products..." />
        </div>
        <select className="form-control" value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} style={{ width: 200 }}>
          <option value="">All Categories</option>
          {categories.map((c) => ( <option key={c.id} value={c.id}>{c.name}</option> ))}
        </select>
      </div>

      {loading ? (
        <div className="loading-container" style={{ marginTop: 2 }}><div className="loading-spinner" /></div>
      ) : products.length === 0 ? (
        <EmptyState message="No products found." icon="📦" />
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.name}</td>
                    <td>{p.category ? p.category.name : "-"}</td>
                    <td>${Number(p.price || 0).toFixed(2)}</td>
                    <td>{p.stock}</td>
                    <td>
                      <button className="btn btn-outline btn-icon" onClick={() => { setEditId(p.id); setForm({ name: p.name, description: p.description || "", price: p.price || "", stock: p.stock || "", categoryId: p.categoryId || "" }); setOpen(true); }} title="Edit">✏️</button>
                      <button className="btn btn-outline btn-icon" onClick={() => { setConfirmTarget(p.id); }} title="Delete" style={{ color: "var(--danger)" }}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pagination">
            {[...Array(totalPages)].map((_, i) => (
              <button key={i} className={i + 1 === page ? "active" : ""} onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
          </div>
        </div>
      )}

      <div className="modal-overlay" onClick={() => setOpen(false)} style={{ display: open ? "flex" : "none" }}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <h3>{editId ? "Edit Product" : "Add Product"}</h3>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label">Product Name</label>
              <input className="form-control" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" name="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows="3" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Price</label>
                <input className="form-control" name="price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Stock</label>
                <input className="form-control" name="stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" name="categoryId" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required>
                  <option value="">Select category</option>
                  {categories.map((c) => ( <option key={c.id} value={c.id}>{c.name}</option> ))}
                </select>
              </div>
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
        title="Delete Product"
        message="Are you sure you want to delete this product?"
        onConfirm={handleDelete}
        onCancel={() => setConfirmTarget(null)}
        confirmLabel="Delete"
      />
    </div>
  );
}
