import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="container">Checking attendee session...</div>;
  if (!user || user.role !== "attendee") return <Navigate to="/login" replace />;
  return children;
}
