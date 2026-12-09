import { useState, useEffect } from "react";
import { productAPI, categoryAPI } from "../services/api";
import EmptyState from "../components/EmptyState";

export default function UserProducts({ onShowToast }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, [page, search, categoryFilter]);

  const loadCategories = async () => {
    try {
      const res = await categoryAPI.getAll();
      setCategories(res.data.categories || []);
    } catch (err) {
      onShowToast("Failed to load categories", "error");
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAll({ page, limit, search, categoryId: categoryFilter || undefined });
      setProducts(res.data.products || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      onShowToast("Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="page">
      <div className="dash-header">
        <div className="dash-title">
          <h1>Available Products</h1>
          <p>Browse and search products.</p>
        </div>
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
                <tr><th>#</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th></tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.name}</td>
                    <td>{p.category ? p.category.name : "-"}</td>
                    <td>${Number(p.price || 0).toFixed(2)}</td>
                    <td>{p.stock}</td>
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
    </div>
  );
}
