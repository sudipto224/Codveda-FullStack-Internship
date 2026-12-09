import { useState, useEffect } from "react";
import { userAPI } from "../services/api";
import EmptyState from "../components/EmptyState";

export default function AdminUsers({ onShowToast }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await userAPI.getAll();
      setUsers(res.data.users || []);
    } catch (err) {
      onShowToast("Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="dash-header">
        <div className="dash-title">
          <h1>User Management</h1>
          <p>View registered users.</p>
        </div>
      </div>

      {loading ? (
        <div className="loading-container" style={{ marginTop: 2 }}><div className="loading-spinner" /></div>
      ) : users.length === 0 ? (
        <EmptyState message="No users found." icon="👥" />
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>Name</th><th>Email</th><th>Role</th></tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className={`badge ${u.role === "admin" ? "badge-danger" : "badge-info"}`}>{u.role}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
