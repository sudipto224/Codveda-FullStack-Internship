import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Refresh-token interceptor: when an access token (HTTP-only cookie) expires,
// transparently obtain a new one via /auth/refresh and retry the request.
// The refresh_token cookie is sent automatically by the browser (withCredentials).
let isRefreshing = false;
let refreshPromise = null;

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;

    if (
      err.response &&
      err.response.status === 401 &&
      !originalRequest._retry &&
      originalRequest.url !== "/auth/refresh"
    ) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return refreshPromise.then(() => api(originalRequest)).catch((refreshErr) => Promise.reject(refreshErr));
      }

      isRefreshing = true;
      try {
        refreshPromise = api.post("/auth/refresh");
        await refreshPromise;
        isRefreshing = false;
        return api(originalRequest);
      } catch (refreshErr) {
        isRefreshing = false;
        refreshPromise = null;
        // Refresh failed (refresh token missing/expired): surface a 401 so the
        // caller (e.g. AuthContext.loadUser) can log the user out safely.
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(err);
  }
);

export default api;

export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
  refresh: () => api.post("/auth/refresh"),
};

export const productAPI = {
  getAll: (params) => api.get("/products", { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post("/products", data),
  update: (id, data) => api.put(`/products/${id}`, data),
  remove: (id) => api.delete(`/products/${id}`),
};

export const categoryAPI = {
  getAll: () => api.get("/categories"),
  create: (data) => api.post("/categories", data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const userAPI = {
  getAll: () => api.get("/users"),
};

export const notificationAPI = {
  getAll: (params) => api.get("/notifications", { params }),
  getStats: () => api.get("/notifications/stats"),
  create: (data) => api.post("/notifications", data),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch("/notifications/read-all"),
};

export const healthAPI = {
  get: () => api.get("/health"),
};
