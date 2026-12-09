import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authAPI } from "../services/api";
import { initSocket, disconnectSocket } from "../services/socketService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      const res = await authAPI.me();
      setUser(res.data.user || res.data);
      initSocket();
    } catch (err) {
      setUser(null);
      disconnectSocket();
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (data) => {
    const res = await authAPI.login(data);
    setUser(res.data.user);
    initSocket();
    return res;
  };

  const register = async (data) => {
    return await authAPI.register(data);
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      // ignore logout errors
    }
    setUser(null);
    disconnectSocket();
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isAdmin: user && user.role === "admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
