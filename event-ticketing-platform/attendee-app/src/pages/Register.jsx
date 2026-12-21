import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register(name, email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  // Already logged in (e.g. pressed Back) -> go to the home page instead
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="container" style={{ maxWidth: "440px" }}>
      <div className="card">
        <h2 style={{ marginBottom: "1rem" }}>Create Attendee Account</h2>
        {error && <div className="error-box">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Password (min 6 chars)</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
          </div>
          <button type="submit" className="btn" style={{ width: "100%" }}>Register Attendee</button>
        </form>
        <p style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
          Already registered? <Link to="/login" style={{ color: "#4f46e5" }}>Login</Link>
        </p>
      </div>
    </div>
  );
}
