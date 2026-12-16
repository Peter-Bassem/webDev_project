import React from "react";

export default function FlagList() {
  return (
    <div className="container">
      <div className="card">
        <h2>Flagged Attendees</h2>
        <div className="placeholder-notice">
          <strong>Member E Stretch Workspace — Flag List View</strong>
          <p style={{ marginTop: "0.4rem", fontSize: "0.9rem" }}>
            Fetch and display flagged attendees from <code>GET /api/flags</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
