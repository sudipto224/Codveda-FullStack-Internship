import { useState, useEffect } from "react";
import { notificationAPI } from "../services/api";
import { initSocket, getSocket, disconnectSocket } from "../services/socketService";
import { useAuth } from "../context/AuthContext";
import NotificationPopup from "../components/NotificationPopup";
import EmptyState from "../components/EmptyState";

export default function UserNotifications({ onShowToast }) {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    initSocket();
    loadNotifications();

    const socket = getSocket();
    if (socket) {
      socket.on("notification", (notification) => {
        onShowToast(`New notification: ${notification.title}`, "info");
        setNotifications((prev) => [notification, ...prev]);
        setPopup(notification);
      });
      socket.on("connected", () => {
        console.log("Socket connected for user", user.id);
      });
    }

    return () => {
      if (socket) {
        socket.off("notification");
        socket.off("connected");
      }
    };
  }, [isAuthenticated, user, onShowToast]);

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
  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      setPopup(null);
      onShowToast("All notifications marked as read", "success");
    } catch (err) {
      onShowToast("Failed to mark all read", "error");
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="page">
      <div className="dash-header">
        <div className="dash-title">
          <h1>Notifications</h1>
          <p>View your real-time notification history.</p>
        </div>
        <button className="btn btn-outline" onClick={handleMarkAllRead} disabled={unreadCount === 0}>Mark All Read</button>
      </div>

        <div className="card" style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
        <span className={`badge ${unreadCount > 0 ? "badge-warning" : "badge-success"}`}>{unreadCount} Unread</span>
      </div>

      {loading ? (
        <div className="loading-container" style={{ marginTop: 2 }}><div className="loading-spinner" /></div>
      ) : notifications.length === 0 ? (
        <EmptyState message="No notifications yet." icon="🔔" />
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>Title</th><th>Message</th><th>Type</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {notifications.map((n) => (
                  <tr key={n.id} className={!n.isRead ? "unread" : ""}>
                    <td>{n.id}</td>
                    <td>{n.title}</td>
                    <td>{n.message}</td>
                    <td><span className={`badge ${n.type}`}>{n.type}</span></td>
                    <td><span className={`badge ${n.isRead ? "badge-success" : "badge-info"}`}>{n.isRead ? "Read" : "Unread"}</span></td>
                    <td>
                      {!n.isRead && (
                        <button className="btn btn-sm btn-primary" onClick={() => { setPopup(n); }}>View</button>
                      )}
                      {n.isRead && <span className="badge badge-success">Read</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {popup && (
        <NotificationPopup notification={popup} onClose={() => setPopup(null)} onMarkRead={() => handleMarkRead(popup.id)} />
      )}
    </div>
  );
}
