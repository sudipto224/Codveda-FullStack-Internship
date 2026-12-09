import { useEffect, useState } from "react";

export default function NotificationPopup({ notification, onClose, onMarkRead }) {
  const [autoCloseTimer, setAutoCloseTimer] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => onClose(), 7000);
    setAutoCloseTimer(t);
    return () => clearTimeout(t);
  }, [notification, onClose]);

  return (
    <div className="notification-popup">
      <div className="notif-title">{notification.title}</div>
      <div className="notif-msg">{notification.message}</div>
      <div className="notif-meta">{new Date(notification.createdAt).toLocaleString()}</div>
      <div className="notif-actions">
        {!notification.isRead && (
          <button className="btn btn-sm btn-primary" onClick={onMarkRead}>Mark Read</button>
        )}
        <button className="btn btn-sm btn-outline" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
