import { useState, useEffect } from "react";
import { Outlet, useOutletContext } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboard({ onShowToast }) {
  const { user } = useAuth();
  const { onShowToast: toast } = useOutletContext() || { onShowToast };

  return (
    <div className="page">
      <div className="dash-header">
        <div className="dash-title">
          <h1>Admin Dashboard</h1>
          <p>Welcome back, {user.name}. Manage products, categories, users, and notifications.</p>
        </div>
      </div>
      <Outlet />
    </div>
  );
}
