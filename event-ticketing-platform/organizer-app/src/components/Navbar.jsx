import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, enableDevBypass } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      <div className="dev-banner">
        <span><strong>Team Dev Mode:</strong> Organizer Portal (Port 5173)</span>
        {!user && (
          <button
            className="btn btn-warning"
            style={{ padding: "0.25rem 0.65rem", fontSize: "0.8rem" }}
            onClick={async () => {
              await enableDevBypass();
              navigate("/");
            }}
          >
            Dev Bypass Login (Sarah Jenkins)
          </button>
        )}
      </div>

      <nav className="navbar">
        <Link to="/" className="nav-brand">EventHub Organizer</Link>
        <div className="nav-links">
          {user ? (
            <>
              <Link to="/">My Events</Link>
              <Link to="/events/new">Create Event</Link>
              <Link to="/flags">Flagged Attendees</Link>
              <span style={{ color: "#94a3b8", fontSize: "0.85rem" }}>
                {user.name} ({user.role})
              </span>
              <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
    </>
  );
}
