import { useState, useEffect } from "react";
import { notificationAPI, userAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import NotificationPopup from "../components/NotificationPopup";
import EmptyState from "../components/EmptyState";

export default function AdminNotifications({ onShowToast }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ userId: "", title: "", message: "", type: "info" });
  const [users, setUsers] = useState([]);
  const [popup, setPopup] = useState(null);

  useEffect(() => {
    loadUsers();
    loadNotifications();
  }, []);

    const loadUsers = async () => {
      try {
        const res = await userAPI.getAll();
        setUsers(res.data.users || []);
      } catch (err) {
        onShowToast("Failed to load users", "error");
      }
    };

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await notificationAPI.getAll();
      setNotifications(res.data.notifications || []);
    } catch (err) {
      onShowToast("Failed to load notifications", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await notificationAPI.create({ ...form, userId: Number(form.userId) });
      onShowToast("Notification sent and delivered in real time", "success");
      setOpen(false);
      setForm({ userId: "", title: "", message: "", type: "info" });
      loadNotifications();
    } catch (err) {
      onShowToast(err.response?.data?.message || "Send failed", "error");
    } finally {
      setSending(false);
    }
  };

  const handlePopup = (n) => { setPopup(n); };
  const handleClosePopup = () => { setPopup(null); };
  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications(notifications.map((n) => n.id === id ? { ...n, isRead: true } : n));
      setPopup(null);
      onShowToast("Marked as read", "success");
    } catch (err) {
      onShowToast("Failed to mark read", "error");
    }
  };

  return (
    <div className="page">
      <div className="dash-header">
        <div className="dash-title">
          <h1>Send Notification</h1>
          <p>Send real-time notifications to individual users.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>Send Notification</button>
      </div>

      {loading ? (
        <div className="loading-container" style={{ marginTop: 2 }}><div className="loading-spinner" /></div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>To User</th><th>Title</th><th>Message</th><th>Type</th><th>Status</th></tr>
              </thead>
              <tbody>
                {notifications.slice(0, 20).map((n) => (
                  <tr key={n.id} className={!n.isRead ? "unread" : ""}>
                    <td>{n.id}</td>
                    <td>{n.user ? n.user.name : "User #" + n.userId}</td>
                    <td>{n.title}</td>
                    <td>{n.message}</td>
                    <td><span className={`badge ${n.type}`}>{n.type}</span></td>
                    <td><span className={`badge ${n.isRead ? "badge-success" : "badge-info"}`}>{n.isRead ? "Read" : "Unread"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="modal-overlay" onClick={() => setOpen(false)} style={{ display: open ? "flex" : "none" }}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <h3>Send Notification</h3>
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label">Select User</label>
              <select className="form-control" name="userId" value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} required>
                <option value="">Select a registered user</option>
                {users.map((u) => ( <option key={u.id} value={u.id}>{u.name} ({u.email})</option> ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-control" name="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea className="form-control" name="message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows="3" required />
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-control" name="type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-outline" type="button" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn btn-primary" type="submit" disabled={sending}>{sending ? "Sending..." : "Send"}</button>
            </div>
          </form>
        </div>
      </div>

      {popup && (
        <NotificationPopup notification={popup} onClose={handleClosePopup} onMarkRead={() => handleMarkRead(popup.id)} />
      )}
    </div>
  );
}
