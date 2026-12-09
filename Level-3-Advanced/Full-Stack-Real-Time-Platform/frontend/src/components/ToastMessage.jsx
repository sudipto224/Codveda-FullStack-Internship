import { useEffect } from "react";

export default function ToastMessage({ message, type = "success" }) {
  useEffect(() => {
    const timer = setTimeout(() => {}, 4000);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div className="toast-container">
      <div className={`toast ${type}`}>{message}</div>
    </div>
  );
}
