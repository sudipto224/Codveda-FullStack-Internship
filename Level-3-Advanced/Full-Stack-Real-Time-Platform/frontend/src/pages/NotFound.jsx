import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page" style={{ padding: "2rem", textAlign: "center" }}>
      <div className="card" style={{ display: "inline-block", textAlign: "left" }}>
        <h1>404 - Page Not Found</h1>
        <p>The page you are looking for does not exist.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: "1rem", display: "inline-block" }}>
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
