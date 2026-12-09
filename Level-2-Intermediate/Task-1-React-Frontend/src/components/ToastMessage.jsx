export default function ToastMessage({ message, type = "success" }) {
  return (
    <div className={`toast ${type}`} role="alert">
      {message}
    </div>
  );
}
