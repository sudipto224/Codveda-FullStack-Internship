const API_BASE = import.meta.env.VITE_API_BASE || "/api";

const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "API request failed");
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
};

export const api = {
  // Categories
  getCategories: () => fetch(`${API_BASE}/categories`).then(handleResponse),

  createCategory: (category) =>
    fetch(`${API_BASE}/categories`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(category),
    }).then(handleResponse),

  // Products
  getProducts: (params = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.append("page", params.page);
    if (params.limit) query.append("limit", params.limit);
    if (params.search) query.append("search", params.search);
    if (params.categoryId) query.append("categoryId", params.categoryId);
    return fetch(`${API_BASE}/products?${query}`).then(handleResponse);
  },

  getProduct: (id) => fetch(`${API_BASE}/products/${id}`).then(handleResponse),

  createProduct: (product) =>
    fetch(`${API_BASE}/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    }).then(handleResponse),

  updateProduct: (id, product) =>
    fetch(`${API_BASE}/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(product),
    }).then(handleResponse),

  deleteProduct: (id) =>
    fetch(`${API_BASE}/products/${id}`, {
      method: "DELETE",
    }).then(handleResponse),
};
