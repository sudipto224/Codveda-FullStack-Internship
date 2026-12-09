import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function UserDashboard({ onShowToast }) {
  const { user } = useAuth();

  return (
    <div className="page">
      <div className="dash-header">
        <div className="dash-title">
          <h1>User Dashboard</h1>
          <p>Welcome, {user.name}. Browse products and check your notifications.</p>
        </div>
      </div>
      <Outlet />
    </div>
  );
}
