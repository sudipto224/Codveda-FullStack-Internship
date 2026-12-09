import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import AdminProducts from "./pages/AdminProducts";
import AdminCategories from "./pages/AdminCategories";
import AdminUsers from "./pages/AdminUsers";
import AdminNotifications from "./pages/AdminNotifications";
import UserDashboard from "./pages/UserDashboard";
import UserProducts from "./pages/UserProducts";
import UserNotifications from "./pages/UserNotifications";
import NotFound from "./pages/NotFound";
import ToastMessage from "./components/ToastMessage";

function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/user" replace />;
  return children;
}

function UserRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin" replace />;
  return children;
}

function App() {
  const { user, loading, isAuthenticated, isAdmin } = useAuth();
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const dashboardPath = isAdmin ? "/admin" : "/user";

  if (loading) {
    return (
      <div className="app" style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="loading-spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login onShowToast={showToast} />} />
        <Route path="/register" element={<Register onShowToast={showToast} />} />
        <Route path="/admin" element={<Navigate to="/login" replace />} />
        <Route path="/user" element={<Navigate to="/login" replace />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    );
  }

  return (
    <div className="app">
      <Layout user={user} onShowToast={showToast} />
      <Routes>
        <Route path="/login" element={<Navigate to={dashboardPath} replace />} />
        <Route path="/register" element={<Navigate to={dashboardPath} replace />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard onShowToast={showToast} /></AdminRoute>}>
          <Route index element={<AdminProducts onShowToast={showToast} />} />
          <Route path="products" element={<AdminProducts onShowToast={showToast} />} />
          <Route path="categories" element={<AdminCategories onShowToast={showToast} />} />
          <Route path="users" element={<AdminUsers onShowToast={showToast} />} />
          <Route path="notifications" element={<AdminNotifications onShowToast={showToast} />} />
        </Route>
        <Route path="/user" element={<UserRoute><UserDashboard onShowToast={showToast} /></UserRoute>}>
          <Route index element={<UserProducts onShowToast={showToast} />} />
          <Route path="products" element={<UserProducts onShowToast={showToast} />} />
          <Route path="notifications" element={<UserNotifications onShowToast={showToast} />} />
        </Route>
        <Route path="/" element={<Navigate to={dashboardPath} replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      {toast && <ToastMessage message={toast.message} type={toast.type} />}
    </div>
  );
}

export default App;
