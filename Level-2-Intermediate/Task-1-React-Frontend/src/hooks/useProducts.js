import { useState, useEffect, useCallback } from "react";
import { api } from "../services/api";

export function useProducts(initialParams = {}) {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async (params) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getProducts(params);
      setProducts(data.data || []);
      setPagination({
        page: data.page || 1,
        limit: data.limit || 10,
        total: data.total || 0,
        totalPages: data.totalPages || 0,
      });
    } catch (err) {
      setError(err.message || "Failed to load products");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(initialParams);
  }, [fetchProducts, initialParams.page, initialParams.limit, initialParams.search, initialParams.categoryId]);

  const refetch = useCallback((params) => {
    return fetchProducts(params);
  }, [fetchProducts]);

  return { products, pagination, loading, error, refetch, setPagination };
}

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getCategories();
      setCategories(data.data || []);
    } catch (err) {
      setError(err.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const createCategory = async (categoryData) => {
    try {
      const data = await api.createCategory(categoryData);
      setCategories((prev) => [...prev, data.data]);
      return { success: true, data: data.data };
    } catch (err) {
      return { success: false, error: err.message || "Failed to create category" };
    }
  };

  return { categories, loading, error, refetch: fetchCategories, createCategory };
}
