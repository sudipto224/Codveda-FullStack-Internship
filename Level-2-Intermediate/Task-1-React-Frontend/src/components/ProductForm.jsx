import { useState } from "react";
import { api } from "../services/api";

export default function ProductForm({ onSuccess, categoryId }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    categoryId: categoryId || "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Product name is required";
    const price = parseFloat(form.price);
    if (!form.price || !isFinite(price) || price <= 0) e.price = "Price must be positive";
    const stock = parseInt(form.stock, 10);
    if (!Number.isInteger(stock) || stock < 0) e.stock = "Stock must be a non-negative integer";
    if (!form.categoryId) e.categoryId = "Category is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await api.createProduct({
        name: form.name.trim(),
        description: form.description.trim() || null,
        price: parseFloat(form.price),
        stock: parseInt(form.stock, 10),
        categoryId: parseInt(form.categoryId, 10),
      });
      onSuccess();
      setForm({ name: "", description: "", price: "", stock: "", categoryId: categoryId || "" });
      setErrors({});
    } catch (err) {
      setErrors(err.data?.errors || { general: err.message || "Failed to create product" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <h3 className="mb-4">Add New Product</h3>

      <div className="form-group">
        <label>Product Name</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Enter product name"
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
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Price ($)</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="0.00"
          />
          {errors.price && <span className="error-text">{errors.price}</span>}
        </div>
        <div className="form-group">
          <label>Stock</label>
          <input
            type="number"
            min="0"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            placeholder="0"
          />
          {errors.stock && <span className="error-text">{errors.stock}</span>}
        </div>
      </div>

      <div className="form-group">
        <label>Category</label>
        <select
          value={form.categoryId}
          onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
        >
          <option value="">Select a category</option>
        </select>
        {errors.categoryId && <span className="error-text">{errors.categoryId}</span>}
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "Adding..." : "Add Product"}
      </button>
    </form>
  );
}
