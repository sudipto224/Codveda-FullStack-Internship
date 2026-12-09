export default function LoadingState() {
  return (
    <div className="loader">
      <div style={{ display: "inline-block", width: "40px", height: "40px", border: "4px solid #e5e7eb", borderTopColor: "#2563eb", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
    </div>
  );
}
