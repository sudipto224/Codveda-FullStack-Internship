import { useState, useEffect, useCallback } from "react";
import { api } from "../services/api";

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
