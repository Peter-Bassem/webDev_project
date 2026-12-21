import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, enableDevBypass, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("john@attendee.com");
  const [password, setPassword] = useState("Password123!");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  // Already logged in (e.g. pressed Back) -> go to the home page instead
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="container" style={{ maxWidth: "440px" }}>
      <div className="card">
        <h2 style={{ marginBottom: "1rem" }}>Attendee Login</h2>
        {error && <div className="error-box">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn" style={{ width: "100%" }}>Sign In as Attendee</button>
        </form>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ width: "100%", marginTop: "0.75rem" }}
          onClick={async () => {
            await enableDevBypass();
            navigate("/", { replace: true });
          }}
        >
          Quick Dev Bypass Login
        </button>
        <p style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
          New here? <Link to="/register" style={{ color: "#4f46e5" }}>Create an Attendee Account</Link>
        </p>
      </div>
    </div>
  );
}
