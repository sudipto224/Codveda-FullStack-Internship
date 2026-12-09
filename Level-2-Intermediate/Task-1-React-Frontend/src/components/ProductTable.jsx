import { useState } from "react";
import ProductRow from "./ProductRow";
import { api } from "../services/api";

export default function ProductTable({ products, onRefresh }) {
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleEdit = (product) => {
    setEditForm({
      id: product.id,
      name: product.name || "",
      description: product.description || "",
      price: product.price || "",
      stock: product.stock || "",
      categoryId: product.categoryId || "",
    });
    setEditingId(product.id);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await api.updateProduct(editingId, {
        name: editForm.name.trim(),
        description: editForm.description.trim() || null,
        price: parseFloat(editForm.price),
        stock: parseInt(editForm.stock, 10),
        categoryId: parseInt(editForm.categoryId, 10),
      });
      setEditingId(null);
      onRefresh();
    } catch (err) {
      alert(err.message || "Failed to update product");
    }
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setDeletingId(id);
    }
  };

  const confirmDelete = async () => {
    try {
      await api.deleteProduct(deletingId);
      setDeletingId(null);
      setConfirmDeleteId(null);
      onRefresh();
    } catch (err) {
      alert(err.message || "Failed to delete product");
      setDeletingId(null);
    }
  };

  return (
    <>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            editingId === product.id ? (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>
                  <input
                    autoFocus
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="form-input"
                  />
                </td>
                <td>
                  <input
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    className="form-input"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                    className="form-input"
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={editForm.stock}
                    onChange={(e) => setEditForm({ ...editForm, stock: e.target.value })}
                    className="form-input"
                  />
                </td>
                <td className="actions-cell">
                  <button className="btn btn-success btn-sm" onClick={handleSaveEdit}>Save</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                </td>
              </tr>
            ) : (
              <ProductRow
                key={product.id}
                product={product}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            )
          ))}
        </tbody>
      </table>

      {deletingId && (
        <div className="modal-overlay" onClick={(e) => e.stopPropagation()}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-body">
              <p>Are you sure you want to delete this product?</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeletingId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={confirmDelete} disabled={confirmDeleteId === deletingId}>
                {confirmDeleteId === deletingId ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
