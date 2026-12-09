import { useState, useEffect } from "react";
import { useProducts } from "../hooks/useProducts";
import { useCategories } from "../hooks/useCategories";
import ProductForm from "./ProductForm";
import CategoryForm from "./CategoryForm";
import CategoryFilter from "./CategoryFilter";
import SearchBar from "./SearchBar";
import ProductTable from "./ProductTable";
import Pagination from "./Pagination";
import LoadingState from "./LoadingState";
import EmptyState from "./EmptyState";

export default function Dashboard({ onShowToast }) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [page, setPage] = useState(1);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  const {
    products,
    pagination,
    loading,
    error,
    refetch: fetchProducts,
  } = useProducts({ page, limit: 10, search, categoryId: categoryFilter });

  const { categories, loading: catsLoading, createCategory } = useCategories();

  useEffect(() => {
    if (error) {
      onShowToast(error, "error");
    }
  }, [error, onShowToast]);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleCategoryChange = (id) => {
    setCategoryFilter(id);
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handleProductSuccess = () => {
    onShowToast("Product saved successfully!", "success");
    fetchProducts({ page, limit: 10, search, categoryId: categoryFilter });
  };

  const handleCategorySuccess = () => {
    onShowToast("Category created successfully!", "success");
    setShowCategoryForm(false);
  };

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="dashboard">
      <div className="section-header">
        <div>
          <h2>Products</h2>
          <p>Manage your product catalog</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
            + Add Product
          </button>
          <button className="btn btn-info" onClick={() => setShowCategoryForm(true)}>
            + Add Category
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="card">
          <ProductForm onSuccess={handleProductSuccess} categoryId={categoryFilter} />
          <button
            className="btn btn-secondary mt-3"
            onClick={() => setShowAddForm(false)}
          >
            Cancel
          </button>
        </div>
      )}

      {showCategoryForm && (
        <div className="card">
          <CategoryForm onSuccess={handleCategorySuccess} />
          <button
            className="btn btn-secondary mt-3"
            onClick={() => setShowCategoryForm(false)}
          >
            Cancel
          </button>
        </div>
      )}

      <div className="filters-row">
        <SearchBar search={search} onChange={handleSearch} />
        <CategoryFilter
          categories={catsLoading ? [] : categories}
          categoryId={categoryFilter}
          onChange={handleCategoryChange}
        />
      </div>

      <div className="card">
        <div className="section-header">
          <h3>Product List</h3>
          <span className="badge badge-info">{products.length} product{products.length !== 1 ? "s" : ""}</span>
        </div>

        {products.length === 0 && (
          <EmptyState
            message={error || "No products found."}
            actionLabel="Add a product"
            onAction={() => setShowAddForm(true)}
          />
        )}

        {products.length > 0 && (
          <ProductTable products={products} onRefresh={() => fetchProducts({ page, limit: 10, search, categoryId: categoryFilter })} />
        )}

        {products.length > 0 && (
          <Pagination page={pagination.page} totalPages={pagination.totalPages} onChange={handlePageChange} />
        )}
      </div>
    </div>
  );
}
