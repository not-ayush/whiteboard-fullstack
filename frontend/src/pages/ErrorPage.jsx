import { useRouteError } from "react-router-dom";

function ErrorPage() {
  const error = useRouteError();

  return (
    <div style={{ padding: "40px", textAlign: "center", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ fontSize: "2rem", color: "#dc2626", marginBottom: "16px" }}>Something went wrong</h1>
      <p style={{ fontSize: "1.1rem", color: "#666", marginBottom: "24px" }}>{error?.message || "An error occurred"}</p>
      <button
        onClick={() => (window.location.href = "/")}
        style={{
          padding: "12px 24px",
          fontSize: "1rem",
          background: "#667eea",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
        }}
      >
        Go Home
      </button>
    </div>
  );
}

export default ErrorPage;

