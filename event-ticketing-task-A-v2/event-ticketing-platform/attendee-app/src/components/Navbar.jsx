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
        <span><strong>Team Dev Mode:</strong> Attendee Portal (Port 5174)</span>
        {!user && (
          <button
            className="btn"
            style={{ padding: "0.25rem 0.65rem", fontSize: "0.8rem" }}
            onClick={async () => {
              await enableDevBypass();
              navigate("/");
            }}
          >
            Dev Bypass Login (John Ashraf)
          </button>
        )}
      </div>

      <nav className="navbar">
        <Link to="/" className="nav-brand">EventHub Tickets</Link>
        <div className="nav-links">
          <Link to="/">Browse Events</Link>
          {user ? (
            <>
              <Link to="/my-bookings">My Bookings</Link>
              <span style={{ color: "#c7d2fe", fontSize: "0.85rem" }}>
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
