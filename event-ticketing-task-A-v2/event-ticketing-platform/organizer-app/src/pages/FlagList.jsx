import React, { useEffect, useState } from "react";
import api from "../services/api";

export default function FlagList() {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/flags", { params: { targetRole: "attendee" } })
      .then((res) => setFlags(res.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load flags"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginBottom: "1rem" }}>Flagged Attendees</h2>

        {error && <div className="error-box">{error}</div>}

        {loading ? (
          <p>Loading flags...</p>
        ) : flags.length === 0 ? (
          <p style={{ color: "#64748b" }}>No attendees have been flagged on your events.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #e2e8f0" }}>
                <th style={{ padding: "0.5rem" }}>Attendee</th>
                <th style={{ padding: "0.5rem" }}>Event</th>
                <th style={{ padding: "0.5rem" }}>Reason</th>
                <th style={{ padding: "0.5rem" }}>Flagged by</th>
                <th style={{ padding: "0.5rem" }}>Date</th>
                <th style={{ padding: "0.5rem" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {flags.map((f) => (
                <tr key={f._id} style={{ borderBottom: "1px solid #e2e8f0", verticalAlign: "top" }}>
                  <td style={{ padding: "0.5rem" }}>
                    <strong>{f.targetUserId?.name}</strong>
                    <div style={{ color: "#64748b", fontSize: "0.8rem" }}>{f.targetUserId?.email}</div>
                  </td>
                  <td style={{ padding: "0.5rem" }}>{f.eventId?.title}</td>
                  <td style={{ padding: "0.5rem" }}>{f.reason}</td>
                  <td style={{ padding: "0.5rem" }}>{f.reporterId?.name}</td>
                  <td style={{ padding: "0.5rem", whiteSpace: "nowrap" }}>{new Date(f.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: "0.5rem" }}>
                    <span className={`badge ${f.status === "open" ? "badge-cancelled" : "badge-active"}`}>{f.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
